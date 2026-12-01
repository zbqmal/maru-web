import { expect, test, type Page } from "@playwright/test";

const apiHeaders = {
  "access-control-allow-origin": "http://127.0.0.1:3000",
  "access-control-allow-credentials": "true",
  "content-type": "application/json",
};

const sessionCookie = {
  name: "maru_session",
  value: "test-session",
  domain: "127.0.0.1",
  path: "/",
} as const;

const apiHostPattern = "(127\\.0\\.0\\.1|localhost)";

const user = {
  id: "u1",
  email: "leader@example.com",
  name: "리더",
  birthday: null,
  profileImageKey: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const membership = (id: string, name: string, role: "LEADER" | "MEMBER") => ({
  id: `m-${id}`,
  userId: id,
  role,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  user: { id, name, profileImageKey: null },
});

const group = {
  id: "g1",
  name: "우리 가족",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  memberships: [membership("u1", "리더", "LEADER"), membership("u2", "멤버", "MEMBER")],
};

const activityByMonth: Record<string, object> = {
  "2026-11": {
    month: "2026-11",
    recordedDates: ["2026-11-18", "2026-11-19", "2026-11-20"],
    allMembersRecordedDates: ["2026-11-19"],
    currentStreak: 3,
  },
  "2026-10": {
    month: "2026-10",
    recordedDates: ["2026-10-31"],
    allMembersRecordedDates: [],
    currentStreak: null,
  },
};

const feedFor = (date: string) => ({
  date,
  members:
    date === "2026-11-19"
      ? [
          {
            userId: "u1",
            user: { id: "u1", name: "리더", profileImageKey: null },
            entry: {
              id: "e19",
              diaryDate: date,
              createdAt: `${date}T00:00:00.000Z`,
              updatedAt: `${date}T00:00:00.000Z`,
              answers: [
                {
                  id: "a19",
                  diaryEntryId: "e19",
                  questionType: "CUSTOM",
                  groupQuestionId: "q1",
                  body: "다 같이 김장한 날",
                  questionSnapshot: "오늘 가장 좋았던 순간은?",
                  createdAt: `${date}T00:00:00.000Z`,
                  updatedAt: `${date}T00:00:00.000Z`,
                },
              ],
              photos: [],
            },
          },
        ]
      : [],
});

async function setupRoutes(page: Page) {
  await page.route(new RegExp(`http://${apiHostPattern}:3001/me$`), (route) =>
    route.fulfill({ status: 200, headers: apiHeaders, body: JSON.stringify(user) })
  );
  await page.route(new RegExp(`http://${apiHostPattern}:3001/groups$`), (route) =>
    route.fulfill({ status: 200, headers: apiHeaders, body: JSON.stringify([group]) })
  );
  await page.route(
    new RegExp(`http://${apiHostPattern}:3001/groups/g1/diary/activity\\?.*`),
    (route) => {
      const url = new URL(route.request().url());
      const month = url.searchParams.get("month") ?? "";
      return route.fulfill({
        status: 200,
        headers: apiHeaders,
        body: JSON.stringify(
          activityByMonth[month] ?? {
            month,
            recordedDates: [],
            allMembersRecordedDates: [],
            currentStreak: null,
          }
        ),
      });
    }
  );
  await page.route(
    new RegExp(`http://${apiHostPattern}:3001/groups/g1/diary/feed\\?date=.*`),
    (route) => {
      const date = new URL(route.request().url()).searchParams.get("date") ?? "";
      return route.fulfill({
        status: 200,
        headers: apiHeaders,
        body: JSON.stringify(feedFor(date)),
      });
    }
  );
  await page.route(
    new RegExp(`http://${apiHostPattern}:3001/groups/g1/diary/context\\?date=.*`),
    (route) =>
      route.fulfill({
        status: 200,
        headers: apiHeaders,
        body: JSON.stringify({ questions: [], dailyQuestion: null, entry: null }),
      })
  );
}

test.beforeEach(async ({ context, page }) => {
  await page.clock.setFixedTime(new Date("2026-11-20T12:00:00"));
  await context.addCookies([sessionCookie]);
  await setupRoutes(page);
});

test("calendar shows monthly indicators, legend and streak", async ({ page }) => {
  await page.goto("/calendar");

  await expect(page.getByRole("heading", { name: "2026년 11월" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "11월 19일 (목), 내가 기록함, 모든 멤버가 기록함" })
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "11월 18일 (수), 내가 기록함" })).toBeVisible();
  await expect(page.getByRole("list", { name: "달력 표시 안내" })).toBeVisible();
  await expect(page.getByRole("button", { name: "다음 달" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "11월 21일 (토)" })).toBeDisabled();
  await expect(
    page.getByRole("complementary", { name: "요약 정보" }).getByTestId("monthly-streak-value")
  ).toHaveText(/3\s*일 연속/);
  await expect(page.getByText("오늘의 기록", { exact: true })).toBeVisible();
});

test("selecting a date shows that day's group records", async ({ page }) => {
  await page.goto("/calendar");

  await page.getByRole("button", { name: /^11월 19일/ }).click();

  await expect(page.getByRole("button", { name: /^11월 19일/ })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await expect(page.getByText("11월 19일 (목)의 기록", { exact: true })).toBeVisible();
  await expect(page.getByText("다 같이 김장한 날")).toBeVisible();

  await page.getByRole("button", { name: /^11월 17일/ }).click();
  await expect(page.getByText("이 날은 아무도 기록하지 않았어요.")).toBeVisible();
});

test("navigating to the previous month loads its activity", async ({ page }) => {
  await page.goto("/calendar");

  await page.getByRole("button", { name: "이전 달" }).click();

  await expect(page.getByRole("heading", { name: "2026년 10월" })).toBeVisible();
  await expect(page.getByRole("button", { name: "10월 31일 (토), 내가 기록함" })).toBeVisible();
  await expect(page.getByText("10월 1일 (목)의 기록", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "다음 달" }).click();
  await expect(page.getByRole("heading", { name: "2026년 11월" })).toBeVisible();
});

test("calendar fits a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/calendar");

  await expect(page.getByRole("grid", { name: "2026년 11월 달력" })).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

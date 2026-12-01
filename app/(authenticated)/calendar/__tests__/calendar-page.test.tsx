import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CalendarPage from "../page";
import type { Group } from "@/lib/api/groups";
import type { MonthlyActivityResponse } from "@/lib/api/diary";

const mockGroup: Group = {
  id: "g1",
  name: "우리 가족",
  createdAt: "2024-01-01",
  updatedAt: "2024-01-01",
  memberships: [],
};

let mockActiveGroup: Group | null = mockGroup;
const mockActivityQuery = jest.fn();
const mockFeedProps = jest.fn();

const activityByMonth: Record<string, MonthlyActivityResponse> = {
  "2026-11": {
    month: "2026-11",
    recordedDates: ["2026-11-18", "2026-11-19", "2026-11-20"],
    allMembersRecordedDates: ["2026-11-19"],
    currentStreak: 3,
  },
  "2026-10": {
    month: "2026-10",
    recordedDates: ["2026-10-31"],
    allMembersRecordedDates: ["2026-10-31"],
    currentStreak: null,
  },
};

jest.mock("@/lib/utils/date.utils", () => ({
  getLocalDateString: () => "2026-11-20",
}));

jest.mock("@/hooks/use-groups", () => ({
  useActiveGroupQuery: () => ({ activeGroup: mockActiveGroup }),
}));

jest.mock("@/hooks/use-monthly-activity", () => ({
  useMonthlyActivityQuery: (groupId: string | null, month: string, today: string) => {
    mockActivityQuery(groupId, month, today);
    return {
      data: activityByMonth[month],
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };
  },
}));

jest.mock("@/hooks/use-diary-context", () => ({
  useDiaryContextQuery: () => ({
    data: { questions: [{ id: "q1" }, { id: "q2" }], dailyQuestion: { id: "dq1" }, entry: null },
  }),
}));

jest.mock("@/components/diary/group-daily-feed", () => ({
  __esModule: true,
  default: (props: { date: string; title: string; totalQuestions: number }) => {
    mockFeedProps(props);
    return (
      <section aria-label="selected-feed">
        {props.title} / {props.date}
      </section>
    );
  },
}));

describe("CalendarPage", () => {
  beforeEach(() => {
    mockActiveGroup = mockGroup;
    mockActivityQuery.mockClear();
    mockFeedProps.mockClear();
  });

  it("asks to choose a group when none is active", () => {
    mockActiveGroup = null;
    render(<CalendarPage />);

    expect(screen.getByText("그룹을 먼저 선택해주세요")).toBeInTheDocument();
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("renders the current month with indicators and today's feed selected", () => {
    render(<CalendarPage />);

    expect(screen.getByRole("heading", { name: "2026년 11월" })).toBeInTheDocument();
    expect(mockActivityQuery).toHaveBeenCalledWith("g1", "2026-11", "2026-11-20");
    expect(
      screen.getByRole("button", { name: "11월 19일 (목), 내가 기록함, 모든 멤버가 기록함" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^11월 20일 \(금\), 오늘/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("region", { name: "selected-feed" })).toHaveTextContent(
      "오늘의 기록 / 2026-11-20"
    );
    expect(mockFeedProps).toHaveBeenLastCalledWith(expect.objectContaining({ totalQuestions: 3 }));
  });

  it("shows the current monthly streak", () => {
    render(<CalendarPage />);

    for (const value of screen.getAllByTestId("monthly-streak-value")) {
      expect(value).toHaveTextContent("3일 연속");
    }
  });

  it("updates the feed when a date is selected", async () => {
    const user = userEvent.setup();
    render(<CalendarPage />);

    await user.click(screen.getByRole("button", { name: /^11월 18일/ }));

    expect(screen.getByRole("button", { name: /^11월 18일/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("region", { name: "selected-feed" })).toHaveTextContent(
      "11월 18일 (수)의 기록 / 2026-11-18"
    );
  });

  it("navigates months, keeps the streak for the current month, and returns to today", async () => {
    const user = userEvent.setup();
    render(<CalendarPage />);

    await user.click(screen.getByRole("button", { name: "이전 달" }));

    expect(screen.getByRole("heading", { name: "2026년 10월" })).toBeInTheDocument();
    expect(mockActivityQuery).toHaveBeenCalledWith("g1", "2026-10", "2026-11-20");
    const grid = screen.getByRole("grid", { name: "2026년 10월 달력" });
    expect(
      within(grid).getByRole("button", {
        name: "10월 31일 (토), 내가 기록함, 모든 멤버가 기록함",
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "selected-feed" })).toHaveTextContent("2026-10-01");
    // Streak still comes from the current month's activity.
    expect(screen.getAllByTestId("monthly-streak-value")[0]).toHaveTextContent("3일 연속");

    await user.click(screen.getByRole("button", { name: "다음 달" }));

    expect(screen.getByRole("heading", { name: "2026년 11월" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "selected-feed" })).toHaveTextContent(
      "오늘의 기록 / 2026-11-20"
    );
    expect(screen.getByRole("button", { name: "다음 달" })).toBeDisabled();
  });
});

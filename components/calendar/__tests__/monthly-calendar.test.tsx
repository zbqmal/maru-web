import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MonthlyCalendar, { type MonthlyCalendarProps } from "../monthly-calendar";

const renderCalendar = (overrides: Partial<MonthlyCalendarProps> = {}) => {
  const props: MonthlyCalendarProps = {
    month: "2026-11",
    today: "2026-11-20",
    selectedDate: "2026-11-20",
    recordedDates: ["2026-11-03", "2026-11-04"],
    allMembersRecordedDates: ["2026-11-04"],
    onMonthChange: jest.fn(),
    onSelectDate: jest.fn(),
    ...overrides,
  };
  render(<MonthlyCalendar {...props} />);
  return props;
};

describe("MonthlyCalendar", () => {
  it("renders every day of the month with the month title and weekday header", () => {
    renderCalendar();

    expect(screen.getByRole("heading", { name: "2026년 11월" })).toBeInTheDocument();
    const grid = screen.getByRole("grid", { name: "2026년 11월 달력" });
    expect(
      within(grid)
        .getAllByRole("columnheader")
        .map((th) => th.textContent)
    ).toEqual(["일", "월", "화", "수", "목", "금", "토"]);
    expect(within(grid).getAllByRole("button")).toHaveLength(30);
  });

  it("shows a checkmark for my recorded dates and a fire for all-member dates", () => {
    renderCalendar();

    const onlyMe = screen.getByRole("button", { name: "11월 3일 (화), 내가 기록함" });
    expect(within(onlyMe).getByTestId("recorded-indicator")).toBeInTheDocument();
    expect(within(onlyMe).queryByTestId("all-recorded-indicator")).not.toBeInTheDocument();

    const everyone = screen.getByRole("button", {
      name: "11월 4일 (수), 내가 기록함, 모든 멤버가 기록함",
    });
    expect(within(everyone).getByTestId("recorded-indicator")).toBeInTheDocument();
    expect(within(everyone).getByTestId("all-recorded-indicator")).toBeInTheDocument();

    const empty = screen.getByRole("button", { name: "11월 5일 (목)" });
    expect(within(empty).queryByTestId("recorded-indicator")).not.toBeInTheDocument();
  });

  it("shows a fire on dates everyone recorded even if I did not", () => {
    renderCalendar({ recordedDates: [], allMembersRecordedDates: ["2026-11-10"] });

    const day = screen.getByRole("button", { name: "11월 10일 (화), 모든 멤버가 기록함" });
    expect(within(day).getByTestId("all-recorded-indicator")).toBeInTheDocument();
    expect(within(day).queryByTestId("recorded-indicator")).not.toBeInTheDocument();
  });

  it("renders a legend explaining both indicators", () => {
    renderCalendar();

    const legend = screen.getByRole("list", { name: "달력 표시 안내" });
    expect(legend).toHaveTextContent("내가 기록한 날");
    expect(legend).toHaveTextContent("모든 멤버가 기록한 날");
  });

  it("highlights the selected date and marks today", () => {
    renderCalendar({ selectedDate: "2026-11-03" });

    expect(screen.getByRole("button", { name: /^11월 3일/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    const today = screen.getByRole("button", { name: /^11월 20일 \(금\), 오늘/ });
    expect(today).toHaveAttribute("aria-current", "date");
    expect(today).toHaveAttribute("aria-pressed", "false");
  });

  it("selects a date on click and disables future dates", async () => {
    const user = userEvent.setup();
    const props = renderCalendar();

    await user.click(screen.getByRole("button", { name: /^11월 3일/ }));
    expect(props.onSelectDate).toHaveBeenCalledWith("2026-11-03");

    expect(screen.getByRole("button", { name: "11월 21일 (토)" })).toBeDisabled();
  });

  it("navigates to the previous month and blocks months after the current one", async () => {
    const user = userEvent.setup();
    const props = renderCalendar();

    await user.click(screen.getByRole("button", { name: "이전 달" }));
    expect(props.onMonthChange).toHaveBeenCalledWith("2026-10");
    expect(screen.getByRole("button", { name: "다음 달" })).toBeDisabled();
  });

  it("allows moving forward from a past month, across a year boundary", async () => {
    const user = userEvent.setup();
    const props = renderCalendar({
      month: "2025-12",
      selectedDate: "2025-12-01",
      recordedDates: [],
      allMembersRecordedDates: [],
    });

    await user.click(screen.getByRole("button", { name: "다음 달" }));
    expect(props.onMonthChange).toHaveBeenCalledWith("2026-01");
  });

  it("shows an error with retry instead of the grid", async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    renderCalendar({ isError: true, onRetry });

    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /다시 시도/ }));
    expect(onRetry).toHaveBeenCalled();
  });
});

import { render, screen } from "@testing-library/react";
import MonthlyStreakCard from "../monthly-streak-card";

describe("MonthlyStreakCard", () => {
  it("shows the streak value", () => {
    render(<MonthlyStreakCard streak={5} />);
    expect(screen.getByTestId("monthly-streak-value")).toHaveTextContent("5일 연속");
  });

  it("encourages starting when the streak is zero", () => {
    render(<MonthlyStreakCard streak={0} />);
    expect(screen.getByTestId("monthly-streak-value")).toHaveTextContent("0일 연속");
    expect(screen.getByText(/연속 기록을 시작해보세요/)).toBeInTheDocument();
  });

  it("shows a loading message", () => {
    render(<MonthlyStreakCard streak={undefined} isLoading />);
    expect(screen.getByText("불러오는 중...")).toBeInTheDocument();
  });

  it("shows a fallback when the streak is unavailable", () => {
    render(<MonthlyStreakCard streak={null} />);
    expect(screen.queryByTestId("monthly-streak-value")).not.toBeInTheDocument();
    expect(screen.getByText("이번 달 연속 기록을 확인할 수 없어요.")).toBeInTheDocument();
  });
});

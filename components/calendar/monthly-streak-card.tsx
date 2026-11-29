import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface MonthlyStreakCardProps {
  /** Current streak from the backend, or null when it does not apply. */
  streak: number | null | undefined;
  isLoading?: boolean;
  className?: string;
}

const getStreakMessage = (streak: number) => {
  if (streak === 0) return "오늘 기록하고 이번 달 연속 기록을 시작해보세요.";
  if (streak === 1) return "좋은 시작이에요! 내일도 이어가 볼까요?";
  return "멋져요! 이 흐름을 계속 이어가세요.";
};

/** Shows the current user's consecutive recording days within the current month. */
const MonthlyStreakCard = ({ streak, isLoading = false, className }: MonthlyStreakCardProps) => (
  <Card className={className}>
    <CardHeader className="pb-3">
      <CardTitle className="flex items-center gap-2 text-sm">
        <span aria-hidden="true">🔥</span>
        이번 달 연속 기록
      </CardTitle>
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">불러오는 중...</p>
      ) : typeof streak === "number" ? (
        <>
          <p className="text-2xl font-bold" data-testid="monthly-streak-value">
            {streak}
            <span className="ml-1 text-sm font-medium text-muted-foreground">일 연속</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{getStreakMessage(streak)}</p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">이번 달 연속 기록을 확인할 수 없어요.</p>
      )}
    </CardContent>
  </Card>
);

export default MonthlyStreakCard;

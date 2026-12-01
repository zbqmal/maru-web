"use client";

import { useState } from "react";
import EmptyState from "@/components/ui/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import MonthlyCalendar from "@/components/calendar/monthly-calendar";
import MonthlyStreakCard from "@/components/calendar/monthly-streak-card";
import GroupDailyFeed from "@/components/diary/group-daily-feed";
import { useActiveGroupQuery } from "@/hooks/use-groups";
import { useDiaryContextQuery } from "@/hooks/use-diary-context";
import { useMonthlyActivityQuery } from "@/hooks/use-monthly-activity";
import { getLocalDateString } from "@/lib/utils/date.utils";
import { formatDateLabel, getMonthOfDate, toDateInMonth } from "@/lib/utils/calendar.utils";

const CalendarPage = () => {
  const { activeGroup } = useActiveGroupQuery();
  const groupId = activeGroup?.id ?? null;
  const today = getLocalDateString();
  const currentMonth = getMonthOfDate(today);

  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState(today);

  const activity = useMonthlyActivityQuery(groupId, month, today);
  // The streak always describes the current month, even while browsing other months.
  const currentMonthActivity = useMonthlyActivityQuery(groupId, currentMonth, today);
  // Used only to know how many questions existed on the selected date for progress display.
  const selectedContext = useDiaryContextQuery(groupId, selectedDate);
  const totalQuestions =
    (selectedContext.data?.questions.length ?? 0) + (selectedContext.data?.dailyQuestion ? 1 : 0);

  const handleMonthChange = (nextMonth: string) => {
    setMonth(nextMonth);
    setSelectedDate(nextMonth === currentMonth ? today : toDateInMonth(nextMonth, 1));
  };

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1">
        <h1 className="mb-1 text-xl font-bold">달력 보기</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          날짜를 선택하면 그날의 기록을 볼 수 있어요.
        </p>

        {!activeGroup ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon="📅"
                title="그룹을 먼저 선택해주세요"
                description="그룹을 선택하면 달력에서 기록을 확인할 수 있어요."
              />
            </CardContent>
          </Card>
        ) : (
          <>
            <MonthlyStreakCard
              className="mb-4 lg:hidden"
              streak={currentMonthActivity.data?.currentStreak}
              isLoading={currentMonthActivity.isLoading}
            />

            <Card>
              <CardContent className="p-4 sm:p-5">
                <MonthlyCalendar
                  month={month}
                  today={today}
                  selectedDate={selectedDate}
                  recordedDates={activity.data?.recordedDates ?? []}
                  allMembersRecordedDates={activity.data?.allMembersRecordedDates ?? []}
                  isLoading={activity.isLoading}
                  isError={activity.isError}
                  onRetry={() => void activity.refetch()}
                  onMonthChange={handleMonthChange}
                  onSelectDate={setSelectedDate}
                />
              </CardContent>
            </Card>

            <GroupDailyFeed
              groupId={activeGroup.id}
              date={selectedDate}
              totalQuestions={totalQuestions}
              title={
                selectedDate === today ? "오늘의 기록" : `${formatDateLabel(selectedDate)}의 기록`
              }
              emptyDescription={
                selectedDate === today
                  ? "멤버들의 오늘 기록이 여기에 나타나요."
                  : "이 날은 아무도 기록하지 않았어요."
              }
            />
          </>
        )}
      </div>

      {activeGroup && (
        <aside aria-label="요약 정보" className="hidden w-64 shrink-0 flex-col gap-4 lg:flex">
          <MonthlyStreakCard
            streak={currentMonthActivity.data?.currentStreak}
            isLoading={currentMonthActivity.isLoading}
          />
        </aside>
      )}
    </div>
  );
};

export default CalendarPage;

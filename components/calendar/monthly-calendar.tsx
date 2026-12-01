"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ErrorState from "@/components/ui/error-state";
import { cn } from "@/lib/utils/tailwind.utils";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatDateLabel,
  formatMonthLabel,
  getMonthOfDate,
  shiftMonth,
} from "@/lib/utils/calendar.utils";

export interface MonthlyCalendarProps {
  /** Displayed month, "YYYY-MM". */
  month: string;
  /** The user's local date, "YYYY-MM-DD". Later dates cannot be selected. */
  today: string;
  selectedDate: string;
  recordedDates: readonly string[];
  allMembersRecordedDates: readonly string[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onMonthChange: (month: string) => void;
  onSelectDate: (date: string) => void;
}

export const CalendarLegend = () => (
  <ul aria-label="달력 표시 안내" className="flex flex-wrap gap-4 text-xs text-muted-foreground">
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className="font-bold text-accent-foreground">
        ✓
      </span>
      내가 기록한 날
    </li>
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true">🔥</span>
      모든 멤버가 기록한 날
    </li>
  </ul>
);

const MonthlyCalendar = ({
  month,
  today,
  selectedDate,
  recordedDates,
  allMembersRecordedDates,
  isLoading = false,
  isError = false,
  onRetry,
  onMonthChange,
  onSelectDate,
}: MonthlyCalendarProps) => {
  const recorded = new Set(recordedDates);
  const allRecorded = new Set(allMembersRecordedDates);
  const canGoNext = month < getMonthOfDate(today);
  const weeks = buildMonthGrid(month);

  return (
    <section aria-label="월간 달력" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="이전 달"
          onClick={() => onMonthChange(shiftMonth(month, -1))}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <h2 className="text-base font-semibold" aria-live="polite">
          {formatMonthLabel(month)}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="다음 달"
          disabled={!canGoNext}
          onClick={() => onMonthChange(shiftMonth(month, 1))}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {isError ? (
        <ErrorState description="이번 달 기록을 불러오지 못했어요." onRetry={onRetry} />
      ) : (
        <table
          role="grid"
          aria-label={`${formatMonthLabel(month)} 달력`}
          aria-busy={isLoading}
          className={cn("w-full table-fixed border-collapse", isLoading && "opacity-60")}
        >
          <thead>
            <tr>
              {WEEKDAY_LABELS.map((label, index) => (
                <th
                  key={label}
                  scope="col"
                  className={cn(
                    "pb-2 text-center text-xs font-medium text-muted-foreground",
                    index === 0 && "text-destructive"
                  )}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, rowIndex) => (
              <tr key={rowIndex}>
                {week.map((date, cellIndex) => {
                  if (!date) return <td key={`empty-${cellIndex}`} />;

                  const day = Number(date.slice(8));
                  const isFuture = date > today;
                  const isSelected = date === selectedDate;
                  const isToday = date === today;
                  const didRecord = recorded.has(date);
                  const everyoneRecorded = allRecorded.has(date);
                  const status = [
                    isToday ? "오늘" : null,
                    didRecord ? "내가 기록함" : null,
                    everyoneRecorded ? "모든 멤버가 기록함" : null,
                  ]
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <td key={date} className="p-0.5 text-center">
                      <button
                        type="button"
                        disabled={isFuture}
                        aria-pressed={isSelected}
                        aria-current={isToday ? "date" : undefined}
                        aria-label={
                          status ? `${formatDateLabel(date)}, ${status}` : formatDateLabel(date)
                        }
                        onClick={() => onSelectDate(date)}
                        className={cn(
                          "flex h-14 w-full flex-col items-center justify-start gap-0.5 rounded-lg pt-1.5 text-sm transition-colors",
                          "hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          "disabled:pointer-events-none disabled:opacity-40",
                          isToday && "font-bold text-accent-foreground",
                          isSelected &&
                            "bg-primary-light text-accent-foreground ring-2 ring-primary hover:bg-primary-light"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full",
                            isToday && "bg-accent"
                          )}
                        >
                          {day}
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex h-4 items-center gap-0.5 text-xs leading-none"
                        >
                          {didRecord && (
                            <span
                              data-testid="recorded-indicator"
                              className="font-bold text-accent-foreground"
                            >
                              ✓
                            </span>
                          )}
                          {everyoneRecorded && <span data-testid="all-recorded-indicator">🔥</span>}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <CalendarLegend />
    </section>
  );
};

export default MonthlyCalendar;

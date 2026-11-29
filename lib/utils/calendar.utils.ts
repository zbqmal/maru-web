/**
 * Helpers for the monthly calendar. All values are local calendar strings:
 * months are "YYYY-MM" and dates are "YYYY-MM-DD". Arithmetic is done on the
 * numeric parts, so results never depend on the runtime timezone.
 */

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** Returns the "YYYY-MM" month that contains a "YYYY-MM-DD" date. */
export const getMonthOfDate = (date: string) => date.slice(0, 7);

/** Number of days in a "YYYY-MM" month. */
export const getDaysInMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
};

/** Moves a "YYYY-MM" month by `offset` months (negative goes back). */
export const shiftMonth = (month: string, offset: number) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const index = year * 12 + (monthNumber - 1) + offset;
  return `${pad(Math.floor(index / 12), 4)}-${pad((index % 12) + 1)}`;
};

/** Builds a "YYYY-MM-DD" date from a "YYYY-MM" month and a day number. */
export const toDateInMonth = (month: string, day: number) => `${month}-${pad(day)}`;

/** Day of the week (0 = Sunday) of the first day of a "YYYY-MM" month. */
const getFirstWeekday = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
};

/**
 * Returns the month as rows of 7 cells (Sunday first). Cells outside the
 * month are null so the grid always lines up with the weekday header.
 */
export const buildMonthGrid = (month: string): (string | null)[][] => {
  const cells: (string | null)[] = [
    ...Array.from({ length: getFirstWeekday(month) }, () => null),
    ...Array.from({ length: getDaysInMonth(month) }, (_, index) => toDateInMonth(month, index + 1)),
  ];

  while (cells.length % 7 !== 0) cells.push(null);

  return Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
};

/** Formats "YYYY-MM" as "2026년 11월". */
export const formatMonthLabel = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return `${year}년 ${monthNumber}월`;
};

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** Formats "YYYY-MM-DD" as "11월 29일 (일)". */
export const formatDateLabel = (date: string) => {
  const [year, monthNumber, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, monthNumber - 1, day)).getUTCDay();
  return `${monthNumber}월 ${day}일 (${WEEKDAY_LABELS[weekday]})`;
};

export { WEEKDAY_LABELS };

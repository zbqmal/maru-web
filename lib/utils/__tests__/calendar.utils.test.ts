import {
  buildMonthGrid,
  formatDateLabel,
  formatMonthLabel,
  getDaysInMonth,
  getMonthOfDate,
  shiftMonth,
} from "@/lib/utils/calendar.utils";

describe("calendar utils", () => {
  it("returns the month of a date", () => {
    expect(getMonthOfDate("2026-11-29")).toBe("2026-11");
  });

  it("counts days in a month including leap years", () => {
    expect(getDaysInMonth("2026-11")).toBe(30);
    expect(getDaysInMonth("2026-12")).toBe(31);
    expect(getDaysInMonth("2026-02")).toBe(28);
    expect(getDaysInMonth("2028-02")).toBe(29);
  });

  it("shifts months across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-05", 0)).toBe("2026-05");
    expect(shiftMonth("2026-05", -17)).toBe("2024-12");
  });

  it("builds a Sunday-first grid padded with nulls", () => {
    // 2026-11-01 is a Sunday; 30 days -> 5 rows.
    const november = buildMonthGrid("2026-11");
    expect(november).toHaveLength(5);
    expect(november[0][0]).toBe("2026-11-01");
    expect(november[4].slice(0, 2)).toEqual(["2026-11-29", "2026-11-30"]);
    expect(november[4][2]).toBeNull();

    // 2026-08-01 is a Saturday -> six leading blanks, 6 rows.
    const august = buildMonthGrid("2026-08");
    expect(august[0].slice(0, 6)).toEqual([null, null, null, null, null, null]);
    expect(august[0][6]).toBe("2026-08-01");
    expect(august).toHaveLength(6);
    expect(august.every((row) => row.length === 7)).toBe(true);
  });

  it("formats labels in Korean", () => {
    expect(formatMonthLabel("2026-11")).toBe("2026년 11월");
    expect(formatDateLabel("2026-11-29")).toBe("11월 29일 (일)");
  });
});

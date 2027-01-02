import { describe, expect, it } from "vitest";

import {
  buildDashboardPath,
  canonicalDashboardPath,
  currentDashboardPeriod,
  currentMonthKey,
  dashboardMonthDate,
  dashboardMonthNumbers,
  dashboardYearOptions,
  monthKeyForSelection,
  parseDashboardPeriod,
} from "./reference-month";

const NOW = new Date("2027-01-15T12:00:00Z");

describe("parseDashboardPeriod", () => {
  it("rejects a missing, invalid, or future period", () => {
    expect(currentMonthKey(NOW)).toBe("2027-01");
    expect(currentDashboardPeriod(NOW)).toEqual({ year: 2027, month: 1 });
    expect(parseDashboardPeriod(undefined, "1", NOW)).toBeNull();
    expect(parseDashboardPeriod("2027", undefined, NOW)).toBeNull();
    expect(parseDashboardPeriod("2027", "13", NOW)).toBeNull();
    expect(parseDashboardPeriod("2027", "2", NOW)).toBeNull();
  });

  it("keeps a past period", () => {
    expect(parseDashboardPeriod("2026", "12", NOW)).toEqual({
      year: 2026,
      month: 12,
    });
  });
});

describe("dashboard month options", () => {
  it("lists recent years and months up to the current month", () => {
    expect(dashboardYearOptions("2027-01", "2026-12")).toEqual([
      2027, 2026, 2025, 2024, 2023, 2022,
    ]);
    expect(dashboardMonthNumbers(2027, "2027-01")).toEqual([1]);
    expect(dashboardMonthNumbers(2026, "2027-01")).toHaveLength(12);
  });

  it("clamps a future month when the year changes", () => {
    expect(monthKeyForSelection(2027, 12, "2027-01")).toBe("2027-01");
    expect(monthKeyForSelection(2026, 12, "2027-01")).toBe("2026-12");
    expect(dashboardMonthDate("2026-12").toISOString()).toBe(
      "2026-12-01T00:00:00.000Z",
    );
  });
});

describe("buildDashboardPath", () => {
  it("always includes year and month", () => {
    expect(canonicalDashboardPath(NOW)).toBe("/?year=2027&month=1");
    expect(
      buildDashboardPath({
        year: 2026,
        month: 12,
        colaboratorDocumentId: "c1",
      }),
    ).toBe("/?year=2026&month=12&colaborator=c1");
  });
});

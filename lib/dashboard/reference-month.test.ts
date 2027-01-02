import { describe, expect, it } from "vitest";

import {
  buildDashboardPath,
  currentMonthKey,
  dashboardMonthDate,
  dashboardMonthNumbers,
  dashboardYearOptions,
  monthKeyForSelection,
  resolveDashboardMonthKey,
} from "./reference-month";

const NOW = new Date("2027-01-15T12:00:00Z");

describe("resolveDashboardMonthKey", () => {
  it("uses the current month when the query is missing or invalid", () => {
    expect(currentMonthKey(NOW)).toBe("2027-01");
    expect(resolveDashboardMonthKey(undefined, NOW)).toBe("2027-01");
    expect(resolveDashboardMonthKey("2027-13", NOW)).toBe("2027-01");
    expect(resolveDashboardMonthKey("janeiro", NOW)).toBe("2027-01");
  });

  it("keeps a past month and rejects a future month", () => {
    expect(resolveDashboardMonthKey("2026-12", NOW)).toBe("2026-12");
    expect(resolveDashboardMonthKey("2027-02", NOW)).toBe("2027-01");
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
  it("keeps the collaborator and omits the current month", () => {
    expect(
      buildDashboardPath({
        monthKey: "2027-01",
        currentMonthKey: "2027-01",
        colaboratorDocumentId: "c1",
      }),
    ).toBe("/?colaborator=c1");
  });

  it("adds a past month to the dashboard path", () => {
    expect(
      buildDashboardPath({
        monthKey: "2026-12",
        currentMonthKey: "2027-01",
        colaboratorDocumentId: "c1",
      }),
    ).toBe("/?month=2026-12&colaborator=c1");
  });
});

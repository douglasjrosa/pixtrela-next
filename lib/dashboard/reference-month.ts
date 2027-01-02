import { firstDayOfMonth } from "@/lib/domain/balance";

export const DASHBOARD_YEAR_PARAM = "year";
export const DASHBOARD_MONTH_PARAM = "month";
export const DASHBOARD_YEAR_LOOKBACK = 5;
export const MONTHS_IN_YEAR = 12;

const YEAR_PATTERN = /^\d{4}$/;
const MONTH_PATTERN = /^(0?[1-9]|1[0-2])$/;
const MONTH_KEY_LENGTH = 7;
const MONTH_PAD_LENGTH = 2;

export interface DashboardPeriod {
  year: number;
  month: number;
}

export function firstQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function currentMonthKey(now: Date = new Date()): string {
  return firstDayOfMonth(now).slice(0, MONTH_KEY_LENGTH);
}

export function currentDashboardPeriod(
  now: Date = new Date(),
): DashboardPeriod {
  const key = currentMonthKey(now);
  return {
    year: Number(key.slice(0, 4)),
    month: Number(key.slice(5, MONTH_KEY_LENGTH)),
  };
}

export function periodMonthKey(period: DashboardPeriod): string {
  const month = String(period.month).padStart(MONTH_PAD_LENGTH, "0");
  return `${period.year}-${month}`;
}

export function parseDashboardPeriod(
  yearRaw: string | undefined,
  monthRaw: string | undefined,
  now: Date = new Date(),
): DashboardPeriod | null {
  if (!yearRaw || !monthRaw) return null;
  if (!YEAR_PATTERN.test(yearRaw) || !MONTH_PATTERN.test(monthRaw)) {
    return null;
  }

  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const current = currentDashboardPeriod(now);
  if (year > current.year) return null;
  if (year === current.year && month > current.month) return null;
  return { year, month };
}

export function dashboardMonthDate(monthKey: string): Date {
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, MONTH_KEY_LENGTH));
  return new Date(Date.UTC(year, month - 1, 1));
}

export function dashboardYearOptions(
  currentKey: string,
  selectedKey: string,
): number[] {
  const currentYear = dashboardMonthDate(currentKey).getUTCFullYear();
  const selectedYear = dashboardMonthDate(selectedKey).getUTCFullYear();
  const oldestYear = Math.min(
    currentYear - DASHBOARD_YEAR_LOOKBACK,
    selectedYear,
  );
  const years: number[] = [];
  for (let year = currentYear; year >= oldestYear; year -= 1) {
    years.push(year);
  }
  return years;
}

export function dashboardMonthNumbers(
  year: number,
  currentKey: string,
): number[] {
  const current = dashboardMonthDate(currentKey);
  const lastMonth =
    year === current.getUTCFullYear()
      ? current.getUTCMonth() + 1
      : MONTHS_IN_YEAR;
  const months: number[] = [];
  for (let month = 1; month <= lastMonth; month += 1) {
    months.push(month);
  }
  return months;
}

export function monthKeyForSelection(
  year: number,
  month: number,
  currentKey: string,
): string {
  const current = dashboardMonthDate(currentKey);
  const currentYear = current.getUTCFullYear();
  const currentMonth = current.getUTCMonth() + 1;
  if (year > currentYear) return currentKey;

  let nextMonth = month;
  if (year === currentYear && nextMonth > currentMonth) {
    nextMonth = currentMonth;
  }
  const paddedMonth = String(nextMonth).padStart(MONTH_PAD_LENGTH, "0");
  return `${year}-${paddedMonth}`;
}

export function buildDashboardPath(options: {
  year: number;
  month: number;
  colaboratorDocumentId?: string;
}): string {
  const params = new URLSearchParams();
  params.set(DASHBOARD_YEAR_PARAM, String(options.year));
  params.set(DASHBOARD_MONTH_PARAM, String(options.month));
  if (options.colaboratorDocumentId) {
    params.set("colaborator", options.colaboratorDocumentId);
  }
  return `/?${params.toString()}`;
}

export function canonicalDashboardPath(now: Date = new Date()): string {
  return buildDashboardPath(currentDashboardPeriod(now));
}

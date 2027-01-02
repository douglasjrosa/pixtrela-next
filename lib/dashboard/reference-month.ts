import { firstDayOfMonth } from "@/lib/domain/balance";

export const DASHBOARD_MONTH_PARAM = "month";
export const DASHBOARD_YEAR_LOOKBACK = 5;
export const MONTHS_IN_YEAR = 12;

const MONTH_KEY_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const MONTH_KEY_LENGTH = 7;
const MONTH_PAD_LENGTH = 2;

export function firstQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function currentMonthKey(now: Date = new Date()): string {
  return firstDayOfMonth(now).slice(0, MONTH_KEY_LENGTH);
}

export function resolveDashboardMonthKey(
  raw: string | undefined,
  now: Date = new Date(),
): string {
  const current = currentMonthKey(now);
  if (!raw || !MONTH_KEY_PATTERN.test(raw)) return current;
  if (raw > current) return current;
  return raw;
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
  monthKey: string;
  currentMonthKey: string;
  colaboratorDocumentId?: string;
}): string {
  const params = new URLSearchParams();
  if (options.monthKey !== options.currentMonthKey) {
    params.set(DASHBOARD_MONTH_PARAM, options.monthKey);
  }
  if (options.colaboratorDocumentId) {
    params.set("colaborator", options.colaboratorDocumentId);
  }
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

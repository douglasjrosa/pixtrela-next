"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Label } from "@/components/ui/label";
import {
  buildDashboardPath,
  dashboardMonthDate,
  dashboardMonthNumbers,
  dashboardYearOptions,
  monthKeyForSelection,
} from "@/lib/dashboard/reference-month";
import { formatMonthName } from "@/lib/format/datetime";
import { NATIVE_SELECT_CLASS_NAME } from "@/lib/ui/native-select";

const MONTH_LABEL_LOCALE = "pt-BR";

export interface DashboardMonthPickerProps {
  monthKey: string;
  currentMonthKey: string;
  colaboratorDocumentId: string;
}

function monthName(month: number): string {
  return formatMonthName(month, MONTH_LABEL_LOCALE);
}

export function DashboardMonthPicker({
  monthKey,
  currentMonthKey,
  colaboratorDocumentId,
}: DashboardMonthPickerProps) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const selected = dashboardMonthDate(monthKey);
  const selectedYear = selected.getUTCFullYear();
  const selectedMonth = selected.getUTCMonth() + 1;
  const years = dashboardYearOptions(currentMonthKey, monthKey);
  const months = dashboardMonthNumbers(selectedYear, currentMonthKey);

  function navigate(year: number, month: number): void {
    const nextMonthKey = monthKeyForSelection(year, month, currentMonthKey);
    router.push(
      buildDashboardPath({
        monthKey: nextMonthKey,
        currentMonthKey,
        colaboratorDocumentId,
      }),
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="dashboard-month">{t("rankingMonthLabel")}</Label>
      <div className="flex max-w-md gap-2">
        <select
          id="dashboard-month"
          className={NATIVE_SELECT_CLASS_NAME}
          value={selectedMonth}
          aria-label={t("month")}
          onChange={(event) => {
            navigate(selectedYear, Number(event.target.value));
          }}
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {monthName(month)}
            </option>
          ))}
        </select>
        <select
          id="dashboard-year"
          className={NATIVE_SELECT_CLASS_NAME}
          value={selectedYear}
          aria-label={t("year")}
          onChange={(event) => {
            navigate(Number(event.target.value), selectedMonth);
          }}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

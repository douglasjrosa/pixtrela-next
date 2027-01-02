"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { FormModalShell } from "@/components/ui/form-modal-shell";
import { Label } from "@/components/ui/label";
import {
  buildDashboardPath,
  dashboardMonthNumbers,
  dashboardYearOptions,
  monthKeyForSelection,
  periodMonthKey,
} from "@/lib/dashboard/reference-month";
import { formatMonthName } from "@/lib/format/datetime";
import { NATIVE_SELECT_CLASS_NAME } from "@/lib/ui/native-select";

const MONTH_LABEL_LOCALE = "pt-BR";

export interface DashboardMonthPickerProps {
  year: number;
  month: number;
  currentYear: number;
  currentMonth: number;
  colaboratorDocumentId: string;
}

function monthName(month: number): string {
  return formatMonthName(month, MONTH_LABEL_LOCALE);
}

export function DashboardMonthPicker({
  year,
  month,
  currentYear,
  currentMonth,
  colaboratorDocumentId,
}: DashboardMonthPickerProps) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const currentKey = periodMonthKey({
    year: currentYear,
    month: currentMonth,
  });
  const selectedKey = periodMonthKey({ year, month });
  const [open, setOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonth, setDraftMonth] = useState(month);
  const years = dashboardYearOptions(currentKey, selectedKey);
  const months = dashboardMonthNumbers(draftYear, currentKey);

  function openModal(): void {
    setDraftYear(year);
    setDraftMonth(month);
    setOpen(true);
  }

  function closeModal(): void {
    setOpen(false);
  }

  function changeYear(nextYear: number): void {
    const nextKey = monthKeyForSelection(nextYear, draftMonth, currentKey);
    setDraftYear(nextYear);
    setDraftMonth(Number(nextKey.slice(5, 7)));
  }

  function confirm(): void {
    setOpen(false);
    router.push(
      buildDashboardPath({
        year: draftYear,
        month: draftMonth,
        colaboratorDocumentId,
      }),
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="dashboard-month-button">{t("rankingMonthLabel")}</Label>
      <Button
        id="dashboard-month-button"
        type="button"
        variant="outline"
        aria-label={`${t("rankingMonthLabel")}: ${monthName(month)} - ${year}`}
        onClick={openModal}
      >
        {`${monthName(month)} - ${year}`}
      </Button>

      <FormModalShell
        open={open}
        title={t("monthPickerTitle")}
        onClose={closeModal}
        size="sm"
        fillBody={false}
        footerEnd={
          <>
            <Button type="button" variant="outline" onClick={closeModal}>
              {tCommon("cancel")}
            </Button>
            <Button type="button" onClick={confirm}>
              {tCommon("ok")}
            </Button>
          </>
        }
      >
        <div className="flex gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="dashboard-year">{t("year")}</Label>
            <select
              id="dashboard-year"
              className={NATIVE_SELECT_CLASS_NAME}
              value={draftYear}
              onChange={(event) => {
                changeYear(Number(event.target.value));
              }}
            >
              {years.map((optionYear) => (
                <option key={optionYear} value={optionYear}>
                  {optionYear}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="dashboard-month">{t("month")}</Label>
            <select
              id="dashboard-month"
              className={NATIVE_SELECT_CLASS_NAME}
              value={draftMonth}
              onChange={(event) => {
                setDraftMonth(Number(event.target.value));
              }}
            >
              {months.map((optionMonth) => (
                <option key={optionMonth} value={optionMonth}>
                  {monthName(optionMonth)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FormModalShell>
    </div>
  );
}

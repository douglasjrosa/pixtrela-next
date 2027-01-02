import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDatePtBr } from "@/lib/format/datetime";
import { TABLE_HEAD_CELL_CLASS } from "@/lib/ui/table-head-styles";
import { cn } from "@/lib/utils";
import type { CurrencyRanking } from "@/lib/dashboard/types";

export interface MonthlyRankingPanelProps {
  month: string;
  currencies: CurrencyRanking[];
  monthControl?: ReactNode;
}

export function MonthlyRankingPanel({
  month,
  currencies,
  monthControl,
}: MonthlyRankingPanelProps) {
  const t = useTranslations("dashboard");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">{t("rankingTitle")}</h2>
        {monthControl ?? (
          <p className="text-sm text-muted-foreground">
            {t("rankingMonth", { month: formatDatePtBr(month) })}
          </p>
        )}
      </div>
      {currencies.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("rankingEmpty")}</p>
      ) : null}
      {currencies.map((currency) => (
        <Card key={currency.id}>
          <CardHeader>
            <CardTitle>{currency.pluralTitle || currency.title}</CardTitle>
            <CardDescription>{t("rankingDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            {currency.rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("rankingEmpty")}</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className={cn("pr-4", TABLE_HEAD_CELL_CLASS)}>
                      {t("position")}
                    </th>
                    <th className={cn("pr-4", TABLE_HEAD_CELL_CLASS)}>
                      {t("colaborator")}
                    </th>
                    <th className={TABLE_HEAD_CELL_CLASS}>{t("earned")}</th>
                  </tr>
                </thead>
                <tbody>
                  {currency.rows.map((row) => (
                    <tr key={row.userDocumentId} className="border-b">
                      <td className="py-2 pr-4">{row.rank}</td>
                      <td className="py-2 pr-4">{row.name}</td>
                      <td className="py-2">{row.totalIncome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

import type { ReactNode } from "react";

import type { BalanceAdjustmentResult } from "@/lib/dashboard/apply-balance-adjustment";
import type { BalanceCurrencyOption } from "@/components/dashboard/balance-adjustment-modal";
import type { Role } from "@/lib/auth/nav";
import type {
  ColaboratorInsightsData,
  ColaboratorOption,
  CurrencyRanking,
  MonthlyRankingData,
} from "@/lib/dashboard/types";

import { ColaboratorInsightsSection } from "./colaborator-insights-section";
import { MonthlyRankingPanel } from "./monthly-ranking-panel";

export interface DashboardInsightsBlockProps {
  showRanking?: boolean;
  ranking: MonthlyRankingData;
  monthControl?: ReactNode;
  monthKey?: string;
  currentMonthKey?: string;
  mode: "staff" | "self";
  role: Role;
  colaboratorOptions: ColaboratorOption[];
  selectedDocumentId: string;
  selectedName: string;
  insights: ColaboratorInsightsData;
  balanceCurrencyOptions?: BalanceCurrencyOption[];
  defaultBalanceCurrencyId?: string | null;
  onAdjustBalance?: (input: {
    colaboratorDocumentId: string;
    date: string;
    currencyId: string;
    amount: number;
  }) => Promise<BalanceAdjustmentResult>;
}

export function DashboardInsightsBlock({
  showRanking = false,
  ranking,
  monthControl,
  monthKey,
  currentMonthKey,
  mode,
  role,
  colaboratorOptions,
  selectedDocumentId,
  selectedName,
  insights,
  balanceCurrencyOptions = [],
  defaultBalanceCurrencyId = null,
  onAdjustBalance,
}: DashboardInsightsBlockProps) {
  const currencyRankings: CurrencyRanking[] = ranking.currencies;

  return (
    <div className="space-y-10">
      {showRanking ? (
        <MonthlyRankingPanel
          month={ranking.month}
          currencies={ranking.currencies}
          monthControl={monthControl}
        />
      ) : null}

      {selectedDocumentId ? (
        <ColaboratorInsightsSection
          mode={mode}
          role={role}
          colaboratorOptions={colaboratorOptions}
          selectedDocumentId={selectedDocumentId}
          selectedName={selectedName}
          insights={insights}
          monthKey={monthKey}
          currentMonthKey={currentMonthKey}
          currencyRankings={currencyRankings}
          balanceCurrencyOptions={balanceCurrencyOptions}
          defaultBalanceCurrencyId={defaultBalanceCurrencyId}
          onAdjustBalance={onAdjustBalance}
        />
      ) : null}
    </div>
  );
}

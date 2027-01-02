import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithIntl } from "@/test/test-utils";

import { ColaboratorInsightsSection } from "./colaborator-insights-section";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const INSIGHTS = {
  colaboratorDocumentId: "c1",
  month: "2026-07-01",
  dailyIncomeByCurrency: [
    {
      currencyId: 1,
      days: [{ date: "2026-07-05", amount: 30 }],
    },
  ],
  previousMonthsByCurrency: [
    {
      currencyId: 1,
      months: [
        {
          month: "2026-06-01",
          totalIncome: 50,
          totalOutcome: 10,
          net: 40,
        },
      ],
    },
  ],
};

const CURRENCIES = [
  {
    id: 1,
    name: "star",
    title: "Estrela",
    pluralTitle: "Estrelas",
    rows: [],
  },
];

describe("ColaboratorInsightsSection", () => {
  it("renders a select for staff roles", () => {
    renderWithIntl(
      <ColaboratorInsightsSection
        mode="staff"
        role="manager"
        colaboratorOptions={[
          { documentId: "c1", name: "Ana", code: 1 },
          { documentId: "c2", name: "Bia", code: 2 },
        ]}
        selectedDocumentId="c1"
        selectedName="Ana"
        insights={INSIGHTS}
        year={2026}
        month={7}
        currencyRankings={CURRENCIES}
        balanceCurrencyOptions={[{ id: "cur-1", label: "Estrelas" }]}
        onAdjustBalance={vi.fn()}
      />,
    );

    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajuste de saldo" })).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
  });

  it("hides balance adjustment for leader", () => {
    renderWithIntl(
      <ColaboratorInsightsSection
        mode="staff"
        role="leader"
        colaboratorOptions={[{ documentId: "c1", name: "Ana", code: 1 }]}
        selectedDocumentId="c1"
        selectedName="Ana"
        insights={INSIGHTS}
        year={2026}
        month={7}
        currencyRankings={CURRENCIES}
        balanceCurrencyOptions={[{ id: "cur-1", label: "Estrelas" }]}
        onAdjustBalance={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: "Ajuste de saldo" })).not.toBeInTheDocument();
  });

  it("renders today gain for colaborator self mode", () => {
    renderWithIntl(
      <ColaboratorInsightsSection
        mode="self"
        role="colaborator"
        colaboratorOptions={[]}
        selectedDocumentId="c1"
        selectedName="Ana"
        insights={INSIGHTS}
        year={2026}
        month={7}
        currencyRankings={CURRENCIES}
      />,
    );

    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.getByText("Ganho de hoje")).toBeInTheDocument();
  });

  it("asks staff to choose a collaborator before showing balances", () => {
    renderWithIntl(
      <ColaboratorInsightsSection
        mode="staff"
        role="manager"
        colaboratorOptions={[{ documentId: "c1", name: "Ana", code: 1 }]}
        selectedDocumentId=""
        selectedName=""
        insights={INSIGHTS}
        year={2026}
        month={7}
        currencyRankings={CURRENCIES}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(
      screen.getByRole("option", { name: "Escolha um colaborador." }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ganhos diários no mês")).not.toBeInTheDocument();
  });
});

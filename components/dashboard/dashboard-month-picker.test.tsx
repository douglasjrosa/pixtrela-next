import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithIntl } from "@/test/test-utils";

import { DashboardMonthPicker } from "./dashboard-month-picker";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("DashboardMonthPicker", () => {
  it("shows the selected month and year", () => {
    renderWithIntl(
      <DashboardMonthPicker
        monthKey="2027-01"
        currentMonthKey="2027-01"
        colaboratorDocumentId="c1"
      />,
    );

    expect(screen.getByLabelText("Referência")).toBeInTheDocument();
    expect(screen.getByLabelText("Mês")).toHaveValue("1");
    expect(screen.getByLabelText("Ano")).toHaveValue("2027");
  });

  it("opens the dashboard on the chosen month", async () => {
    const user = userEvent.setup();
    push.mockClear();

    renderWithIntl(
      <DashboardMonthPicker
        monthKey="2027-01"
        currentMonthKey="2027-01"
        colaboratorDocumentId="c1"
      />,
    );

    await user.selectOptions(screen.getByLabelText("Ano"), "2026");

    expect(push).toHaveBeenCalledWith("/?month=2026-01&colaborator=c1");
  });
});

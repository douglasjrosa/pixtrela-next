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
  it("shows the selected month and year on the button", () => {
    renderWithIntl(
      <DashboardMonthPicker
        year={2027}
        month={1}
        currentYear={2027}
        currentMonth={1}
        colaboratorDocumentId="c1"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Referência: Janeiro - 2027" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Ano")).not.toBeInTheDocument();
  });

  it("opens the month and year dialog from the reference button", async () => {
    const user = userEvent.setup();

    renderWithIntl(
      <DashboardMonthPicker
        year={2027}
        month={1}
        currentYear={2027}
        currentMonth={1}
        colaboratorDocumentId=""
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Referência: Janeiro - 2027" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Mês e ano" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Ano")).toBeInTheDocument();
    expect(screen.getByLabelText("Mês")).toBeInTheDocument();
  });

  it("waits for OK before opening the chosen month", async () => {
    const user = userEvent.setup();
    push.mockClear();

    renderWithIntl(
      <DashboardMonthPicker
        year={2027}
        month={1}
        currentYear={2027}
        currentMonth={1}
        colaboratorDocumentId="c1"
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Referência: Janeiro - 2027" }),
    );
    await user.selectOptions(screen.getByLabelText("Ano"), "2026");
    expect(push).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "OK" }));
    expect(push).toHaveBeenCalledWith("/?year=2026&month=1&colaborator=c1");
  });

  it("closes without navigating when cancelled", async () => {
    const user = userEvent.setup();
    push.mockClear();

    renderWithIntl(
      <DashboardMonthPicker
        year={2027}
        month={1}
        currentYear={2027}
        currentMonth={1}
        colaboratorDocumentId=""
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Referência: Janeiro - 2027" }),
    );
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Ano")).not.toBeInTheDocument();
  });
});

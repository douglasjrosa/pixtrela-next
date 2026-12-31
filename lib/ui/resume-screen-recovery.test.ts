import { describe, expect, it, vi } from "vitest";

import {
  readPageText,
  recoverVisibleScreen,
} from "./resume-screen-recovery";

describe("recoverVisibleScreen", () => {
  it("reloads when the visible page has no text", () => {
    document.body.textContent = "";
    const reload = vi.fn();

    recoverVisibleScreen(document, reload);

    expect(reload).toHaveBeenCalledOnce();
  });

  it("keeps the current page when the screen wakes with content", () => {
    document.body.textContent = "Totem";
    const reload = vi.fn();
    const before = document.body.style.transform;

    recoverVisibleScreen(document, reload);

    expect(reload).not.toHaveBeenCalled();
    expect(document.body.style.transform).toBe(before);
    expect(readPageText(document)).toBe("Totem");
  });
});

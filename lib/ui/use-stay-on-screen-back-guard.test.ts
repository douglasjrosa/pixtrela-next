import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { useStayOnScreenBackGuard } from "./use-stay-on-screen-back-guard";

describe("useStayOnScreenBackGuard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("locks the current login URL, including the query string", () => {
    window.history.replaceState({}, "", "/login?callbackUrl=%2Fkiosk");
    const pushState = vi.spyOn(window.history, "pushState");

    renderHook(() => useStayOnScreenBackGuard());

    expect(pushState).toHaveBeenCalledWith(
      { stayOnScreen: true },
      "",
      "/login?callbackUrl=%2Fkiosk",
    );
  });

  it("returns to the kiosk screen when back changes the URL", () => {
    window.history.replaceState({}, "", "/kiosk");
    renderHook(() => useStayOnScreenBackGuard());

    act(() => {
      window.history.replaceState({}, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(window.location.pathname).toBe("/kiosk");
  });

  it("stops locking after the screen unmounts", () => {
    window.history.replaceState({}, "", "/login");
    const { unmount } = renderHook(() => useStayOnScreenBackGuard());
    unmount();

    const pushState = vi.spyOn(window.history, "pushState");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(pushState).not.toHaveBeenCalled();
  });
});

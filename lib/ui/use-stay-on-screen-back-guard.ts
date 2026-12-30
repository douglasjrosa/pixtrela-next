"use client";

import { useEffect } from "react";

const STAY_ON_SCREEN_STATE = { stayOnScreen: true } as const;

function currentScreenUrl(): string {
  const { pathname, search, hash } = window.location;
  return `${pathname}${search}${hash}`;
}

function lockScreen(url: string): void {
  window.history.pushState(STAY_ON_SCREEN_STATE, "", url);
}

/** Makes the browser or PWA back button a no-op on the current screen. */
export function useStayOnScreenBackGuard(): void {
  useEffect(() => {
    const lockedUrl = currentScreenUrl();
    lockScreen(lockedUrl);

    function handlePopState(): void {
      lockScreen(lockedUrl);
    }

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);
}

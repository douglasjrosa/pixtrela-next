"use client";

import { useStayOnScreenBackGuard } from "@/lib/ui/use-stay-on-screen-back-guard";

/** Keeps the system back button on the current screen. */
export function StayOnScreenBackGuard() {
  useStayOnScreenBackGuard();
  return null;
}

"use client";

import { useEffect } from "react";

import { recoverVisibleScreen } from "@/lib/ui/resume-screen-recovery";
import { reloadCurrentDocument } from "@/lib/navigation/reload-document";

/** Restores the page after the tablet screen turns off and wakes. */
export function ResumeScreenRecovery() {
  useEffect(() => {
    function recover(): void {
      recoverVisibleScreen(document, reloadCurrentDocument);
    }

    document.addEventListener("visibilitychange", recover);
    window.addEventListener("pageshow", recover);
    return () => {
      document.removeEventListener("visibilitychange", recover);
      window.removeEventListener("pageshow", recover);
    };
  }, []);

  return null;
}

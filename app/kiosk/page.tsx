import { KioskEntryScreen } from "@/components/kiosk/kiosk-entry-screen";
import { StayOnScreenBackGuard } from "@/components/navigation/stay-on-screen-back-guard";
import { loadEntryAccessSettings } from "@/lib/entry-access/load-entry-access";

import { KioskHomeClient } from "./kiosk-home-client";

export default async function KioskPage() {
  const accessSettings = await loadEntryAccessSettings("kiosk");

  return (
    <>
      <StayOnScreenBackGuard />
      <KioskEntryScreen>
        <KioskHomeClient accessSettings={accessSettings} />
      </KioskEntryScreen>
    </>
  );
}

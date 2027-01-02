import { redirect } from "next/navigation";

import { getAppSession } from "@/lib/auth/app-session";
import { adjustColaboratorBalance } from "@/app/(app)/balance-adjustment-actions";
import { StaffDashboardView } from "@/components/dashboard/staff-dashboard-view";
import type { Role } from "@/lib/auth/nav";
import { loadColaboratorOptions } from "@/lib/dashboard/load-colaborator-options";
import {
  buildDashboardPath,
  canonicalDashboardPath,
  firstQueryValue,
  parseDashboardPeriod,
} from "@/lib/dashboard/reference-month";

interface DashboardPageProps {
  searchParams: Promise<{
    colaborator?: string | string[];
    year?: string | string[];
    month?: string | string[];
  }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const session = await getAppSession();
  const role = session?.user?.role as Role | undefined;
  const params = await searchParams;
  const period = parseDashboardPeriod(
    firstQueryValue(params.year),
    firstQueryValue(params.month),
  );
  if (!period) redirect(canonicalDashboardPath());

  const colaboratorOptions = await loadColaboratorOptions(role);
  const colaboratorParam = firstQueryValue(params.colaborator);
  const colaboratorKnown = colaboratorOptions.some(
    (option) => option.documentId === colaboratorParam,
  );
  if (colaboratorParam && !colaboratorKnown) {
    redirect(buildDashboardPath(period));
  }

  return (
    <StaffDashboardView
      role={role}
      sessionUserId={session?.user?.id}
      colaboratorParam={colaboratorKnown ? colaboratorParam : undefined}
      year={period.year}
      month={period.month}
      colaboratorOptions={colaboratorOptions}
      onAdjustBalance={adjustColaboratorBalance}
    />
  );
}

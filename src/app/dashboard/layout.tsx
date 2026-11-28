import type { ReactNode } from "react";
import HostDashboardShell from "./_components/HostDashboardShell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <HostDashboardShell>{children}</HostDashboardShell>;
}

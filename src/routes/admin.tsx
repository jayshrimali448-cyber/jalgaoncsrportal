import { createFileRoute } from "@tanstack/react-router";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

export const Route = createFileRoute("/admin")({
  component: () => <DashboardLayout role="admin" />,
});

import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/receiver/")({
  head: () => pageHead("Dashboard", "Dashboard page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Dashboard" />,
});

import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/account/notifications")({
  head: () => pageHead("Notifications", "Notifications page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Notifications" />,
});

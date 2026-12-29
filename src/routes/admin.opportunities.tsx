import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/opportunities")({
  head: () => pageHead("Opportunity Moderation", "Opportunity Moderation page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Opportunity Moderation" />,
});

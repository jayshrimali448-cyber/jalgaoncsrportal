import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/audit")({
  head: () => pageHead("Audit Trail", "Audit Trail page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Audit Trail" />,
});

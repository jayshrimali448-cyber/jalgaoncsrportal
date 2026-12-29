import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/receivers")({
  head: () => pageHead("Receiver Management", "Receiver Management page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Receiver Management" />,
});

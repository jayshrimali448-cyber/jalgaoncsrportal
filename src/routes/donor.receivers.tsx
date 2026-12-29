import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/donor/receivers")({
  head: () => pageHead("Receiver Discovery", "Receiver Discovery page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Receiver Discovery" />,
});

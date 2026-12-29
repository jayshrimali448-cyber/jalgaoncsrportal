import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/receiver/expenses")({
  head: () => pageHead("Expense Records", "Expense Records page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Expense Records" />,
});

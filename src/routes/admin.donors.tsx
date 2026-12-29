import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/donors")({
  head: () => pageHead("Donor Management", "Donor Management page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Donor Management" />,
});

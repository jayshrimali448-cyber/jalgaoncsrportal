import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";

export const Route = createFileRoute("/donor/opportunity-form")({
  validateSearch: searchStrings("id"),
  head: () => pageHead("Create Opportunity", "Create Opportunity page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Create Opportunity" />,
});

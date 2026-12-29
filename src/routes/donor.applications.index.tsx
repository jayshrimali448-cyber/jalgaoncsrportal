import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";

export const Route = createFileRoute("/donor/applications/")({
  validateSearch: searchStrings("opp", "status"),
  head: () => pageHead("Applications", "Applications page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Applications" />,
});

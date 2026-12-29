import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";

export const Route = createFileRoute("/account/projects/")({
  validateSearch: searchStrings("status"),
  head: () => pageHead("Projects", "Projects page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Projects" />,
});

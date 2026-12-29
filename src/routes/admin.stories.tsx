import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/stories")({
  head: () => pageHead("Impact Stories", "Impact Stories page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Impact Stories" />,
});

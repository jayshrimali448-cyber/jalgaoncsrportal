import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/account/help")({
  head: () => pageHead("Help & Support", "Help & Support page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Help & Support" />,
});

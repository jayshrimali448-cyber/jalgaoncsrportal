import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/donor/applications/$appId")({
  head: () => pageHead("Application", "Application page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Application" />,
});

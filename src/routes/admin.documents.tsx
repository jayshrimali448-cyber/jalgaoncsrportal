import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/documents")({
  head: () => pageHead("Document Verification", "Document Verification page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="Document Verification" />,
});

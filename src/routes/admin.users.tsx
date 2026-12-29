import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/common/ComingSoon";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";

export const Route = createFileRoute("/admin/users")({
  validateSearch: searchStrings("q"),
  head: () => pageHead("User Management", "User Management page of the Jalgaon CSR portal demo."),
  component: () => <ComingSoon title="User Management" />,
});

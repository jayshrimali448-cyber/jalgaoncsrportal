import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/common/misc";
import { OpportunityBrowser, browseSearch, type BrowseKey } from "@/components/dashboard/OpportunityBrowser";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/receiver/opportunities/")({
  validateSearch: browseSearch,
  head: () => pageHead("Explore Opportunities", "Search and filter CSR opportunities with a match score for the receiver."),
  component: Explore,
});

function Explore() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setParam = (key: BrowseKey, value: string) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
    });
  return (
    <div>
      <PageHeader title="Explore Opportunities" description="Each card shows how well the opportunity matches your organization." />
      <OpportunityBrowser mode="receiver" search={search} setParam={setParam} clear={() => void navigate({ to: ".", search: {}, replace: true })} />
    </div>
  );
}

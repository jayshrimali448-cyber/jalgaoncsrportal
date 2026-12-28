import { createFileRoute } from "@tanstack/react-router";

import { OpportunityBrowser, browseSearch, type BrowseKey } from "@/components/dashboard/OpportunityBrowser";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/opportunities/")({
  validateSearch: browseSearch,
  head: () =>
    pageHead("Opportunities", "Browse CSR opportunities in Jalgaon district by sector, location, support type, budget and deadline."),
  component: Opportunities,
});

function Opportunities() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { t } = useStore();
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
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-4xl font-bold">{t("Opportunities")}</h1>
        <p className="mb-8 mt-2 max-w-2xl text-[15px] text-muted-foreground">
          CSR opportunities published by demo donors. Private documents are never shown here.
        </p>
        <OpportunityBrowser mode="public" search={search} setParam={setParam} clear={() => void navigate({ to: ".", search: {}, replace: true })} />
      </div>
    </PublicLayout>
  );
}

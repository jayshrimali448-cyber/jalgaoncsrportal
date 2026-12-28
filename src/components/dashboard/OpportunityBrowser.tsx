import { LayoutGrid, List, SearchX } from "lucide-react";
import { useMemo, useState } from "react";

import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { EmptyState, SearchInput } from "@/components/common/misc";
import { SelectField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { searchStrings } from "@/lib/search";
import { isPublicOpp, matchOpportunity, todayISO } from "@/services/selectors";
import { ORG_TYPES, SECTORS, SUPPORT_TYPES, TALUKAS } from "@/types";

export const browseSearch = searchStrings(
  "q",
  "sector",
  "taluka",
  "support",
  "budget",
  "deadline",
  "eligibility",
  "status",
  "sort",
  "view",
);
export type BrowseSearch = ReturnType<typeof browseSearch>;
export type BrowseKey = keyof BrowseSearch;

const BUDGETS = ["Up to ₹5 lakh", "₹5 lakh to ₹10 lakh", "Above ₹10 lakh"];
const DEADLINES = ["Within 30 days", "Within 90 days"];
const STATUSES = ["Published", "Open", "Evaluation", "Closed"];
const SORTS = ["Newest", "Deadline", "Budget"];
const PAGE = 6;

const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export function OpportunityBrowser({
  mode,
  search,
  setParam,
  clear,
}: {
  mode: "public" | "receiver";
  search: BrowseSearch;
  setParam: (key: BrowseKey, value: string) => void;
  clear: () => void;
}) {
  const { db, org, t } = useStore();
  const [shown, setShown] = useState(PAGE);
  const list = search.view === "list";
  const sort = search.sort ?? "Newest";

  const results = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    const today = todayISO();
    const items = db.opportunities.filter((o) => {
      if (!isPublicOpp(o)) return false;
      if (q && !`${o.title} ${o.description} ${o.sector} ${o.location}`.toLowerCase().includes(q)) return false;
      if (search.sector && o.sector !== search.sector) return false;
      if (search.taluka && o.taluka !== search.taluka) return false;
      if (search.support && o.supportType !== search.support) return false;
      if (search.status && o.status !== search.status) return false;
      if (search.eligibility && !o.eligibleOrgTypes.some((e) => e === search.eligibility)) return false;
      if (search.budget === BUDGETS[0] && o.budget > 500000) return false;
      if (search.budget === BUDGETS[1] && (o.budget <= 500000 || o.budget > 1000000)) return false;
      if (search.budget === BUDGETS[2] && o.budget <= 1000000) return false;
      if (search.deadline === DEADLINES[0] && (o.deadline < today || o.deadline > addDays(30))) return false;
      if (search.deadline === DEADLINES[1] && (o.deadline < today || o.deadline > addDays(90))) return false;
      return true;
    });
    items.sort((a, b) =>
      sort === "Deadline"
        ? a.deadline.localeCompare(b.deadline)
        : sort === "Budget"
          ? b.budget - a.budget
          : b.createdAt.localeCompare(a.createdAt),
    );
    return items;
  }, [db.opportunities, search, sort]);

  const activeFilters = (Object.keys(search) as BrowseKey[]).filter((k) => k !== "view" && k !== "sort").length;
  const filter = (key: BrowseKey, label: string, options: readonly string[]) => (
    <SelectField
      value={search[key] ?? ""}
      onChange={(v) => {
        setShown(PAGE);
        setParam(key, v);
      }}
      options={options}
      allLabel={label}
      ariaLabel={label}
    />
  );

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            value={search.q ?? ""}
            onChange={(v) => {
              setShown(PAGE);
              setParam("q", v);
            }}
            placeholder="Search opportunities by title"
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <div className="w-40">
              <SelectField value={sort} onChange={(v) => setParam("sort", v === "Newest" ? "" : v)} options={SORTS} ariaLabel="Sort by" />
            </div>
            <div className="flex rounded-full bg-secondary p-1" role="group" aria-label="View">
              <Button variant={list ? "ghost" : "default"} size="icon-sm" aria-label="Grid view" aria-pressed={!list} onClick={() => setParam("view", "")}>
                <LayoutGrid />
              </Button>
              <Button variant={list ? "default" : "ghost"} size="icon-sm" aria-label="List view" aria-pressed={list} onClick={() => setParam("view", "list")}>
                <List />
              </Button>
            </div>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filter("sector", "All sectors", SECTORS)}
          {filter("taluka", "All locations (taluka)", TALUKAS)}
          {filter("support", "All support types", SUPPORT_TYPES)}
          {filter("budget", "Any budget", BUDGETS)}
          {filter("deadline", "Any deadline", DEADLINES)}
          {filter("eligibility", "Any eligibility", ORG_TYPES)}
          {filter("status", "Any status", STATUSES)}
          <Button variant="outline" className="h-10" disabled={activeFilters === 0} onClick={clear}>
            {t("Clear filters")}
            {activeFilters > 0 && ` (${activeFilters})`}
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "opportunity" : "opportunities"} found
      </p>

      {results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No results found"
          description="Try a different search word or remove some filters."
          action={<Button variant="outline" onClick={clear}>{t("Clear filters")}</Button>}
        />
      ) : (
        <div className={list ? "space-y-4" : "grid gap-5 md:grid-cols-2 xl:grid-cols-3"}>
          {results.slice(0, shown).map((o) => (
            <OpportunityCard
              key={o.id}
              opp={o}
              mode={mode}
              list={list}
              match={mode === "receiver" && org ? matchOpportunity(db, org, o) : undefined}
            />
          ))}
        </div>
      )}
      {results.length > shown && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={() => setShown((s) => s + PAGE)}>{t("Load more")}</Button>
        </div>
      )}
    </div>
  );
}

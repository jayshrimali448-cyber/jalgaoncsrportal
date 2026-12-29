import { createFileRoute, Link } from "@tanstack/react-router";
import { FilePlus2 } from "lucide-react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, PageHeader, SearchInput } from "@/components/common/misc";
import { OppActions } from "@/components/dashboard/OppActions";
import { SelectField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSession } from "@/context/store";
import { fmtDate, inr } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { searchStrings } from "@/lib/search";
import { OPP_STATUSES } from "@/types";

export const Route = createFileRoute("/donor/opportunities/")({
  validateSearch: searchStrings("q", "status"),
  head: () => pageHead("My Opportunities", "Create, edit, publish and close the donor's CSR opportunities."),
  component: MyOpportunities,
});

function MyOpportunities() {
  const { db, user, t } = useSession();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (key: "q" | "status", value: string) =>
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
  const q = (search.q ?? "").toLowerCase();
  const opps = db.opportunities
    .filter((o) => o.donorId === user.orgId)
    .filter((o) => !q || `${o.title} ${o.sector} ${o.location}`.toLowerCase().includes(q))
    .filter((o) =>
      !search.status
        ? true
        : search.status === "Live"
          ? ["Published", "Open", "Evaluation"].includes(o.status)
          : o.status === search.status,
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <PageHeader
        title="My Opportunities"
        description="Edit drafts, publish, close or cancel. Click a title to see its applications."
        actions={
          <Button asChild>
            <Link to="/donor/opportunity-form"><FilePlus2 />{t("Create Opportunity")}</Link>
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search.q ?? ""} onChange={(v) => set("q", v)} placeholder="Search opportunities" className="flex-1" />
        <div className="sm:w-56">
          <SelectField value={search.status ?? ""} onChange={(v) => set("status", v)} options={["Live", ...OPP_STATUSES]} allLabel="All statuses" />
        </div>
      </div>
      {opps.length === 0 ? (
        <EmptyState
          title="No results found"
          description="No opportunity matches this search. Create one or clear the filters."
          action={<Button variant="outline" onClick={() => void navigate({ to: ".", search: {} })}>{t("Clear filters")}</Button>}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opportunity</TableHead>
                <TableHead>{t("Sector")}</TableHead>
                <TableHead>{t("Budget")}</TableHead>
                <TableHead>{t("Deadline")}</TableHead>
                <TableHead>{t("Applications")}</TableHead>
                <TableHead>{t("Status")}</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {opps.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="min-w-56">
                    <Link to="/donor/opportunities/$oppId" params={{ oppId: o.id }} className="font-medium hover:text-primary">
                      {o.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{o.location}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{t(o.sector)}</TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">{inr(o.budget)}</TableCell>
                  <TableCell className="whitespace-nowrap">{fmtDate(o.deadline)}</TableCell>
                  <TableCell>
                    <Link to="/donor/applications" search={{ opp: o.id }} className="font-medium text-primary hover:underline">
                      {db.applications.filter((a) => a.opportunityId === o.id).length}
                    </Link>
                  </TableCell>
                  <TableCell><StatusBadge status={o.status} /></TableCell>
                  <TableCell><OppActions opp={o} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

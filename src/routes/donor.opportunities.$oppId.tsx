import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Pencil } from "lucide-react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState, InfoRow, Panel } from "@/components/common/misc";
import { OppActions } from "@/components/dashboard/OppActions";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/store";
import { docTypeName } from "@/data/docTypes";
import { fmtDate, inr } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { getOrg } from "@/services/selectors";

export const Route = createFileRoute("/donor/opportunities/$oppId")({
  head: () => pageHead("Opportunity", "Details and received applications for one of the donor's opportunities."),
  component: DonorOpportunity,
});

function DonorOpportunity() {
  const { oppId } = Route.useParams();
  const { db, user, t } = useSession();
  const opp = db.opportunities.find((o) => o.id === oppId && o.donorId === user.orgId);
  if (!opp)
    return (
      <EmptyState
        title="Opportunity not found"
        description="You can only open your own opportunities."
        action={<Button asChild variant="outline"><Link to="/donor/opportunities">{t("My Opportunities")}</Link></Button>}
      />
    );
  const apps = db.applications.filter((a) => a.opportunityId === opp.id);
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/donor/opportunities"><ArrowLeft />{t("My Opportunities")}</Link>
      </Button>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={opp.status} />
            <span className="text-xs text-muted-foreground">Moderation: {opp.moderation}</span>
          </div>
          <h1 className="mt-2 text-[28px] font-semibold leading-tight">{opp.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {opp.status !== "Closed" && opp.status !== "Cancelled" && (
            <Button asChild variant="outline">
              <Link to="/donor/opportunity-form" search={{ id: opp.id }}><Pencil />{t("Edit")}</Link>
            </Button>
          )}
          <OppActions opp={opp} />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Details">
          <dl>
            <InfoRow label="Sector">{t(opp.sector)}</InfoRow>
            <InfoRow label="Location">{opp.location}</InfoRow>
            <InfoRow label="Budget">{inr(opp.budget)}</InfoRow>
            <InfoRow label="Support type">{t(opp.supportType)}</InfoRow>
            <InfoRow label="Application deadline">{fmtDate(opp.deadline)}</InfoRow>
            <InfoRow label="Eligible organizations">{opp.eligibleOrgTypes.join(", ")}</InfoRow>
            <InfoRow label="Required documents">{opp.requiredDocs.map(docTypeName).join(", ")}</InfoRow>
          </dl>
        </Panel>
        <Panel title="Description">
          <p className="text-sm leading-relaxed">{opp.description}</p>
          <h3 className="mt-4 text-sm font-semibold">{t("Eligibility criteria")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{opp.eligibility}</p>
          <h3 className="mt-4 text-sm font-semibold">{t("Expected outcomes")}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{opp.outcomes}</p>
        </Panel>
      </div>
      <Panel title={`Received applications (${apps.length})`}>
        {apps.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No applications received yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {apps.map((a) => (
              <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0">
                  <Link to="/donor/applications/$appId" params={{ appId: a.id }} className="block truncate text-sm font-medium hover:text-primary">
                    {a.projectTitle}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {getOrg(db, a.receiverId)?.name} · {inr(a.requestedAmount)} · {fmtDate(a.appliedAt)}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

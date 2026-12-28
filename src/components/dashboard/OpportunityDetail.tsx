import { Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, IndianRupee, MapPin, Package, Users } from "lucide-react";

import { MatchBadge } from "@/components/cards/OpportunityCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DemoNote, EmptyState, Panel } from "@/components/common/misc";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { docTypeName } from "@/data/docTypes";
import { useApply } from "@/hooks/useApply";
import { fmtDate, inr } from "@/lib/format";
import { effectiveStatus, getDoc, getOrg, isAccepting, isPublicOpp, matchOpportunity, requiredDocsFor } from "@/services/selectors";

export function OpportunityDetail({ oppId, mode }: { oppId: string; mode: "public" | "receiver" }) {
  const { db, org, user, t } = useStore();
  const apply = useApply();
  const opp = db.opportunities.find((o) => o.id === oppId);
  const back =
    mode === "receiver" ? (
      <Link to="/receiver/opportunities"><ArrowLeft />{t("Opportunities")}</Link>
    ) : (
      <Link to="/opportunities"><ArrowLeft />{t("Opportunities")}</Link>
    );

  if (!opp || !isPublicOpp(opp)) {
    return (
      <EmptyState
        title="Opportunity not found"
        description="It may have been removed or is not public."
        action={<Button asChild variant="outline">{back}</Button>}
      />
    );
  }
  const donor = getOrg(db, opp.donorId);
  const receiver = mode === "receiver" && org?.kind === "receiver" ? org : undefined;
  const docs = receiver ? requiredDocsFor(opp, receiver) : opp.requiredDocs;
  const applied = user ? db.applications.find((a) => a.opportunityId === opp.id && a.receiverId === user.orgId) : undefined;
  const facts = [
    { icon: MapPin, label: "Location", value: opp.location },
    { icon: IndianRupee, label: "Budget", value: inr(opp.budget) },
    { icon: Package, label: "Support type", value: t(opp.supportType) },
    { icon: CalendarDays, label: "Application deadline", value: fmtDate(opp.deadline) },
    { icon: Users, label: "Eligible organizations", value: opp.eligibleOrgTypes.join(", ") },
  ];

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">{back}</Button>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary">{t(opp.sector)}</span>
              <StatusBadge status={opp.status} />
            </div>
            <h1 className="mt-3 text-[28px] font-semibold leading-tight">{opp.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {donor?.name}
              {donor?.illustrative && " · illustrative donor for this college project, not an official partner"}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground">{opp.description}</p>
          </Panel>
          <Panel title="Eligibility criteria">
            <p className="text-[15px] leading-relaxed">{opp.eligibility}</p>
          </Panel>
          <Panel title="Required documents">
            <ul className="divide-y divide-border">
              {docs.map((k) => (
                <li key={k} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0">{docTypeName(k)}</span>
                  {receiver && <StatusBadge status={effectiveStatus(getDoc(db, receiver.id, k))} />}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              You can apply before every document is verified, but the donor cannot approve until these checks pass.
            </p>
          </Panel>
          <Panel title="Expected outcomes">
            <p className="text-[15px] leading-relaxed">{opp.outcomes}</p>
          </Panel>
        </div>
        <aside className="space-y-6">
          <Panel>
            <dl className="space-y-4">
              {facts.map((f) => (
                <div key={f.label} className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                    <f.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{t(f.label)}</dt>
                    <dd className="text-sm font-medium">{f.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <div className="mt-6 space-y-2">
              {applied ? (
                <Button asChild className="w-full" variant="outline">
                  <Link to="/receiver/applications">Already applied · view my application</Link>
                </Button>
              ) : (
                <Button className="w-full" size="lg" disabled={!isAccepting(opp)} onClick={() => apply(opp)}>
                  {isAccepting(opp) ? t("Apply Now") : "Not accepting applications"}
                </Button>
              )}
              {!isAccepting(opp) && (
                <p className="text-center text-xs text-muted-foreground">
                  This opportunity is {opp.status.toLowerCase()} and cannot receive new applications.
                </p>
              )}
            </div>
          </Panel>
          {receiver && <MatchBadge match={matchOpportunity(db, receiver, opp)} detailed />}
          <DemoNote>
            Fictional opportunity for a college project. Funds are recorded in the portal but never transferred through it.
          </DemoNote>
        </aside>
      </div>
    </div>
  );
}

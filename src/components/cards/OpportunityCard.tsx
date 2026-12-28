import { Link } from "@tanstack/react-router";
import { CalendarDays, CheckCircle2, CircleAlert, IndianRupee, MapPin, Package } from "lucide-react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { useApply } from "@/hooks/useApply";
import { fmtDate, inrShort } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getOrg, isAccepting, type MatchResult } from "@/services/selectors";
import type { Opportunity } from "@/types";

export function MatchBadge({ match, detailed = false }: { match: MatchResult; detailed?: boolean }) {
  return (
    <div className="rounded-xl bg-info-soft p-3">
      <p className="text-sm font-semibold text-primary">{match.score}% Match</p>
      {detailed && (
        <>
          <ul className="mt-2 space-y-1.5">
            {match.reasons.map((r) => (
              <li key={r.text} className="flex items-start gap-2 text-[13px] text-foreground">
                {r.ok ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                ) : (
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                )}
                {r.text}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            Rule-based suggestion only. A match does not approve an application or guarantee funding.
          </p>
        </>
      )}
    </div>
  );
}

export function OpportunityCard({
  opp,
  mode,
  match,
  list = false,
}: {
  opp: Opportunity;
  mode: "public" | "receiver";
  match?: MatchResult | undefined;
  list?: boolean;
}) {
  const { db, t } = useStore();
  const apply = useApply();
  const donor = getOrg(db, opp.donorId);
  const title = <span className="hover:text-primary">{opp.title}</span>;
  const meta = [
    { icon: MapPin, text: opp.location },
    { icon: IndianRupee, text: `${t("Budget")}: ${inrShort(opp.budget)}` },
    { icon: Package, text: t(opp.supportType) },
    { icon: CalendarDays, text: `${t("Deadline")}: ${fmtDate(opp.deadline)}` },
  ];
  return (
    <article
      className={cn(
        "card-surface flex gap-4 p-5 transition-shadow duration-200 hover:shadow-lift",
        list ? "flex-col md:flex-row md:items-center" : "flex-col",
      )}
    >
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary">{t(opp.sector)}</span>
          <StatusBadge status={opp.status} />
        </div>
        <div>
          <h3 className="text-[17px] font-semibold leading-snug">
            {mode === "receiver" ? (
              <Link to="/receiver/opportunities/$oppId" params={{ oppId: opp.id }}>{title}</Link>
            ) : (
              <Link to="/opportunities/$oppId" params={{ oppId: opp.id }}>{title}</Link>
            )}
          </h3>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {donor?.name}
            {donor?.illustrative && " (illustrative donor)"}
          </p>
        </div>
        <ul className={cn("grid gap-1.5 text-[13px] text-muted-foreground", list ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2")}>
          {meta.map((m) => (
            <li key={m.text} className="flex min-w-0 items-center gap-1.5">
              <m.icon className="size-3.5 shrink-0" />
              <span className="truncate">{m.text}</span>
            </li>
          ))}
        </ul>
        {match && <MatchBadge match={match} />}
      </div>
      <div className={cn("flex shrink-0 gap-2", list ? "md:flex-col" : "pt-1")}>
        <Button asChild variant="outline" size="sm" className="flex-1">
          {mode === "receiver" ? (
            <Link to="/receiver/opportunities/$oppId" params={{ oppId: opp.id }}>{t("View Details")}</Link>
          ) : (
            <Link to="/opportunities/$oppId" params={{ oppId: opp.id }}>{t("View Details")}</Link>
          )}
        </Button>
        <Button size="sm" className="flex-1" disabled={!isAccepting(opp)} onClick={() => apply(opp)}>
          {isAccepting(opp) ? t("Apply Now") : t("Closed")}
        </Button>
      </div>
    </article>
  );
}

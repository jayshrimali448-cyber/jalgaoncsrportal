import { createFileRoute } from "@tanstack/react-router";
import {
  Banknote,
  CheckCircle2,
  ClipboardList,
  FileClock,
  FolderKanban,
  HandCoins,
  Megaphone,
  Star,
  Wallet,
} from "lucide-react";

import { StatCard } from "@/components/cards/StatCard";
import { BarCard, PieCard, countBy } from "@/components/charts/Charts";
import { DemoNote, PageHeader } from "@/components/common/misc";
import { useSession } from "@/context/store";
import { inr, inrShort } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { projectProgress } from "@/services/selectors";
import { APP_STATUSES } from "@/types";

export const Route = createFileRoute("/donor/")({
  head: () => pageHead("Donor dashboard", "Opportunities, applications, projects and amounts for the signed-in donor."),
  component: DonorDashboard,
});

function DonorDashboard() {
  const { db, user, org } = useSession();
  const opps = db.opportunities.filter((o) => o.donorId === user.orgId);
  const oppIds = new Set(opps.map((o) => o.id));
  const apps = db.applications.filter((a) => oppIds.has(a.opportunityId));
  const projects = db.projects.filter((p) => p.donorId === user.orgId);
  const committed = projects.reduce((s, p) => s + p.committed, 0);
  const disbursed = projects.reduce((s, p) => s + p.disbursed, 0);
  const live = opps.filter((o) => ["Published", "Open", "Evaluation"].includes(o.status));
  const pendingReports = projects.filter((p) => p.status !== "Cancelled" && !p.finalReport?.acknowledged);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description={`${org?.name ?? ""}${org?.illustrative ? " · illustrative donor for this college project" : ""}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={HandCoins} label="Total Opportunities" value={opps.length} hint="All statuses" link={{ to: "/donor/opportunities" }} />
        <StatCard icon={Megaphone} label="Published Opportunities" value={live.length} hint="Published, open or in evaluation" link={{ to: "/donor/opportunities", search: { status: "Live" } }} />
        <StatCard icon={ClipboardList} label="Received Applications" value={apps.length} hint={`${apps.filter((a) => a.status === "Submitted").length} new`} link={{ to: "/donor/applications" }} />
        <StatCard icon={Star} label="Shortlisted Applications" value={apps.filter((a) => a.status === "Shortlisted").length} link={{ to: "/donor/applications", search: { status: "Shortlisted" } }} />
        <StatCard icon={CheckCircle2} label="Approved Applications" value={apps.filter((a) => a.status === "Approved").length} link={{ to: "/donor/applications", search: { status: "Approved" } }} />
        <StatCard icon={FolderKanban} label="Active Projects" value={projects.filter((p) => p.status === "Active").length} link={{ to: "/account/projects", search: { status: "Active" } }} />
        <StatCard icon={Wallet} label="Committed Amount" value={inrShort(committed)} hint={inr(committed)} link={{ to: "/account/reports" }} />
        <StatCard icon={Banknote} label="Disbursed Amount" value={inrShort(disbursed)} hint="Recorded only, paid outside the portal" link={{ to: "/account/reports" }} />
        <StatCard icon={FileClock} label="Pending Reports" value={pendingReports.length} hint="Projects without an acknowledged final report" link={{ to: "/account/projects", search: { status: "Pending report" } }} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <PieCard title="Applications by status" data={countBy(apps, (a) => a.status, APP_STATUSES)} />
        <BarCard title="Opportunities by sector" data={countBy(opps, (o) => o.sector)} series={[{ key: "value", label: "Opportunities" }]} />
        <BarCard
          title="Project progress"
          data={projects.map((p) => ({ name: p.name, progress: projectProgress(p) }))}
          series={[{ key: "progress", label: "Progress %" }]}
          formatter={(v) => `${v}%`}
        />
        <BarCard
          title="Committed versus disbursed amounts"
          data={projects.map((p) => ({ name: p.name, committed: p.committed, disbursed: p.disbursed }))}
          series={[
            { key: "committed", label: "Committed" },
            { key: "disbursed", label: "Disbursed" },
          ]}
          formatter={inrShort}
        />
      </div>
      <DemoNote>All names and amounts are fictional. The portal records funding information and never transfers money.</DemoNote>
    </div>
  );
}

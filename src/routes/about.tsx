import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Globe, HandHeart, ShieldCheck } from "lucide-react";

import { PublicLayout, Section } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead("About Us", "Why the Jalgaon CSR Donor & Receiver Portal exists, who it serves and what is in scope for this college project."),
  component: About,
});

const ROLES = [
  { icon: Globe, title: "Public visitor", text: "Views approved opportunities and impact stories. Never sees private documents." },
  { icon: HandHeart, title: "Donor", text: "Publishes opportunities, reviews applications, records decisions and monitors approved projects." },
  { icon: Building2, title: "Receiver", text: "NGOs, schools and community organizations. Registers, completes a guided checklist, applies and reports progress." },
  { icon: ShieldCheck, title: "Admin", text: "Verifies documents with reasons, moderates content, answers help requests and keeps the audit trail." },
];

function About() {
  return (
    <PublicLayout>
      <Section>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">About the CSR Portal</h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A web portal connecting corporate CSR donors with eligible NGOs, schools and community organizations in
            Jalgaon district, Maharashtra. It closes the paperwork and visibility gap through guided documentation,
            opportunity matching and project tracking.
          </p>
        </div>
      </Section>
      <Section tinted title="The problem" subtitle="Donors struggle to find suitable, eligible partners. Receivers face unclear documentation and limited visibility.">
        <div className="grid gap-5 md:grid-cols-4">
          {["Simplify discovery", "Guide document correction", "Make decisions traceable", "Track outcomes"].map((o, i) => (
            <div key={o} className="card-surface p-6">
              <span className="text-sm font-semibold text-primary">Objective {i + 1}</span>
              <p className="mt-2 text-[17px] font-semibold">{o}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Who uses the portal" subtitle="Beneficiaries are the community members served by projects. They do not have individual accounts.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <div key={r.title} className="card-surface p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary"><r.icon className="size-5" /></span>
              <h3 className="mt-4 text-lg font-semibold">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tinted title="Scope of this prototype">
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
          <div className="card-surface p-6">
            <h3 className="text-lg font-semibold">Included</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Jalgaon district, English, Marathi and Hindi</li>
              <li>Role-based demo accounts and dashboards</li>
              <li>Document assistance, opportunities, applications and matching</li>
              <li>Project milestones, expense records and reports</li>
            </ul>
          </div>
          <div className="card-surface p-6">
            <h3 className="text-lg font-semibold">Not included</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Direct payments or bank integrations</li>
              <li>Government filing or legal certification</li>
              <li>Nationwide rollout</li>
              <li>Individual beneficiary accounts</li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-muted-foreground">
          This is a college project built by a team of 12 students. It is not an official company or government
          project. KBX, Bambhori, is an illustrative donor only, and no funding commitment or partnership is implied.
          Portal verification is not a government certification.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild><Link to="/opportunities">Explore opportunities</Link></Button>
          <Button asChild variant="outline"><Link to="/how-it-works">How it works</Link></Button>
        </div>
      </Section>
    </PublicLayout>
  );
}

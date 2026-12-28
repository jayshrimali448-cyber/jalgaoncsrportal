import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Droplets,
  GraduationCap,
  HeartPulse,
  Laptop,
  Leaf,
  Sprout,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { PublicLayout, Section } from "@/components/layout/PublicLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { FAQS, STEPS } from "@/data/content";
import { inrShort } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { heroImage, storyImage } from "@/lib/images";
import { isAccepting, isPublicOpp } from "@/services/selectors";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Connecting CSR Donors with Communities",
      "A college project portal that connects corporate CSR donors with eligible NGOs, schools and community organizations across Jalgaon, Maharashtra.",
    ),
  component: Index,
});

const SECTOR_ICONS: Record<string, LucideIcon> = {
  Education: GraduationCap,
  Healthcare: HeartPulse,
  "Rural Development": Sprout,
  Environment: Leaf,
  "Skill Development": Wrench,
  "Women Empowerment": Users,
  Sanitation: Droplets,
  "Digital Literacy": Laptop,
};

function Index() {
  const { db, t } = useStore();
  const open = db.opportunities.filter((o) => isPublicOpp(o) && isAccepting(o));
  const stories = db.stories.filter((s) => s.status === "Approved" && !s.sensitive).slice(0, 3);
  const beneficiaries = db.projects.reduce((s, p) => s + p.beneficiaries, 0);
  const committed = db.projects.reduce((s, p) => s + p.committed, 0);
  const stats = [
    { value: db.orgs.filter((o) => o.kind === "donor").length, label: "CSR donors" },
    { value: db.orgs.filter((o) => o.kind === "receiver").length, label: "Receiver organizations" },
    { value: db.projects.length, label: "Projects tracked" },
    { value: beneficiaries.toLocaleString("en-IN"), label: "Expected beneficiaries" },
    { value: inrShort(committed), label: "Funds committed (recorded)" },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 text-center sm:px-6 sm:pt-20">
        <p className="mx-auto inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          Jalgaon, Maharashtra · College project prototype
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-[1.08] sm:text-5xl">
          {t("Connecting CSR Donors with Communities")}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {t(
            "A digital platform connecting corporate donors with eligible NGOs, schools and community organizations across Jalgaon.",
          )}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/opportunities">{t("Explore Opportunities")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/register" search={{ role: "donor" }}>{t("Join as Donor")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/register" search={{ role: "receiver" }}>{t("Join as Receiver")}</Link>
          </Button>
        </div>
        <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-[28px] border border-border shadow-lift">
          <img
            src={heroImage}
            alt="Students using new desktop computers in a rural school computer classroom"
            width={1672}
            height={940}
            fetchPriority="high"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Illustrative image. No real beneficiaries are shown.</p>
      </section>

      <section className="border-y border-border bg-secondary" aria-label="Project statistics">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <dd className="text-3xl font-semibold tabular-nums">{s.value}</dd>
              <dt className="mt-1 text-[13px] text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="pb-4 text-center text-xs text-muted-foreground">Demo figures from fictional data.</p>
      </section>

      <Section title="About Portal" subtitle="Donors struggle to find eligible local partners. Receivers face unclear paperwork and low visibility. The portal brings both sides together with guided documents, clear matching and traceable decisions.">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: BookOpen, title: "Guided documentation", text: "A checklist that changes with the organization type, with simple instructions in three languages." },
            { icon: Users, title: "Explainable matching", text: "Receivers see why an opportunity fits: sector, location, support type and eligibility." },
            { icon: Sprout, title: "Project tracking", text: "Milestones, expense records and a final impact report keep every project visible." },
          ].map((c) => (
            <div key={c.title} className="card-surface p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                <c.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="link"><Link to="/about">Read more about the portal <ArrowRight /></Link></Button>
        </div>
      </Section>

      <Section tinted title="How It Works" subtitle="Six clear steps from opportunity to impact.">
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card-surface p-6">
              <span className="text-sm font-semibold text-primary">Step {i + 1}</span>
              <h3 className="mt-2 text-[17px] font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <Button asChild variant="outline"><Link to="/how-it-works">See the full workflow</Link></Button>
        </div>
      </Section>

      <Section title="Available CSR opportunities" subtitle="Open opportunities from the demo donors.">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {open.slice(0, 3).map((o) => (
            <OpportunityCard key={o.id} opp={o} mode="public" />
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild><Link to="/opportunities">{t("View all")} <ArrowRight /></Link></Button>
        </div>
      </Section>

      <Section tinted title="Featured sectors" subtitle="Choose a sector to see matching opportunities.">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(SECTOR_ICONS).map(([sector, Icon]) => (
            <Link
              key={sector}
              to="/opportunities"
              search={{ sector }}
              className="card-surface group flex flex-col items-center gap-3 p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <Icon className="size-6" />
              </span>
              <span className="text-sm font-semibold">{t(sector)}</span>
              <span className="text-xs text-muted-foreground">
                {db.opportunities.filter((o) => isPublicOpp(o) && o.sector === sector).length} opportunities
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Impact Stories" subtitle="Approved, non-sensitive stories from demo projects.">
        <div className="grid gap-5 md:grid-cols-3">
          {stories.map((s) => (
            <Link
              key={s.id}
              to="/impact-stories/$storyId"
              params={{ storyId: s.id }}
              className="card-surface group overflow-hidden transition-shadow duration-200 hover:shadow-lift"
            >
              <img src={storyImage(s.image)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <p className="text-xs font-medium text-primary">{t(s.sector)} · {s.location}</p>
                <h3 className="mt-1.5 text-[17px] font-semibold leading-snug group-hover:text-primary">{s.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{s.impact}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button asChild variant="outline"><Link to="/impact-stories">{t("View all")}</Link></Button>
        </div>
      </Section>

      <Section tinted title="Frequently asked questions">
        <Accordion type="single" collapsible className="card-surface mx-auto max-w-3xl px-5">
          {FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left text-[15px]">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </PublicLayout>
  );
}

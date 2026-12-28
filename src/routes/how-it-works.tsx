import { createFileRoute, Link } from "@tanstack/react-router";

import { PublicLayout, Section } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { STEPS } from "@/data/content";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead("How It Works", "The full workflow of the Jalgaon CSR portal, from a donor's opportunity to the receiver's final impact report."),
  component: HowItWorks,
});

const SCENARIO = [
  "KBX (illustrative donor) publishes a computer-lab CSR opportunity.",
  "A rural school registers and asks for 20 desktop computers for 250 students.",
  "The school's recognition certificate scan is unclear. The admin requests a correction with a reason.",
  "The school uploads a clearer certificate and the admin verifies it.",
  "The school submits an eligible application.",
  "The donor reviews and approves it with a reason. One project is created.",
  "The school records computer delivery, updates milestones and submits a final impact report.",
];

function HowItWorks() {
  return (
    <PublicLayout>
      <Section>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">How It Works</h1>
          <p className="mt-5 text-base text-muted-foreground sm:text-lg">
            Every step is recorded with who did it, when and why, so decisions stay traceable.
          </p>
        </div>
        <ol className="mx-auto mt-12 max-w-3xl space-y-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-5 pb-8 last:pb-0">
              {i < STEPS.length - 1 && <span className="absolute left-5 top-10 h-full w-px bg-border" aria-hidden />}
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <div className="card-surface flex-1 p-5">
                <h2 className="text-[17px] font-semibold">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section tinted title="Demonstration scenario" subtitle="Follow this fictional story with the three demo logins.">
        <ol className="card-surface mx-auto max-w-3xl list-decimal space-y-3 p-6 pl-10 text-[15px] leading-relaxed">
          {SCENARIO.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild><Link to="/login">Try the demo logins</Link></Button>
          <Button asChild variant="outline"><Link to="/opportunities">Explore opportunities</Link></Button>
        </div>
      </Section>
    </PublicLayout>
  );
}

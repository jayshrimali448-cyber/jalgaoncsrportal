import { createFileRoute } from "@tanstack/react-router";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms and Conditions", "Terms for using the Jalgaon CSR portal college project prototype."),
  component: Page,
});

const SECTIONS: { title: string; text: string }[] = [
  {
    "title": "Prototype status",
    "text": "This portal is a college project prototype for demonstration and learning. It is not an official government or company service."
  },
  {
    "title": "No official affiliation",
    "text": "KBX, Bambhori, appears only as an illustrative donor. No partnership, sponsorship or funding commitment is implied by any content on this site."
  },
  {
    "title": "Verification",
    "text": "Portal verification is a demo review step. It is not a government certification and does not guarantee funding."
  },
  {
    "title": "No payments",
    "text": "The portal records funding information only. It does not transfer money. Real payments would happen outside the portal through official bank channels."
  },
  {
    "title": "Demo roles",
    "text": "Role restrictions in this phase are for demonstration only. Real authorization will be added with the backend in Phase 2."
  }
];

function Page() {
  const { t } = useStore();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-4xl font-bold">{t("Terms and Conditions")}</h1>
        <p className="mt-3 text-sm text-muted-foreground">College project prototype. Last updated 28 December 2026.</p>
        <div className="mt-8 space-y-7">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
            </section>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

import { createFileRoute } from "@tanstack/react-router";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Policy", "How the Jalgaon CSR portal prototype handles demo data and privacy."),
  component: Page,
});

const SECTIONS: { title: string; text: string }[] = [
  {
    "title": "Fictional data only",
    "text": "All organizations, people, amounts and documents shown in this prototype are fictional. Do not enter real PAN, CIN, bank details or personal documents."
  },
  {
    "title": "What is stored",
    "text": "Demo data is saved only in your own browser's local storage so that it survives a page refresh. Nothing is sent to a server. Passwords are not stored, and uploaded files are never kept: only the file name is recorded."
  },
  {
    "title": "Sensitive fields",
    "text": "Identifiers such as PAN and CIN are masked in the interface. Private documents are visible only to the receiver that owns them and to the admin reviewer in the demo."
  },
  {
    "title": "Images and beneficiaries",
    "text": "Images are illustrative. The portal does not identify vulnerable beneficiaries. A real launch would need consent for every photo."
  },
  {
    "title": "Before a real launch",
    "text": "A production version needs real authentication, encrypted storage and transport, access logs, retention and deletion rules, backups, and a legal, privacy and security review."
  }
];

function Page() {
  const { t } = useStore();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-4xl font-bold">{t("Privacy Policy")}</h1>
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

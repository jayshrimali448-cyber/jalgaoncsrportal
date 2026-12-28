import { createFileRoute, Link } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/common/misc";
import { SelectField } from "@/components/forms/fields";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";
import { storyImage } from "@/lib/images";
import { SECTORS } from "@/types";

export const Route = createFileRoute("/impact-stories/")({
  head: () => pageHead("Impact Stories", "Approved impact stories from CSR projects tracked on the Jalgaon CSR portal demo."),
  component: Stories,
});

function Stories() {
  const { db, t } = useStore();
  const [sector, setSector] = useState("");
  // Only approved, non-sensitive stories are public.
  const stories = db.stories.filter((s) => s.status === "Approved" && !s.sensitive && (!sector || s.sector === sector));
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold">{t("Impact Stories")}</h1>
            <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
              Fictional stories for demonstration. Images are illustrative and do not identify beneficiaries.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <SelectField value={sector} onChange={setSector} options={SECTORS} allLabel="All sectors" />
          </div>
        </div>
        {stories.length === 0 ? (
          <EmptyState icon={Newspaper} title="No results found" description="No approved stories for this sector yet." />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <Link
                key={s.id}
                to="/impact-stories/$storyId"
                params={{ storyId: s.id }}
                className="card-surface group overflow-hidden transition-shadow duration-200 hover:shadow-lift"
              >
                <img src={storyImage(s.image)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="space-y-2 p-5">
                  <p className="text-xs font-medium text-primary">{t(s.sector)} · {s.location}</p>
                  <h2 className="text-[17px] font-semibold leading-snug group-hover:text-primary">{s.title}</h2>
                  <p className="text-[13px] text-muted-foreground">{s.orgName}</p>
                  <p className="line-clamp-3 text-sm text-muted-foreground">{s.impact}</p>
                  <p className="pt-1 text-sm font-medium">{s.beneficiaries.toLocaleString("en-IN")} beneficiaries (reported)</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

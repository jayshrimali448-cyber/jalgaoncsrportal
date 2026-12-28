import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/misc";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { pageHead } from "@/lib/head";
import { storyImage } from "@/lib/images";

export const Route = createFileRoute("/impact-stories/$storyId")({
  head: () => pageHead("Impact story", "An approved impact story from a CSR project tracked on the Jalgaon CSR portal demo."),
  component: StoryPage,
});

function StoryPage() {
  const { storyId } = Route.useParams();
  const { db, t } = useStore();
  const s = db.stories.find((x) => x.id === storyId && x.status === "Approved" && !x.sensitive);
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-4">
          <Link to="/impact-stories"><ArrowLeft />{t("Impact Stories")}</Link>
        </Button>
        {!s ? (
          <EmptyState title="Story not found" description="Only approved, non-sensitive stories are public." />
        ) : (
          <article>
            <p className="text-sm font-medium text-primary">{t(s.sector)} · {s.location}</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight">{s.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span>{s.orgName}</span>
              <StatusBadge status={s.status} />
            </div>
            <img src={storyImage(s.image)} alt="" className="mt-6 aspect-[4/3] w-full rounded-3xl border border-border object-cover" />
            <p className="mt-2 text-xs text-muted-foreground">Illustrative image. No beneficiaries are identified.</p>
            <h2 className="mt-8 text-xl font-semibold">Project description</h2>
            <p className="mt-2 text-[15px] leading-relaxed">{s.description}</p>
            <h2 className="mt-8 text-xl font-semibold">Impact summary</h2>
            <p className="mt-2 text-[15px] leading-relaxed">{s.impact}</p>
            <div className="card-surface mt-8 flex items-center justify-between p-5">
              <span className="text-sm text-muted-foreground">Beneficiaries (reported by the receiver)</span>
              <span className="text-2xl font-semibold tabular-nums">{s.beneficiaries.toLocaleString("en-IN")}</span>
            </div>
          </article>
        )}
      </div>
    </PublicLayout>
  );
}

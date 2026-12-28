import { createFileRoute } from "@tanstack/react-router";

import { OpportunityDetail } from "@/components/dashboard/OpportunityDetail";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/opportunities/$oppId")({
  head: () => pageHead("Opportunity details", "Eligibility, required documents, budget and deadline for a CSR opportunity in Jalgaon."),
  component: OpportunityPage,
});

function OpportunityPage() {
  const { oppId } = Route.useParams();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <OpportunityDetail oppId={oppId} mode="public" />
      </div>
    </PublicLayout>
  );
}

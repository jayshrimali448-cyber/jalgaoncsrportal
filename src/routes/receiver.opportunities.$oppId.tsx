import { createFileRoute } from "@tanstack/react-router";

import { OpportunityDetail } from "@/components/dashboard/OpportunityDetail";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/receiver/opportunities/$oppId")({
  head: () => pageHead("Opportunity details", "Eligibility, required documents and match explanation for one opportunity."),
  component: ReceiverOpportunity,
});

function ReceiverOpportunity() {
  const { oppId } = Route.useParams();
  return <OpportunityDetail oppId={oppId} mode="receiver" />;
}

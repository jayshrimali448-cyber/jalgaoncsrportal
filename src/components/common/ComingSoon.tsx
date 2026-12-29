import { Link } from "@tanstack/react-router";
import { Hammer } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/common/misc";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/store";
import { dashboardPath } from "@/lib/notifLink";

/** Shown on pages that are planned but not built yet, so no link is ever dead. */
export function ComingSoon({ title }: { title: string }) {
  const { user } = useSession();
  return (
    <div>
      <PageHeader title={title} />
      <EmptyState
        icon={Hammer}
        title="Coming soon"
        description="This page is planned for Phase 1 and is still being built."
        action={
          <Button asChild variant="outline">
            <Link to={dashboardPath(user.role)}>Back to dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/dialogs";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/context/store";
import { setOpportunityStatus } from "@/services/actions";
import type { Opportunity, OppStatus } from "@/types";

const NEXT: Record<OppStatus, { to: OppStatus; label: string; confirm?: string }[]> = {
  Draft: [
    { to: "Published", label: "Publish" },
    { to: "Cancelled", label: "Cancel opportunity", confirm: "This draft will be cancelled and cannot be published later." },
  ],
  Published: [
    { to: "Open", label: "Mark as open for applications" },
    { to: "Closed", label: "Close opportunity", confirm: "Receivers will no longer be able to apply." },
    { to: "Cancelled", label: "Cancel opportunity", confirm: "The opportunity will be removed from public view." },
  ],
  Open: [
    { to: "Evaluation", label: "Move to evaluation", confirm: "New applications stop while you evaluate the ones received." },
    { to: "Closed", label: "Close opportunity", confirm: "Receivers will no longer be able to apply." },
    { to: "Cancelled", label: "Cancel opportunity", confirm: "The opportunity will be removed from public view." },
  ],
  Evaluation: [
    { to: "Open", label: "Reopen for applications" },
    { to: "Closed", label: "Close opportunity", confirm: "The opportunity will be marked closed." },
  ],
  Closed: [],
  Cancelled: [],
};

export function OppActions({ opp }: { opp: Opportunity }) {
  const { act, t } = useSession();
  const [pending, setPending] = useState<{ to: OppStatus; label: string; confirm: string } | null>(null);
  const run = (to: OppStatus) => {
    const res = act((d, u) => setOpportunityStatus(d, u, opp.id, to));
    if (res.ok) toast.success(`Opportunity is now ${to}.`);
    else toast.error(res.error);
  };
  const editable = opp.status !== "Closed" && opp.status !== "Cancelled";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${opp.title}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 rounded-xl">
          <DropdownMenuItem asChild>
            <Link to="/donor/opportunities/$oppId" params={{ oppId: opp.id }}>{t("View")}</Link>
          </DropdownMenuItem>
          {editable && (
            <DropdownMenuItem asChild>
              <Link to="/donor/opportunity-form" search={{ id: opp.id }}>{t("Edit")}</Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link to="/donor/applications" search={{ opp: opp.id }}>View received applications</Link>
          </DropdownMenuItem>
          {NEXT[opp.status].length > 0 && <DropdownMenuSeparator />}
          {NEXT[opp.status].map((n) => (
            <DropdownMenuItem
              key={n.to}
              onSelect={() => (n.confirm ? setPending({ to: n.to, label: n.label, confirm: n.confirm }) : run(n.to))}
            >
              {n.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title={`${pending?.label ?? ""}?`}
        description={pending?.confirm ?? ""}
        confirmLabel="Confirm"
        destructive={pending?.to === "Cancelled" || pending?.to === "Closed"}
        onConfirm={() => pending && run(pending.to)}
      />
    </>
  );
}

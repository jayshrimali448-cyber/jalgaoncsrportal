import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { useStore } from "@/context/store";
import { isAccepting } from "@/services/selectors";
import type { Opportunity } from "@/types";

/** "Apply Now" behaviour shared by every opportunity card and detail page. */
export function useApply() {
  const { user, db } = useStore();
  const navigate = useNavigate();
  return (opp: Opportunity) => {
    if (!isAccepting(opp)) {
      toast.error("This opportunity is closed and cannot receive new applications.");
      return;
    }
    if (!user) {
      toast.info("Log in or register as a receiver to apply.");
      void navigate({ to: "/login" });
      return;
    }
    if (user.role !== "receiver") {
      toast.error("Only receiver organizations can apply for opportunities.");
      return;
    }
    if (db.applications.some((a) => a.opportunityId === opp.id && a.receiverId === user.orgId)) {
      toast.info("You have already applied for this opportunity.");
      void navigate({ to: "/receiver/applications" });
      return;
    }
    void navigate({ to: "/receiver/apply/$oppId", params: { oppId: opp.id } });
  };
}

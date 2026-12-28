import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<string, Tone> = {
  Verified: "success",
  Approved: "success",
  Completed: "success",
  Active: "success",
  Open: "success",
  Published: "success",
  Resolved: "success",
  "Under Review": "warning",
  Uploaded: "info",
  Shortlisted: "info",
  Submitted: "info",
  Evaluation: "warning",
  "In Progress": "warning",
  "On Hold": "warning",
  Pending: "warning",
  Planned: "info",
  Reported: "warning",
  Queried: "danger",
  "Unclear / Re-upload": "danger",
  "Where applicable": "neutral",
  Optional: "neutral",
  Mandatory: "info",
  Rejected: "danger",
  Expired: "danger",
  Cancelled: "danger",
  Missing: "danger",
  Flagged: "danger",
  Inactive: "danger",
  Draft: "neutral",
  Closed: "neutral",
};

const STYLES: Record<Tone, { bg: string; dot: string }> = {
  success: { bg: "bg-success-soft", dot: "bg-success" },
  warning: { bg: "bg-warning-soft", dot: "bg-warning" },
  danger: { bg: "bg-danger-soft", dot: "bg-destructive" },
  info: { bg: "bg-info-soft", dot: "bg-primary" },
  neutral: { bg: "bg-secondary", dot: "bg-muted-foreground" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { t } = useStore();
  const s = STYLES[TONES[status] ?? "neutral"];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-foreground",
        s.bg,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden />
      {t(status)}
    </span>
  );
}

import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { useStore } from "@/context/store";

/** Clickable statistic: always opens the matching filtered list. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  link,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  link: LinkProps;
}) {
  const { t } = useStore();
  return (
    <Link
      {...link}
      className="card-surface group flex flex-col gap-3 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between">
        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="size-5" />
        </span>
        <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[13px] text-muted-foreground">{t(label)}</p>
        <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
        {hint && <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
    </Link>
  );
}

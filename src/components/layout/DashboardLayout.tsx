import { Link, Navigate, Outlet, useNavigate, useRouterState, type LinkProps } from "@tanstack/react-router";
import {
  Bell,
  BookOpenCheck,
  Building2,
  ClipboardCheck,
  ClipboardList,
  FileBarChart,
  FileCheck2,
  FilePlus2,
  FolderKanban,
  HandCoins,
  HeartHandshake,
  History,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  LogOut,
  Menu,
  Newspaper,
  PanelLeft,
  Receipt,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Telescope,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/dialogs";
import { LanguageSelector, Logo, PageSkeleton } from "@/components/common/misc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/context/store";
import { dashboardPath } from "@/lib/notifLink";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

interface NavItem {
  label: string;
  icon: LucideIcon;
  to: NonNullable<LinkProps["to"]>;
  exact?: boolean;
}

const COMMON: NavItem[] = [
  { label: "Notifications", icon: Bell, to: "/account/notifications" },
  { label: "Help & Support", icon: LifeBuoy, to: "/account/help" },
  { label: "Profile", icon: UserRound, to: "/account/profile" },
  { label: "Settings", icon: Settings, to: "/account/settings" },
];

const NAV: Record<Role, NavItem[]> = {
  donor: [
    { label: "Dashboard", icon: LayoutDashboard, to: "/donor", exact: true },
    { label: "My Opportunities", icon: HandCoins, to: "/donor/opportunities" },
    { label: "Create Opportunity", icon: FilePlus2, to: "/donor/opportunity-form" },
    { label: "Applications", icon: ClipboardList, to: "/donor/applications" },
    { label: "Receiver Discovery", icon: Telescope, to: "/donor/receivers" },
    { label: "My Projects", icon: FolderKanban, to: "/account/projects" },
    { label: "Reports", icon: FileBarChart, to: "/account/reports" },
    ...COMMON,
  ],
  receiver: [
    { label: "Dashboard", icon: LayoutDashboard, to: "/receiver", exact: true },
    { label: "Organization Profile", icon: Building2, to: "/account/profile" },
    { label: "Document Checklist", icon: FileCheck2, to: "/receiver/documents" },
    { label: "Explore Opportunities", icon: Search, to: "/receiver/opportunities" },
    { label: "Recommended Opportunities", icon: Sparkles, to: "/receiver/recommended" },
    { label: "My Applications", icon: ClipboardList, to: "/receiver/applications" },
    { label: "My Projects", icon: FolderKanban, to: "/account/projects" },
    { label: "Milestones", icon: ListChecks, to: "/receiver/milestones" },
    { label: "Expense Records", icon: Receipt, to: "/receiver/expenses" },
    { label: "Reports", icon: FileBarChart, to: "/account/reports" },
    { label: "Help Requests", icon: LifeBuoy, to: "/account/help" },
    { label: "Notifications", icon: Bell, to: "/account/notifications" },
    { label: "Settings", icon: Settings, to: "/account/settings" },
  ],
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, to: "/admin", exact: true },
    { label: "User Management", icon: Users, to: "/admin/users" },
    { label: "Donor Management", icon: HeartHandshake, to: "/admin/donors" },
    { label: "Receiver Management", icon: Building2, to: "/admin/receivers" },
    { label: "Document Verification", icon: ShieldCheck, to: "/admin/documents" },
    { label: "Opportunity Moderation", icon: ClipboardCheck, to: "/admin/opportunities" },
    { label: "Help Requests", icon: LifeBuoy, to: "/admin/help" },
    { label: "Impact Stories", icon: Newspaper, to: "/admin/stories" },
    { label: "Projects", icon: FolderKanban, to: "/account/projects" },
    { label: "Reports", icon: FileBarChart, to: "/account/reports" },
    { label: "Audit Trail", icon: History, to: "/admin/audit" },
    { label: "Notifications", icon: Bell, to: "/account/notifications" },
    { label: "Settings", icon: Settings, to: "/account/settings" },
  ],
};

const ROLE_ICON: Record<Role, LucideIcon> = { donor: HeartHandshake, receiver: BookOpenCheck, admin: ShieldCheck };

/**
 * Shared dashboard shell. `role` restricts the section to one demo role.
 * This is a demonstration guard only; real authorization arrives in Phase 2.
 */
export function DashboardLayout({ role }: { role?: Role }) {
  const { hydrated, user, org, t, unread, logout } = useStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [query, setQuery] = useState("");

  if (!hydrated) return <PageSkeleton />;
  if (!user) return <Navigate to="/login" />;

  if (role && user.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary p-6">
        <div className="card-surface max-w-md p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger-soft text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-4 text-xl font-semibold">This area is restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You are signed in as a {user.role}. This section is only for the {role} role in the demo.
          </p>
          <Button asChild className="mt-6">
            <Link to={dashboardPath(user.role)}>Go to my dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const items = NAV[user.role];
  const active = items
    .filter((i) => (i.exact ? pathname === i.to : pathname === i.to || pathname.startsWith(`${i.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const RoleIcon = ROLE_ICON[user.role];

  const runSearch = () => {
    const q = query.trim();
    if (!q) return;
    if (user.role === "donor") void navigate({ to: "/donor/opportunities", search: { q } });
    else if (user.role === "receiver") void navigate({ to: "/receiver/opportunities", search: { q } });
    else void navigate({ to: "/admin/users", search: { q } });
    setQuery("");
  };

  const navList = (compact: boolean, onNavigate?: () => void) => (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-3" aria-label="Dashboard">
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.exact ?? false }}
          title={compact ? t(item.label) : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            compact && "justify-center px-0",
          )}
          activeProps={{ className: "bg-accent !text-primary font-medium" }}
        >
          <item.icon className="size-[18px] shrink-0" />
          {!compact && <span className="min-w-0 flex-1 truncate">{t(item.label)}</span>}
          {!compact && item.label === "Notifications" && unread > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{unread}</span>
          )}
        </Link>
      ))}
      <button
        type="button"
        onClick={() => setConfirmLogout(true)}
        title={compact ? t("Logout") : undefined}
        className={cn(
          "mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] text-muted-foreground transition-colors hover:bg-danger-soft hover:text-destructive",
          compact && "justify-center px-0",
        )}
      >
        <LogOut className="size-[18px] shrink-0" />
        {!compact && t("Logout")}
      </button>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-secondary">
      <aside
        className={cn(
          "no-print sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className={cn("flex h-14 items-center border-b border-border px-4", collapsed && "justify-center px-0")}>
          <Logo compact={collapsed} />
        </div>
        {navList(collapsed)}
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
          <SheetHeader className="border-b border-border">
            <SheetTitle>Jalgaon CSR Portal</SheetTitle>
          </SheetHeader>
          {navList(false, () => setMobileOpen(false))}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass no-print sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border px-3 sm:px-5">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            aria-label="Toggle sidebar"
            aria-pressed={collapsed}
            onClick={() => setCollapsed((c) => !c)}
          >
            <PanelLeft />
          </Button>
          <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">{t(active?.label ?? "Dashboard")}</p>
          <form
            role="search"
            className="relative hidden md:block"
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search")}
              aria-label={t("Search")}
              className="h-9 w-56 rounded-full border-transparent bg-secondary pl-9"
            />
          </form>
          <LanguageSelector className="hidden sm:inline-flex" />
          <Button asChild variant="ghost" size="icon" className="relative" aria-label={`${t("Notifications")} (${unread})`}>
            <Link to="/account/notifications">
              <Bell />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground">
                  {unread}
                </span>
              )}
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="User menu"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <RoleIcon className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-xl">
              <DropdownMenuLabel className="space-y-0.5">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs font-normal text-muted-foreground">{org?.name ?? "Portal administration"}</p>
                <p className="text-xs font-normal capitalize text-muted-foreground">{t(user.role === "donor" ? "Donor" : user.role === "receiver" ? "Receiver" : "Admin")} · demo</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/account/profile"><UserRound />{t("Profile")}</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/account/settings"><Settings />{t("Settings")}</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/"><Newspaper />Public website</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setConfirmLogout(true)}><LogOut />{t("Logout")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main key={pathname} className="page-in mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        title="Log out of the demo?"
        description="Your demo data stays saved in this browser. You can log in again at any time."
        confirmLabel="Logout"
        onConfirm={() => {
          logout();
          toast.success("You have been logged out.");
          void navigate({ to: "/" });
        }}
      />
    </div>
  );
}

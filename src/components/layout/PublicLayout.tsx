import { Link, type LinkProps } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";

import { LanguageSelector, Logo } from "@/components/common/misc";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useStore } from "@/context/store";
import { dashboardPath } from "@/lib/notifLink";

const NAV: { label: string; to: LinkProps["to"] }[] = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Opportunities", to: "/opportunities" },
  { label: "Impact Stories", to: "/impact-stories" },
  { label: "How It Works", to: "/how-it-works" },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { t, user, hydrated } = useStore();
  const [open, setOpen] = useState(false);
  const signedIn = hydrated && user;

  const authButtons = (onClick?: () => void) =>
    signedIn ? (
      <Button asChild size="sm" onClick={onClick}>
        <Link to={dashboardPath(user.role)}>{t("Dashboard")}</Link>
      </Button>
    ) : (
      <>
        <Button asChild variant="ghost" size="sm" onClick={onClick}>
          <Link to="/login">{t("Login")}</Link>
        </Button>
        <Button asChild size="sm" onClick={onClick}>
          <Link to="/register">{t("Register")}</Link>
        </Button>
      </>
    );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="glass sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-full px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground font-medium" }}
              >
                {t(n.label)}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-1.5 lg:flex">
            <LanguageSelector />
            {authButtons()}
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <LanguageSelector />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader>
                  <SheetTitle>Jalgaon CSR Portal</SheetTitle>
                </SheetHeader>
                <nav className="mt-2 flex flex-col gap-1 px-4" aria-label="Mobile">
                  {NAV.map((n) => (
                    <Link
                      key={n.label}
                      to={n.to}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-3 text-[15px] text-foreground hover:bg-secondary"
                    >
                      {t(n.label)}
                    </Link>
                  ))}
                  <div className="mt-4 flex flex-col gap-2">{authButtons(() => setOpen(false))}</div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="page-in flex-1">{children}</main>

      <footer className="border-t border-border bg-secondary">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {t("College project prototype. All data is fictional.")} KBX, Bambhori, is shown only as an
              illustrative donor. It is not an official partner or sponsor.
            </p>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">{t("About Portal")}</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
              <li><Link to="/about" className="hover:text-foreground">{t("About Us")}</Link></li>
              <li><Link to="/how-it-works" className="hover:text-foreground">{t("How It Works")}</Link></li>
              <li><Link to="/impact-stories" className="hover:text-foreground">{t("Impact Stories")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">{t("Quick Links")}</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
              <li><Link to="/opportunities" className="hover:text-foreground">{t("Opportunities")}</Link></li>
              <li><Link to="/register" search={{ role: "donor" }} className="hover:text-foreground">{t("Join as Donor")}</Link></li>
              <li><Link to="/register" search={{ role: "receiver" }} className="hover:text-foreground">{t("Join as Receiver")}</Link></li>
              <li><Link to="/login" className="hover:text-foreground">{t("Login")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">{t("Contact")}</h3>
            <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
              <li>Jalgaon, Maharashtra, India</li>
              <li>
                <a href="mailto:team@jalgaon-csr-demo.example" className="hover:text-foreground">
                  team@jalgaon-csr-demo.example
                </a>
              </li>
              <li>Project team of 12 students</li>
            </ul>
            <div className="mt-3"><LanguageSelector className="-ml-3" /></div>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© 2026 Jalgaon CSR Donor &amp; Receiver Portal. College project prototype, not a government or company service.</p>
            <div className="flex gap-4">
              <Link to="/privacy" className="hover:text-foreground">{t("Privacy Policy")}</Link>
              <Link to="/terms" className="hover:text-foreground">{t("Terms and Conditions")}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Section({
  title,
  subtitle,
  children,
  tinted = false,
  id,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  tinted?: boolean;
  id?: string;
}) {
  const { t } = useStore();
  return (
    <section id={id} className={tinted ? "bg-secondary" : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        {title && (
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-[28px] font-semibold leading-tight sm:text-4xl">{t(title)}</h2>
            {subtitle && <p className="mt-3 text-[15px] text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

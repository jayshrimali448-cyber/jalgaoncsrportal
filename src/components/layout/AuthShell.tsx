import type { ReactNode } from "react";

import { LanguageSelector, Logo } from "@/components/common/misc";

export function AuthShell({ title, subtitle, children, wide = false }: { title: string; subtitle: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <header className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <LanguageSelector />
      </header>
      <main className="page-in flex flex-1 items-start justify-center px-4 py-8 sm:py-12">
        <div className={wide ? "w-full max-w-2xl" : "w-full max-w-md"}>
          <div className="mb-6 text-center">
            <h1 className="text-[32px] font-semibold leading-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            College project prototype with simulated login. Do not enter real passwords, PAN, CIN or personal documents.
          </p>
        </div>
      </main>
    </div>
  );
}

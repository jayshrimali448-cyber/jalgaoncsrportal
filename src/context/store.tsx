import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { DB_VERSION, createSeed } from "@/data/mockData";
import { getOrg, notificationsFor } from "@/services/selectors";
import { translate } from "@/translations";
import type { DB, Lang, Org, Role, User } from "@/types";

// Demo persistence. Phase 2 replaces this file with real API calls; pages keep the same hooks.
const DB_KEY = "csr-demo-db";
const SESSION_KEY = "csr-demo-session";
const LANG_KEY = "csr-demo-lang";

interface Store {
  db: DB;
  hydrated: boolean;
  user: User | null;
  org: Org | undefined;
  /** Notification inbox id: the organization id, or "admin". */
  inbox: string;
  unread: number;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (text: string) => string;
  /** Run a demo action as the signed-in user. */
  act: <T>(fn: (d: DB, actor: User) => T) => T;
  /** Run a demo action without a signed-in user (registration). */
  actAnon: <T>(fn: (d: DB) => T) => T;
  login: (email: string, remember: boolean) => User | null;
  loginAs: (role: Role) => User | null;
  startSession: (user: User) => void;
  logout: () => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => createSeed());
  const dbRef = useRef(db);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DB;
        if (parsed.version === DB_VERSION) {
          dbRef.current = parsed;
          setDb(parsed);
        }
      }
      setUserId(localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY));
      const l = localStorage.getItem(LANG_KEY);
      if (l === "mr" || l === "hi" || l === "en") setLangState(l);
    } catch {
      // storage unavailable: keep the in-memory demo data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const commit = useCallback((next: DB) => {
    dbRef.current = next;
    setDb(next);
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const user = useMemo(() => db.users.find((u) => u.id === userId) ?? null, [db, userId]);
  const userRef = useRef(user);
  userRef.current = user;

  const value = useMemo<Store>(() => {
    const startSession = (u: User, remember = true) => {
      setUserId(u.id);
      try {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, u.id);
      } catch {
        // ignore
      }
    };
    const inbox = user ? (user.role === "admin" ? "admin" : user.orgId) : "";
    return {
      db,
      hydrated,
      user,
      org: user ? getOrg(db, user.orgId) : undefined,
      inbox,
      unread: inbox ? notificationsFor(db, inbox).filter((n) => !n.read).length : 0,
      lang,
      setLang: (l) => {
        setLangState(l);
        try {
          localStorage.setItem(LANG_KEY, l);
        } catch {
          // ignore
        }
      },
      t: (text) => translate(lang, text),
      act: (fn) => {
        const actor = userRef.current;
        if (!actor) throw new Error("No demo session");
        const draft = structuredClone(dbRef.current);
        const result = fn(draft, actor);
        commit(draft);
        return result;
      },
      actAnon: (fn) => {
        const draft = structuredClone(dbRef.current);
        const result = fn(draft);
        commit(draft);
        return result;
      },
      login: (email, remember) => {
        const u = dbRef.current.users.find(
          (x) => x.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (!u || u.status === "Inactive" || u.status === "Rejected") return null;
        startSession(u, remember);
        return u;
      },
      loginAs: (role) => {
        const email = role === "donor" ? "donor@demo.in" : role === "receiver" ? "receiver@demo.in" : "admin@demo.in";
        const u = dbRef.current.users.find((x) => x.email === email) ?? null;
        if (u) startSession(u);
        return u;
      },
      startSession: (u) => startSession(u),
      logout: () => {
        setUserId(null);
        try {
          localStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore
        }
      },
      resetDemo: () => commit(createSeed()),
    };
  }, [db, hydrated, user, lang, commit]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

/** Signed-in user and organization for dashboard pages (the layout guarantees a session). */
export function useSession() {
  const s = useStore();
  if (!s.user) throw new Error("No demo session");
  return { ...s, user: s.user };
}

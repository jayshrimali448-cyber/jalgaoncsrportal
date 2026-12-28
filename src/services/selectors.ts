import { DOC_TYPES, docTypeName, type DocTypeDef } from "@/data/docTypes";
import type {
  Application,
  DB,
  DocRecord,
  DocStatus,
  Opportunity,
  Org,
  Project,
  Requirement,
} from "@/types";

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function effectiveStatus(doc: DocRecord | undefined): DocStatus {
  if (!doc) return "Missing";
  if (doc.status === "Verified" && doc.expiry && doc.expiry < todayISO()) return "Expired";
  return doc.status;
}

export const getOrg = (db: DB, id: string) => db.orgs.find((o) => o.id === id);
export const getOpp = (db: DB, id: string) => db.opportunities.find((o) => o.id === id);
export const getDoc = (db: DB, orgId: string, type: string) =>
  db.documents.find((d) => d.orgId === orgId && d.type === type);

/** Opportunities ask for a "registration" proof; for schools that is the recognition certificate. */
export function requiredDocsFor(opp: Opportunity, org: Org): string[] {
  return opp.requiredDocs.map((k) =>
    k === "registration" && org.orgType === "School" ? "recognition" : k,
  );
}

export interface ChecklistItem {
  def: DocTypeDef;
  requirement: Requirement;
  doc: DocRecord | undefined;
  status: DocStatus;
  requiredBy: string[];
}

/** Dynamic checklist: depends on the organization type and on the opportunities applied for. */
export function checklistFor(db: DB, org: Org): ChecklistItem[] {
  const type = org.orgType ?? "NGO";
  const apps = db.applications.filter((a) => a.receiverId === org.id && a.status !== "Rejected");
  const items: ChecklistItem[] = [];
  for (const def of DOC_TYPES) {
    const base = def.appliesTo[type];
    const requiredBy: string[] = [];
    for (const a of apps) {
      const opp = getOpp(db, a.opportunityId);
      if (opp && requiredDocsFor(opp, org).includes(def.key)) requiredBy.push(opp.title);
    }
    if (!base && requiredBy.length === 0) continue;
    const doc = getDoc(db, org.id, def.key);
    items.push({
      def,
      requirement: requiredBy.length > 0 ? "Mandatory" : (base ?? "Optional"),
      doc,
      status: effectiveStatus(doc),
      requiredBy,
    });
  }
  return items;
}

export function documentCompletion(db: DB, org: Org) {
  const list = checklistFor(db, org);
  const mandatory = list.filter((i) => i.requirement === "Mandatory");
  const verified = list.filter((i) => i.status === "Verified").length;
  const pending = list.filter(
    (i) => i.requirement === "Mandatory" && i.status !== "Verified",
  ).length;
  const done = mandatory.filter((i) => i.status === "Verified").length;
  const percent = mandatory.length ? Math.round((done / mandatory.length) * 100) : 100;
  return { total: list.length, verified, pending, percent };
}

export function profileCompletion(org: Org): number {
  const fields = [
    org.name,
    org.registrationNumber,
    org.address,
    org.taluka,
    org.village,
    org.contactPerson,
    org.email,
    org.phone,
    org.description,
    org.sectors.length ? "x" : "",
    org.supportNeeds.length || org.kind === "donor" ? "x" : "",
    org.pan,
  ];
  return Math.round((fields.filter((f) => String(f).trim()).length / fields.length) * 100);
}

export interface VerificationChecks {
  items: { key: string; name: string; status: DocStatus }[];
  complete: boolean;
}

/** Mandatory verification checks for one application. Approval is blocked until all pass. */
export function verificationChecks(db: DB, app: Application): VerificationChecks {
  const opp = getOpp(db, app.opportunityId);
  const org = getOrg(db, app.receiverId);
  if (!opp || !org) return { items: [], complete: false };
  const items = requiredDocsFor(opp, org).map((key) => ({
    key,
    name: docTypeName(key),
    status: effectiveStatus(getDoc(db, org.id, key)),
  }));
  return { items, complete: items.every((i) => i.status === "Verified") };
}

export const isAccepting = (opp: Opportunity) =>
  (opp.status === "Published" || opp.status === "Open") && opp.deadline >= todayISO();

export const isPublicOpp = (opp: Opportunity) =>
  opp.status !== "Draft" && opp.status !== "Cancelled" && opp.moderation !== "Flagged";

export interface MatchResult {
  score: number;
  reasons: { ok: boolean; text: string }[];
}

/** Transparent, rule-based matching. A match never approves anything or guarantees funding. */
export function matchOpportunity(db: DB, org: Org, opp: Opportunity): MatchResult {
  const reasons: MatchResult["reasons"] = [];
  let score = 0;
  if (org.sectors.includes(opp.sector)) {
    score += 35;
    reasons.push({ ok: true, text: `${opp.sector} sector matches.` });
  } else reasons.push({ ok: false, text: `Your sectors do not include ${opp.sector}.` });

  if (org.taluka === opp.taluka) {
    score += 25;
    reasons.push({ ok: true, text: `Location matches (${opp.taluka} taluka).` });
  } else if (org.district === opp.district) {
    score += 12;
    reasons.push({ ok: true, text: "Same district, different taluka." });
  } else reasons.push({ ok: false, text: "Location is outside the focus area." });

  if (org.supportNeeds.includes(opp.supportType)) {
    score += 20;
    reasons.push({ ok: true, text: `${opp.supportType} requirement matches.` });
  } else reasons.push({ ok: false, text: `${opp.supportType} is not in your support needs.` });

  if (org.orgType && opp.eligibleOrgTypes.includes(org.orgType)) {
    score += 10;
    reasons.push({ ok: true, text: `${org.orgType} organizations are eligible.` });
  } else reasons.push({ ok: false, text: "Your organization type is not listed as eligible." });

  const need = requiredDocsFor(opp, org);
  const notReady = need.filter((k) => effectiveStatus(getDoc(db, org.id, k)) !== "Verified");
  if (notReady.length === 0) {
    score += 10;
    reasons.push({ ok: true, text: "All required documents are verified." });
  } else {
    score += Math.round((10 * (need.length - notReady.length)) / Math.max(need.length, 1) / 2);
    reasons.push({
      ok: false,
      text:
        notReady.length === 1
          ? "One document requires attention."
          : `${notReady.length} documents require attention.`,
    });
  }
  return { score, reasons };
}

export function projectProgress(p: Project): number {
  if (!p.milestones.length) return 0;
  return Math.round(p.milestones.reduce((s, m) => s + m.progress, 0) / p.milestones.length);
}

export function projectFinancials(db: DB, p: Project) {
  const ex = db.expenses.filter((e) => e.projectId === p.id);
  const used = ex.reduce((s, e) => s + e.amount, 0);
  const verifiedUsed = ex
    .filter((e) => e.verification === "Verified")
    .reduce((s, e) => s + e.amount, 0);
  return {
    requested: p.requested,
    approved: p.approved,
    committed: p.committed,
    disbursed: p.disbursed,
    used,
    verifiedUsed,
    unused: Math.max(p.disbursed - used, 0),
  };
}

export const notificationsFor = (db: DB, target: string) =>
  db.notifications.filter((n) => n.to === target).sort((a, b) => b.at.localeCompare(a.at));

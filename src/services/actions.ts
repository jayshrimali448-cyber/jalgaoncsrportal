// Pure demo "backend": every function changes the given DB draft in place.
// In Phase 2 these become real API calls; the pages only talk to the store.
import { docTypeName } from "@/data/docTypes";
import type {
  AppStatus,
  Application,
  DB,
  DocRecord,
  Expense,
  Milestone,
  NotifLink,
  Opportunity,
  OppStatus,
  Org,
  ProjectStatus,
  Story,
  TicketStatus,
  User,
} from "@/types";
import { getDoc, getOpp, getOrg, isAccepting, todayISO, verificationChecks } from "./selectors";

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

let counter = 0;
export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;
const now = () => new Date().toISOString();
const actorLabel = (u: User) => `${u.name} (${u.role})`;

export function notify(d: DB, to: string, title: string, body: string, link: NotifLink) {
  d.notifications.push({ id: uid("n"), to, title, body, link, read: false, at: now() });
}
export function audit(d: DB, actor: User, action: string, target: string, reason: string) {
  d.audit.push({ id: uid("au"), actor: actorLabel(actor), userId: actor.id, role: actor.role, action, target, reason, at: now() });
}

export function registerOrg(d: DB, org: Omit<Org, "id" | "registeredAt">): User {
  const id = uid(org.kind === "donor" ? "d" : "r");
  d.orgs.push({ ...org, id, registeredAt: todayISO() });
  const user: User = {
    id: uid("u"),
    name: org.contactPerson,
    email: org.email,
    role: org.kind,
    orgId: id,
    status: "Pending",
    registeredAt: todayISO(),
  };
  d.users.push(user);
  audit(d, user, "User registered", org.name, "Waiting for admin approval");
  notify(d, id, "Welcome to the portal", "Your registration is saved. The admin will review your account.", {
    kind: "help",
  });
  notify(d, "admin", "New registration", `${org.name} registered as a ${org.kind}.`, {
    kind: "admin-users",
  });
  return user;
}

export type OppInput = Omit<Opportunity, "id" | "donorId" | "status" | "moderation" | "createdAt">;

export function saveOpportunity(
  d: DB,
  actor: User,
  input: OppInput,
  status: OppStatus,
  id?: string,
): Result<{ id: string }> {
  if (actor.role !== "donor") return { ok: false, error: "Only donors can manage opportunities." };
  const existing = id ? getOpp(d, id) : undefined;
  if (existing) {
    if (existing.donorId !== actor.orgId)
      return { ok: false, error: "You can only edit your own opportunities." };
    Object.assign(existing, input, { status });
    audit(d, actor, "Opportunity updated", existing.title, `Status: ${status}`);
    return { ok: true, id: existing.id };
  }
  const opp: Opportunity = {
    ...input,
    id: uid("o"),
    donorId: actor.orgId,
    status,
    moderation: "Pending",
    createdAt: todayISO(),
  };
  d.opportunities.push(opp);
  audit(d, actor, "Opportunity created", opp.title, `Status: ${status}`);
  if (status !== "Draft") announceOpportunity(d, opp);
  return { ok: true, id: opp.id };
}

function announceOpportunity(d: DB, opp: Opportunity) {
  notify(d, "admin", "Opportunity waiting for moderation", opp.title, { kind: "admin-opportunities" });
  for (const o of d.orgs)
    if (o.kind === "receiver" && o.sectors.includes(opp.sector))
      notify(d, o.id, "New CSR opportunity published", `${opp.title} is open for applications.`, {
        kind: "opportunity",
        id: opp.id,
      });
}

export function setOpportunityStatus(d: DB, actor: User, id: string, status: OppStatus): Result {
  const opp = getOpp(d, id);
  if (!opp) return { ok: false, error: "Opportunity not found." };
  if (actor.role !== "donor" || opp.donorId !== actor.orgId)
    return { ok: false, error: "You can only change your own opportunities." };
  const wasDraft = opp.status === "Draft";
  opp.status = status;
  audit(d, actor, `Opportunity ${status.toLowerCase()}`, opp.title, "");
  if (wasDraft && status !== "Draft" && status !== "Cancelled") announceOpportunity(d, opp);
  return { ok: true };
}

export function moderateOpportunity(
  d: DB,
  actor: User,
  id: string,
  decision: "Approved" | "Flagged",
  reason: string,
): Result {
  const opp = getOpp(d, id);
  if (!opp || actor.role !== "admin") return { ok: false, error: "Not allowed." };
  if (decision === "Flagged" && !reason.trim())
    return { ok: false, error: "A reason is required to hide an opportunity." };
  opp.moderation = decision;
  opp.moderationNote = reason;
  audit(d, actor, `Opportunity moderation: ${decision}`, opp.title, reason);
  notify(
    d,
    opp.donorId,
    decision === "Approved" ? "Opportunity approved by moderator" : "Opportunity hidden by moderator",
    reason || opp.title,
    { kind: "opportunity", id: opp.id },
  );
  return { ok: true };
}

export function uploadDocument(d: DB, actor: User, orgId: string, type: string, fileName: string) {
  const existing = getDoc(d, orgId, type);
  const org = getOrg(d, orgId);
  if (existing) {
    Object.assign(existing, {
      status: "Uploaded",
      fileName,
      uploadedAt: todayISO(),
      replaced: true,
    } satisfies Partial<DocRecord>);
    delete existing.expiry;
  } else {
    d.documents.push({
      id: uid("doc"),
      orgId,
      type,
      status: "Uploaded",
      fileName,
      uploadedAt: todayISO(),
    });
  }
  audit(d, actor, existing ? "Document replaced" : "Document uploaded", `${docTypeName(type)} - ${org?.name ?? ""}`, fileName);
  notify(
    d,
    "admin",
    existing ? "Replacement document waiting for review" : "Document waiting for review",
    `${docTypeName(type)} uploaded by ${org?.name ?? "a receiver"}.`,
    { kind: "admin-documents" },
  );
}

export type ReviewAction = "review" | "verify" | "correction" | "reject";

export function reviewDocument(
  d: DB,
  actor: User,
  docId: string,
  action: ReviewAction,
  reason: string,
  expiry?: string,
): Result {
  if (actor.role !== "admin") return { ok: false, error: "Only the admin can review documents." };
  const doc = d.documents.find((x) => x.id === docId);
  if (!doc) return { ok: false, error: "Document not found." };
  if ((action === "correction" || action === "reject") && !reason.trim())
    return { ok: false, error: "A reason is required." };
  const org = getOrg(d, doc.orgId);
  const target = `${docTypeName(doc.type)} - ${org?.name ?? ""}`;
  doc.reviewedBy = actor.name;
  doc.reviewedAt = todayISO();
  if (action === "review") {
    doc.status = "Under Review";
    audit(d, actor, "Review started", target, reason);
    return { ok: true };
  }
  if (action === "verify") {
    doc.status = "Verified";
    doc.feedback = reason;
    if (expiry) doc.expiry = expiry;
    else delete doc.expiry;
    audit(d, actor, "Document verified", target, reason || "Checked against the profile.");
    notify(d, doc.orgId, "Document verified", `${docTypeName(doc.type)} was verified.`, {
      kind: "receiver-documents",
    });
  } else if (action === "correction") {
    doc.status = "Unclear / Re-upload";
    doc.feedback = reason;
    audit(d, actor, "Correction requested", target, reason);
    notify(d, doc.orgId, "Document requires correction", `${docTypeName(doc.type)}: ${reason}`, {
      kind: "receiver-documents",
    });
  } else {
    doc.status = "Rejected";
    doc.feedback = reason;
    audit(d, actor, "Document rejected", target, reason);
    notify(d, doc.orgId, "Document rejected", `${docTypeName(doc.type)}: ${reason}`, {
      kind: "receiver-documents",
    });
  }
  return { ok: true };
}

export type ApplicationInput = Pick<
  Application,
  | "opportunityId"
  | "projectTitle"
  | "description"
  | "requestedAmount"
  | "beneficiaries"
  | "durationMonths"
  | "requiredSupport"
  | "expectedImpact"
>;

export function submitApplication(
  d: DB,
  actor: User,
  input: ApplicationInput,
): Result<{ id: string }> {
  if (actor.role !== "receiver") return { ok: false, error: "Only receivers can apply." };
  const opp = getOpp(d, input.opportunityId);
  if (!opp) return { ok: false, error: "Opportunity not found." };
  if (!isAccepting(opp))
    return { ok: false, error: "This opportunity is closed and cannot receive new applications." };
  if (d.applications.some((a) => a.opportunityId === opp.id && a.receiverId === actor.orgId))
    return { ok: false, error: "You have already applied for this opportunity." };
  const app: Application = {
    ...input,
    id: uid("a"),
    receiverId: actor.orgId,
    status: "Submitted",
    appliedAt: todayISO(),
  };
  d.applications.push(app);
  const org = getOrg(d, actor.orgId);
  audit(d, actor, "Application submitted", app.projectTitle, opp.title);
  notify(d, actor.orgId, "Application submitted successfully", opp.title, {
    kind: "receiver-applications",
  });
  notify(d, opp.donorId, "New application received", `${org?.name ?? "A receiver"} applied to ${opp.title}.`, {
    kind: "donor-application",
    id: app.id,
  });
  return { ok: true, id: app.id };
}

const addMonths = (iso: string, months: number) => {
  const dt = new Date(iso);
  dt.setMonth(dt.getMonth() + months);
  return dt.toISOString().slice(0, 10);
};

export function decideApplication(
  d: DB,
  actor: User,
  appId: string,
  status: AppStatus,
  reason: string,
): Result<{ projectId?: string }> {
  const app = d.applications.find((a) => a.id === appId);
  const opp = app && getOpp(d, app.opportunityId);
  if (!app || !opp) return { ok: false, error: "Application not found." };
  if (actor.role !== "donor" || opp.donorId !== actor.orgId)
    return { ok: false, error: "Only the donor who published this opportunity can decide." };
  if (app.status === "Approved" || app.status === "Rejected")
    return { ok: false, error: "A final decision has already been recorded." };
  const final = status === "Approved" || status === "Rejected";
  if (final && !reason.trim()) return { ok: false, error: "A reason is required for this decision." };
  if (status === "Approved" && !verificationChecks(d, app).complete)
    return {
      ok: false,
      error: "Mandatory verification checks are incomplete. Approval is blocked.",
    };
  app.status = status;
  if (final) {
    app.decisionReason = reason;
    app.decidedAt = todayISO();
    app.decidedBy = actorLabel(actor);
  }
  audit(d, actor, `Application ${status.toLowerCase()}`, app.projectTitle, reason);
  notify(d, app.receiverId, `Application ${status.toLowerCase()}`, `${app.projectTitle}${reason ? `: ${reason}` : ""}`, {
    kind: "receiver-applications",
  });
  let projectId: string | undefined;
  // An approved application creates exactly one project.
  if (status === "Approved" && !d.projects.some((p) => p.applicationId === app.id)) {
    const start = todayISO();
    const months = Math.max(app.durationMonths, 1);
    const end = addMonths(start, months);
    const step = (f: number) => addMonths(start, Math.max(Math.round(months * f), 1));
    const m = (title: string, description: string, targetDate: string): Milestone => ({
      id: uid("m"),
      title,
      description,
      targetDate,
      status: "Pending",
      progress: 0,
      evidence: "",
      comments: [],
    });
    projectId = uid("p");
    d.projects.push({
      id: projectId,
      applicationId: app.id,
      opportunityId: opp.id,
      donorId: opp.donorId,
      receiverId: app.receiverId,
      name: app.projectTitle,
      sector: opp.sector,
      location: opp.location,
      taluka: opp.taluka,
      startDate: start,
      endDate: end,
      status: "Planned",
      requested: app.requestedAmount,
      approved: app.requestedAmount,
      committed: app.requestedAmount,
      disbursed: 0,
      beneficiaries: app.beneficiaries,
      createdAt: start,
      milestones: [
        m("Agreement and planning", "Sign the agreement and confirm the work plan.", step(0.15)),
        m("Procurement and delivery", `Deliver: ${app.requiredSupport}`, step(0.5)),
        m("Implementation and use", "Put the support to use for the beneficiaries.", step(0.8)),
        m("Final impact report", "Submit the final impact report.", end),
      ],
    });
    notify(d, app.receiverId, "Project created", `${app.projectTitle} is now a project.`, {
      kind: "project",
      id: projectId,
    });
  }
  return projectId ? { ok: true, projectId } : { ok: true };
}

export function updateMilestone(
  d: DB,
  actor: User,
  projectId: string,
  milestoneId: string,
  patch: { progress?: number; evidence?: string; comment?: string },
): Result {
  const p = d.projects.find((x) => x.id === projectId);
  const m = p?.milestones.find((x) => x.id === milestoneId);
  if (!p || !m) return { ok: false, error: "Milestone not found." };
  if (patch.progress !== undefined) {
    if (actor.orgId !== p.receiverId)
      return { ok: false, error: "Only the receiver can update progress." };
    m.progress = Math.min(Math.max(Math.round(patch.progress), 0), 100);
    m.status = m.progress >= 100 ? "Completed" : m.progress > 0 ? "In Progress" : "Pending";
    if (p.status === "Planned" && m.progress > 0) p.status = "Active";
  }
  if (patch.evidence) m.evidence = patch.evidence;
  if (patch.comment?.trim())
    m.comments.push({ by: actorLabel(actor), text: patch.comment.trim(), at: todayISO() });
  const other = actor.orgId === p.receiverId ? p.donorId : p.receiverId;
  notify(d, other, "Milestone updated", `${m.title} - ${m.progress}% (${p.name})`, {
    kind: "project",
    id: p.id,
  });
  audit(d, actor, "Milestone updated", `${p.name}: ${m.title}`, `${m.progress}%`);
  return { ok: true };
}

export function addExpense(
  d: DB,
  actor: User,
  input: Omit<Expense, "id" | "verification">,
): Result {
  const p = d.projects.find((x) => x.id === input.projectId);
  if (!p || p.receiverId !== actor.orgId)
    return { ok: false, error: "You can only record expenses for your own projects." };
  d.expenses.push({ ...input, id: uid("e"), verification: "Reported" });
  notify(d, p.donorId, "Expense recorded", `${input.title} - ${p.name}`, { kind: "project", id: p.id });
  audit(d, actor, "Expense recorded", `${p.name}: ${input.title}`, `Rs ${input.amount}`);
  return { ok: true };
}

export function verifyExpense(
  d: DB,
  actor: User,
  expenseId: string,
  verification: Expense["verification"],
): Result {
  const e = d.expenses.find((x) => x.id === expenseId);
  const p = e && d.projects.find((x) => x.id === e.projectId);
  if (!e || !p) return { ok: false, error: "Expense not found." };
  if (actor.role === "receiver" || (actor.role === "donor" && p.donorId !== actor.orgId))
    return { ok: false, error: "Not allowed." };
  e.verification = verification;
  audit(d, actor, `Expense ${verification.toLowerCase()}`, `${p.name}: ${e.title}`, "");
  notify(d, p.receiverId, `Expense ${verification.toLowerCase()}`, `${e.title} - ${p.name}`, {
    kind: "project",
    id: p.id,
  });
  return { ok: true };
}

/** Records a disbursement made outside the portal. No money moves through the portal. */
export function recordDisbursement(d: DB, actor: User, projectId: string, amount: number): Result {
  const p = d.projects.find((x) => x.id === projectId);
  if (!p || actor.role !== "donor" || p.donorId !== actor.orgId)
    return { ok: false, error: "Only the project donor can record a disbursement." };
  if (!(amount > 0)) return { ok: false, error: "Enter an amount greater than zero." };
  if (p.disbursed + amount > p.committed)
    return { ok: false, error: "Disbursed amount cannot be more than the committed amount." };
  p.disbursed += amount;
  if (p.status === "Planned") p.status = "Active";
  audit(d, actor, "Disbursement recorded", p.name, `Rs ${amount} (paid outside the portal)`);
  notify(d, p.receiverId, "Disbursement recorded", `Rs ${amount.toLocaleString("en-IN")} recorded for ${p.name}.`, {
    kind: "project",
    id: p.id,
  });
  return { ok: true };
}

export function setProjectStatus(d: DB, actor: User, projectId: string, status: ProjectStatus): Result {
  const p = d.projects.find((x) => x.id === projectId);
  if (!p || actor.role !== "donor" || p.donorId !== actor.orgId)
    return { ok: false, error: "Only the project donor can change the status." };
  p.status = status;
  audit(d, actor, `Project ${status.toLowerCase()}`, p.name, "");
  notify(d, p.receiverId, "Project status changed", `${p.name}: ${status}`, { kind: "project", id: p.id });
  return { ok: true };
}

export function submitFinalReport(
  d: DB,
  actor: User,
  projectId: string,
  summary: string,
  beneficiariesReached: number,
): Result {
  const p = d.projects.find((x) => x.id === projectId);
  if (!p || p.receiverId !== actor.orgId)
    return { ok: false, error: "Only the receiver can submit the final report." };
  p.finalReport = { summary, beneficiariesReached, submittedAt: todayISO(), acknowledged: false };
  const org = getOrg(d, p.receiverId);
  d.stories.push({
    id: uid("s"),
    title: p.name,
    image: p.sector === "Education" || p.sector === "Digital Literacy" ? "lab" : p.sector === "Sanitation" ? "water" : p.sector === "Environment" ? "trees" : "skills",
    orgName: org?.name ?? "",
    sector: p.sector,
    location: p.location,
    description: `Project supported through the portal. ${summary}`,
    impact: summary,
    beneficiaries: beneficiariesReached,
    status: "Pending",
    sensitive: false,
    createdAt: todayISO(),
  });
  audit(d, actor, "Final report submitted", p.name, "");
  notify(d, p.donorId, "Final report submitted", p.name, { kind: "project", id: p.id });
  notify(d, "admin", "Impact story waiting for moderation", p.name, { kind: "admin-stories" });
  return { ok: true };
}

export function acknowledgeReport(d: DB, actor: User, projectId: string): Result {
  const p = d.projects.find((x) => x.id === projectId);
  if (!p?.finalReport || actor.role !== "donor" || p.donorId !== actor.orgId)
    return { ok: false, error: "Not allowed." };
  p.finalReport.acknowledged = true;
  p.status = "Completed";
  audit(d, actor, "Final report acknowledged", p.name, "Project marked completed");
  notify(d, p.receiverId, "Final report acknowledged", p.name, { kind: "project", id: p.id });
  return { ok: true };
}

export function createTicket(
  d: DB,
  actor: User,
  input: { subject: string; category: string; description: string; related: string; priority: "Low" | "Medium" | "High" },
) {
  d.tickets.push({
    ...input,
    id: uid("t"),
    orgId: actor.orgId,
    status: "Open",
    responses: [],
    createdAt: todayISO(),
  });
  notify(d, "admin", "New help request", input.subject, { kind: "admin-help" });
}

export function respondTicket(
  d: DB,
  actor: User,
  ticketId: string,
  status: TicketStatus,
  message: string,
): Result {
  const t = d.tickets.find((x) => x.id === ticketId);
  if (!t || actor.role !== "admin") return { ok: false, error: "Not allowed." };
  t.status = status;
  if (message.trim()) t.responses.push({ by: actor.name, text: message.trim(), at: todayISO() });
  audit(d, actor, `Help request: ${status}`, t.subject, message);
  notify(
    d,
    t.orgId,
    status === "Resolved" ? "Help request resolved" : "Help request updated",
    t.subject,
    { kind: "help" },
  );
  return { ok: true };
}

export function addStory(d: DB, actor: User, input: Omit<Story, "id" | "status" | "createdAt">) {
  d.stories.push({ ...input, id: uid("s"), status: "Pending", createdAt: todayISO() });
  audit(d, actor, "Impact story drafted", input.title, "");
}

export function moderateStory(
  d: DB,
  actor: User,
  storyId: string,
  status: Story["status"],
  reason: string,
): Result {
  const s = d.stories.find((x) => x.id === storyId);
  if (!s || actor.role !== "admin") return { ok: false, error: "Not allowed." };
  if (status === "Approved" && s.sensitive)
    return { ok: false, error: "Stories marked sensitive cannot be published." };
  s.status = status;
  audit(d, actor, `Impact story ${status.toLowerCase()}`, s.title, reason);
  return { ok: true };
}

export function setUserStatus(
  d: DB,
  actor: User,
  userId: string,
  status: User["status"],
  reason: string,
): Result {
  const u = d.users.find((x) => x.id === userId);
  if (!u || actor.role !== "admin") return { ok: false, error: "Not allowed." };
  if (u.role === "admin") return { ok: false, error: "The demo admin account stays active." };
  if (status === "Rejected" && !reason.trim())
    return { ok: false, error: "A reason is required to reject an account." };
  const was = u.status;
  u.status = status;
  const action =
    status === "Rejected"
      ? "Account rejected"
      : status === "Inactive"
        ? "Account deactivated"
        : was === "Pending"
          ? "Account approved"
          : "Account activated";
  audit(d, actor, action, u.email, reason);
  notify(d, u.orgId, action, reason || "Your account status changed.", { kind: "help" });
  return { ok: true };
}

export function updateOrg(d: DB, actor: User, orgId: string, patch: Partial<Org>): Result {
  const o = getOrg(d, orgId);
  if (!o || (actor.role !== "admin" && actor.orgId !== orgId))
    return { ok: false, error: "You can only edit your own organization." };
  Object.assign(o, patch);
  const u = d.users.find((x) => x.orgId === orgId);
  if (u && patch.contactPerson) u.name = patch.contactPerson;
  audit(d, actor, "Profile updated", o.name, "");
  return { ok: true };
}

import { describe, expect, it } from "vitest";

import { createSeed } from "@/data/mockData";
import { decideApplication, reviewDocument, submitApplication, uploadDocument } from "@/services/actions";
import { verificationChecks } from "@/services/selectors";
import type { DB, User } from "@/types";

const user = (db: DB, email: string): User => {
  const u = db.users.find((x) => x.email === email);
  if (!u) throw new Error(`missing user ${email}`);
  return u;
};
const application = {
  opportunityId: "o1",
  projectTitle: "Computer lab",
  description: "20 desktops for 250 students",
  requestedAmount: 800000,
  beneficiaries: 250,
  durationMonths: 6,
  requiredSupport: "20 desktop computers",
  expectedImpact: "Weekly computer classes",
};

describe("portal business rules", () => {
  it("lets an incomplete receiver apply but blocks approval until mandatory checks pass", () => {
    const db = createSeed();
    const applied = submitApplication(db, user(db, "receiver@demo.in"), application);
    expect(applied.ok).toBe(true);
    if (!applied.ok) return;
    const blocked = decideApplication(db, user(db, "donor@demo.in"), applied.id, "Approved", "Good plan");
    expect(blocked.ok).toBe(false);
    expect(db.projects).toHaveLength(3);
  });

  it("approves after correction and verification, creating exactly one project", () => {
    const db = createSeed();
    const school = user(db, "receiver@demo.in");
    const admin = user(db, "admin@demo.in");
    const donor = user(db, "donor@demo.in");
    const cert = db.documents.find((d) => d.orgId === "r1" && d.type === "recognition");
    expect(cert).toBeDefined();
    if (!cert) return;
    expect(reviewDocument(db, admin, cert.id, "correction", "").ok).toBe(false);
    expect(reviewDocument(db, admin, cert.id, "correction", "Scan is blurred").ok).toBe(true);
    expect(cert.status).toBe("Unclear / Re-upload");
    uploadDocument(db, school, "r1", "recognition", "clear-scan.pdf");
    expect(reviewDocument(db, admin, cert.id, "verify", "Clear copy", "2029-03-31").ok).toBe(true);

    const applied = submitApplication(db, school, application);
    if (!applied.ok) throw new Error(applied.error);
    const app = db.applications.find((a) => a.id === applied.id);
    expect(app && verificationChecks(db, app).complete).toBe(true);

    expect(decideApplication(db, donor, applied.id, "Approved", "").ok).toBe(false);
    expect(decideApplication(db, donor, applied.id, "Approved", "Eligible and well planned").ok).toBe(true);
    expect(decideApplication(db, donor, applied.id, "Approved", "Again").ok).toBe(false);
    expect(db.projects.filter((p) => p.applicationId === applied.id)).toHaveLength(1);
    expect(db.audit.at(-1)?.actor).toContain("donor");
  });

  it("blocks applications to closed opportunities", () => {
    const db = createSeed();
    const res = submitApplication(db, user(db, "receiver@demo.in"), { ...application, opportunityId: "o5" });
    expect(res.ok).toBe(false);
  });

  it("only lets the owning donor decide", () => {
    const db = createSeed();
    const other = user(db, "csr.d3@example.com");
    expect(decideApplication(db, other, "a1", "Rejected", "Not ours").ok).toBe(false);
    expect(decideApplication(db, user(db, "admin@demo.in"), "a1", "Rejected", "Admin").ok).toBe(false);
  });
});

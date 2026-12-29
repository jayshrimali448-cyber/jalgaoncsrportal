export type Role = "donor" | "receiver" | "admin";
export type Lang = "en" | "mr" | "hi";
export type OrgType = "NGO" | "School" | "Community Organization";

export const ORG_TYPES: OrgType[] = ["NGO", "School", "Community Organization"];
export const SECTORS = [
  "Education",
  "Healthcare",
  "Rural Development",
  "Agriculture",
  "Environment",
  "Skill Development",
  "Women Empowerment",
  "Sanitation",
  "Digital Literacy",
];
export const SUPPORT_TYPES = [
  "Financial Support",
  "Equipment",
  "Infrastructure",
  "Training",
  "Educational Resources",
  "Other",
];
export const TALUKAS = [
  "Jalgaon",
  "Bhusawal",
  "Chalisgaon",
  "Amalner",
  "Pachora",
  "Jamner",
  "Erandol",
  "Dharangaon",
  "Raver",
  "Yawal",
  "Chopda",
  "Parola",
  "Muktainagar",
  "Bodwad",
  "Bhadgaon",
];

export type DocStatus =
  | "Missing"
  | "Uploaded"
  | "Under Review"
  | "Unclear / Re-upload"
  | "Verified"
  | "Rejected"
  | "Expired";
export const DOC_STATUSES: DocStatus[] = [
  "Missing",
  "Uploaded",
  "Under Review",
  "Unclear / Re-upload",
  "Verified",
  "Rejected",
  "Expired",
];

export type OppStatus = "Draft" | "Published" | "Open" | "Evaluation" | "Closed" | "Cancelled";
export const OPP_STATUSES: OppStatus[] = [
  "Draft",
  "Published",
  "Open",
  "Evaluation",
  "Closed",
  "Cancelled",
];

export type AppStatus = "Submitted" | "Under Review" | "Shortlisted" | "Approved" | "Rejected";
export const APP_STATUSES: AppStatus[] = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Approved",
  "Rejected",
];

export type ProjectStatus = "Planned" | "Active" | "On Hold" | "Completed" | "Cancelled";
export const PROJECT_STATUSES: ProjectStatus[] = [
  "Planned",
  "Active",
  "On Hold",
  "Completed",
  "Cancelled",
];

export type MilestoneStatus = "Pending" | "In Progress" | "Completed";
export type TicketStatus = "Open" | "In Progress" | "Resolved";
export type StoryStatus = "Pending" | "Approved" | "Rejected";
export type Requirement = "Mandatory" | "Where applicable" | "Optional";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  orgId: string;
  status: "Active" | "Inactive" | "Pending" | "Rejected";
  registeredAt: string;
}

export interface Org {
  id: string;
  kind: "donor" | "receiver";
  name: string;
  legalName: string;
  orgType?: OrgType | undefined;
  registrationNumber: string;
  cin: string;
  pan: string;
  address: string;
  district: string;
  taluka: string;
  village: string;
  contactPerson: string;
  email: string;
  phone: string;
  sectors: string[];
  supportNeeds: string[];
  description: string;
  illustrative?: boolean | undefined;
  registeredAt: string;
}

export interface DocRecord {
  id: string;
  orgId: string;
  type: string;
  status: DocStatus;
  fileName: string;
  uploadedAt: string;
  feedback?: string | undefined;
  expiry?: string | undefined;
  reviewedBy?: string | undefined;
  reviewedAt?: string | undefined;
  replaced?: boolean | undefined;
}

export interface Opportunity {
  id: string;
  donorId: string;
  title: string;
  description: string;
  sector: string;
  location: string;
  district: string;
  taluka: string;
  budget: number;
  supportType: string;
  deadline: string;
  eligibility: string;
  eligibleOrgTypes: OrgType[];
  requiredDocs: string[];
  outcomes: string;
  beneficiaries: number;
  status: OppStatus;
  moderation: "Pending" | "Approved" | "Flagged";
  moderationNote?: string | undefined;
  createdAt: string;
}

export interface Application {
  id: string;
  opportunityId: string;
  receiverId: string;
  projectTitle: string;
  description: string;
  requestedAmount: number;
  beneficiaries: number;
  durationMonths: number;
  requiredSupport: string;
  expectedImpact: string;
  status: AppStatus;
  appliedAt: string;
  decisionReason?: string | undefined;
  decidedAt?: string | undefined;
  decidedBy?: string | undefined;
}

export interface MilestoneComment {
  by: string;
  text: string;
  at: string;
}
export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  status: MilestoneStatus;
  progress: number;
  evidence: string;
  comments: MilestoneComment[];
}

export interface FinalReport {
  summary: string;
  beneficiariesReached: number;
  submittedAt: string;
  acknowledged: boolean;
}

export interface Project {
  id: string;
  applicationId: string;
  opportunityId: string;
  donorId: string;
  receiverId: string;
  name: string;
  sector: string;
  location: string;
  taluka: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  requested: number;
  approved: number;
  committed: number;
  disbursed: number;
  beneficiaries: number;
  milestones: Milestone[];
  finalReport?: FinalReport | undefined;
  createdAt: string;
}

export interface Expense {
  id: string;
  projectId: string;
  title: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  evidence: string;
  verification: "Reported" | "Verified" | "Queried";
}

export type NotifLink =
  | { kind: "receiver-documents" }
  | { kind: "admin-documents" }
  | { kind: "donor-application"; id: string }
  | { kind: "receiver-applications" }
  | { kind: "project"; id: string }
  | { kind: "opportunity"; id: string }
  | { kind: "help" }
  | { kind: "admin-help" }
  | { kind: "admin-stories" }
  | { kind: "admin-users" }
  | { kind: "admin-opportunities" };

export interface Notification {
  id: string;
  to: string; // org id or "admin"
  title: string;
  body: string;
  link: NotifLink;
  read: boolean;
  at: string;
}

export interface Ticket {
  id: string;
  orgId: string;
  subject: string;
  category: string;
  description: string;
  related: string;
  priority: "Low" | "Medium" | "High";
  status: TicketStatus;
  responses: { by: string; text: string; at: string }[];
  createdAt: string;
}

export interface Story {
  id: string;
  title: string;
  image: string;
  orgName: string;
  sector: string;
  location: string;
  description: string;
  impact: string;
  beneficiaries: number;
  status: StoryStatus;
  sensitive: boolean;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  actor: string;
  userId: string;
  role: Role;
  action: string;
  target: string;
  reason: string;
  at: string;
}

export interface DB {
  version: number;
  users: User[];
  orgs: Org[];
  documents: DocRecord[];
  opportunities: Opportunity[];
  applications: Application[];
  projects: Project[];
  expenses: Expense[];
  notifications: Notification[];
  tickets: Ticket[];
  stories: Story[];
  audit: AuditEvent[];
}

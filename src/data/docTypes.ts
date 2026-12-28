import type { OrgType, Requirement } from "@/types";

export interface DocTypeDef {
  key: string;
  name: string;
  description: string;
  guidance: string;
  hasExpiry: boolean;
  appliesTo: Partial<Record<OrgType, Requirement>>;
}

// Requirements vary by organization type. Not every document is mandatory for everyone.
export const DOC_TYPES: DocTypeDef[] = [
  {
    key: "registration",
    name: "Organization Registration Certificate",
    description: "Trust, society or company registration certificate.",
    guidance: "Upload a clear scan of the full certificate. All four corners must be visible.",
    hasExpiry: false,
    appliesTo: { NGO: "Mandatory", "Community Organization": "Mandatory" },
  },
  {
    key: "recognition",
    name: "School Recognition Certificate",
    description: "Recognition or affiliation letter issued to the school.",
    guidance: "Upload the latest recognition letter. The school name and date must be readable.",
    hasExpiry: true,
    appliesTo: { School: "Mandatory" },
  },
  {
    key: "pan",
    name: "PAN",
    description: "PAN of the organization (not of an individual).",
    guidance: "Upload the organization PAN card. The number is masked in the portal.",
    hasExpiry: false,
    appliesTo: { NGO: "Mandatory", School: "Mandatory", "Community Organization": "Mandatory" },
  },
  {
    key: "csr1",
    name: "CSR-1",
    description: "CSR-1 registration, where applicable for implementing agencies.",
    guidance: "Needed only if your organization implements CSR projects as an agency.",
    hasExpiry: false,
    appliesTo: { NGO: "Where applicable", "Community Organization": "Where applicable" },
  },
  {
    key: "audited",
    name: "Audited Financial Statements",
    description: "Audited accounts for the most recent financial year.",
    guidance: "Upload the audit report with balance sheet for the last financial year.",
    hasExpiry: true,
    appliesTo: { NGO: "Mandatory", "Community Organization": "Optional", School: "Optional" },
  },
  {
    key: "12a",
    name: "12A Registration",
    description: "Income-tax 12A registration, where the organization holds one.",
    guidance: "Upload only if your organization holds a 12A registration.",
    hasExpiry: true,
    appliesTo: { NGO: "Where applicable", "Community Organization": "Optional" },
  },
  {
    key: "80g",
    name: "80G Registration",
    description: "Income-tax 80G registration, where the organization holds one.",
    guidance: "Upload only if your organization holds an 80G registration.",
    hasExpiry: true,
    appliesTo: { NGO: "Where applicable", "Community Organization": "Optional" },
  },
  {
    key: "darpan",
    name: "Darpan Registration",
    description: "NGO Darpan unique ID, where applicable.",
    guidance: "Upload a screenshot or letter showing your Darpan ID.",
    hasExpiry: false,
    appliesTo: { NGO: "Where applicable" },
  },
  {
    key: "fcra",
    name: "FCRA Registration",
    description: "Needed only where foreign contribution is relevant.",
    guidance: "Skip this unless your organization receives foreign contributions.",
    hasExpiry: true,
    appliesTo: { NGO: "Optional" },
  },
];

export const docTypeName = (key: string) => DOC_TYPES.find((d) => d.key === key)?.name ?? key;

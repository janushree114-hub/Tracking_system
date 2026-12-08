export type Role = "ADMIN" | "ANALYST" | "VIEWER";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  department: string;
  phone_number: string;
  is_active_analyst: boolean;
  date_joined: string;
}

export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type IncidentStatus = "OPEN" | "IN_PROGRESS" | "PENDING_APPROVAL" | "RESOLVED" | "CLOSED";
export type VulnStatus = "OPEN" | "IN_REMEDIATION" | "MITIGATED" | "RESOLVED" | "ACCEPTED_RISK";

export interface Asset {
  id: number;
  name: string;
  asset_type: string;
  ip_address: string | null;
  owner: number | null;
  owner_name: string | null;
  criticality: Severity;
  location: string;
  description: string;
  is_active: boolean;
  vulnerability_count: number;
  incident_count: number;
  created_at: string;
  updated_at: string;
}

export interface IncidentComment {
  id: number;
  incident: number;
  author: number;
  author_name: string;
  body: string;
  created_at: string;
}

export interface Incident {
  id: number;
  title: string;
  description: string;
  category: string;
  severity: Severity;
  status: IncidentStatus;
  asset: number | null;
  asset_name: string | null;
  reported_by: number;
  reported_by_name: string;
  assigned_to: number | null;
  assigned_to_name: string | null;
  detected_at: string;
  resolved_at: string | null;
  requires_approval: boolean;
  comment_count: number;
  comments?: IncidentComment[];
  created_at: string;
  updated_at: string;
}

export interface RemediationStep {
  id: number;
  vulnerability: number;
  description: string;
  is_completed: boolean;
  order: number;
}

export interface Vulnerability {
  id: number;
  title: string;
  cve_id: string;
  description: string;
  asset: number;
  asset_name: string;
  severity: Severity;
  cvss_score: number | null;
  status: VulnStatus;
  discovered_by: number;
  discovered_by_name: string;
  assigned_to: number | null;
  assigned_to_name: string | null;
  remediation_plan: string;
  discovered_at: string;
  due_date: string | null;
  resolved_at: string | null;
  steps: RemediationStep[];
  steps_progress: number;
  created_at: string;
  updated_at: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface DashboardSummary {
  total_incidents: number;
  open_incidents: number;
  critical_incidents: number;
  total_vulnerabilities: number;
  open_vulnerabilities: number;
  critical_vulnerabilities: number;
  total_assets: number;
}

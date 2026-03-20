export type Severity = "critical" | "high" | "medium" | "low";

export type SecurityCategory =
  | "security_headers"
  | "https_tls"
  | "mixed_content"
  | "cookies_sessions"
  | "public_exposure"
  | "technical_hygiene"
  | "sensitive_discovery";

export type ScanStatus = "completed" | "processing" | "failed";

export interface ScanEvidence {
  whyItMatters: string;
  exampleSnippet?: string;
  source?: string;
  details?: string[];
  [key: string]: unknown;
}

export interface ScanFinding {
  id: string;
  scanId: string;
  category: SecurityCategory;
  severity: Severity;
  title: string;
  description: string;
  fix: string;
  evidence: ScanEvidence;
  createdAt: string;
  bookmarked?: boolean;
}

export interface ScanRecommendation {
  id: string;
  scanId: string;
  priority: number;
  title: string;
  recommendation: string;
  codeExample?: string;
  createdAt: string;
}

export interface ScanSummary {
  id: string;
  websiteUrl: string;
  score: number;
  status: ScanStatus;
  scannedAt: string;
  responseTimeMs: number | null;
  notes?: string | null;
  reportPath?: string | null;
  severityCounts: Record<Severity, number>;
  highestSeverity: Severity | null;
}

export interface ScanReport extends ScanSummary {
  findings: ScanFinding[];
  recommendations: ScanRecommendation[];
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  aiSummary: string;
  passiveNotice: string;
}

export interface DashboardStats {
  totalScans: number;
  averageScore: number;
  highestRiskIssue: string;
  lastScanDate: string | null;
}

export interface ScoreTrendPoint {
  label: string;
  score: number;
  date: string;
}

export interface DashboardData {
  profile: ViewerProfile;
  stats: DashboardStats;
  trend: ScoreTrendPoint[];
  scans: ScanSummary[];
  highlightedRecommendations: ScanRecommendation[];
  demoMode: boolean;
}

export interface ViewerProfile {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  plan: string;
  createdAt: string;
  workspaceLabel: string;
}

export interface ViewerContext {
  profile: ViewerProfile;
  demoMode: boolean;
}


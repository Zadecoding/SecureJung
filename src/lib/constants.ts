import type { SecurityCategory, Severity } from "@/types/security";

export const marketingFeatures = [
  {
    title: "Passive signal collection",
    description:
      "Securejung inspects only public responses, headers, metadata, and visible front-end signals. No probing. No exploitation.",
  },
  {
    title: "AI-style prioritization",
    description:
      "Translate technical findings into direct remediation steps your engineering and security teams can act on immediately.",
  },
  {
    title: "Executive-friendly reports",
    description:
      "Track score movement, compare scans, bookmark issues, and export polished reports for audits and stakeholder review.",
  },
];

export const processSteps = [
  {
    title: "Collect public signals",
    description:
      "We review HTTPS posture, visible headers, cookie flags, mixed content, metadata, and exposed front-end hints.",
  },
  {
    title: "Rank real-world risk",
    description:
      "Issues are sorted by severity and practical impact so the highest-leverage fixes land first.",
  },
  {
    title: "Deliver fix guidance",
    description:
      "Every finding includes simple language, impact context, and implementation-ready examples where useful.",
  },
];

export const trustHighlights = [
  "Passive-only defensive analysis",
  "No brute force, hidden access, or exploit workflows",
  "Built for security reviews, hardening, and stakeholder reporting",
  "Per-user data isolation with Supabase RLS",
];

export const testimonials = [
  {
    quote:
      "Securejung gave our team a credible security review flow we could show customers without handing them a generic scanner report.",
    author: "Mira Patel",
    title: "Security Lead, Northline Cloud",
  },
  {
    quote:
      "The prioritization is what matters. We stopped debating minor header noise and fixed the issues that actually changed our posture.",
    author: "Jon Alvarez",
    title: "Platform Engineer, RelayOps",
  },
  {
    quote:
      "It feels like a real product, not a checklist. The reports are clean enough for leadership and specific enough for engineering.",
    author: "Alicia Brooks",
    title: "CTO, Brightpath Health",
  },
];

export const faqs = [
  {
    question: "Does Securejung run intrusive security scans?",
    answer:
      "No. Securejung is limited to passive, non-destructive checks against publicly accessible responses and visible assets.",
  },
  {
    question: "Can I use it before a formal penetration test?",
    answer:
      "Yes. It works well as a lightweight hardening review before deeper manual testing or a third-party assessment.",
  },
  {
    question: "What powers the recommendations?",
    answer:
      "The app converts findings into prioritized, plain-English defensive guidance. The recommendation layer is structured so a live LLM can be added later if desired.",
  },
  {
    question: "Will my team be able to expand this later?",
    answer:
      "Yes. The codebase is organized around typed scan records, protected routes, and workspace-ready data structures so new scanners or collaboration features can be added cleanly.",
  },
];

export const scanSteps = [
  "Resolving canonical destination",
  "Inspecting public response headers",
  "Reviewing visible markup and asset references",
  "Ranking risk and assembling recommendations",
];

export const categoryLabels: Record<SecurityCategory, string> = {
  security_headers: "Security Headers",
  https_tls: "HTTPS / TLS",
  mixed_content: "Mixed Content",
  cookies_sessions: "Cookies & Sessions",
  public_exposure: "Exposure / Public Config",
  technical_hygiene: "Technical Hygiene",
  sensitive_discovery: "Sensitive Discovery",
};

export const severityLabels: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const severityVariants: Record<Severity, "destructive" | "warning" | "secondary" | "success"> = {
  critical: "destructive",
  high: "destructive",
  medium: "warning",
  low: "secondary",
};


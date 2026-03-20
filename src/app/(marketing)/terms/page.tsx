import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { absoluteUrl } from "@/lib/utils";

const effectiveDate = "March 20, 2026";

const sections = [
  {
    title: "Acceptance of Terms",
    paragraphs: [
      "These Terms of Service govern access to and use of Securejung, including the website, authentication system, passive website review tools, reports, and related content.",
      "By using the service, you agree to these terms and represent that you have the authority to act on behalf of yourself or the organization using the workspace.",
    ],
  },
  {
    title: "Permitted Use",
    paragraphs: [
      "Securejung may be used only for lawful, defensive, and authorized security review purposes. The product is intentionally limited to passive collection of public website signals.",
      "You are responsible for the targets you submit and for ensuring that your use of the service complies with applicable law, contract, and internal policy.",
    ],
    items: [
      "You may review websites and assets that you own, operate, administer, or are otherwise authorized to assess.",
      "You may use the resulting reports for internal remediation, customer communication, and defensive posture tracking.",
      "You may not use the service to harass, disrupt, exploit, or gain unauthorized access to any person, system, or network.",
    ],
  },
  {
    title: "Prohibited Conduct",
    paragraphs: [
      "You must not use Securejung in any way that exceeds the product's defensive purpose or attempts to turn passive review data into offensive activity.",
    ],
    items: [
      "No brute-force authentication attempts, exploit validation, malware delivery, or destructive testing.",
      "No submission of targets for which you lack authorization or a legitimate defensive purpose.",
      "No interference with the platform, reverse engineering of access controls, or attempts to bypass rate limits or workspace restrictions.",
    ],
  },
  {
    title: "Accounts and Security",
    paragraphs: [
      "You are responsible for maintaining the confidentiality of your credentials and for activity occurring under your account. You must promptly notify the operator of any suspected unauthorized access.",
      "We may suspend or restrict access if we reasonably believe an account is being used in violation of these terms or in a way that threatens the platform or third parties.",
    ],
  },
  {
    title: "Service Availability and Changes",
    paragraphs: [
      "Securejung may evolve over time. Features, integrations, storage limits, and availability may change without prior notice, including during beta or preview phases.",
      "We may modify, suspend, or discontinue all or part of the service when necessary for maintenance, security, compliance, or product direction.",
    ],
  },
  {
    title: "Data, Reports, and Intellectual Property",
    paragraphs: [
      "You retain responsibility for the targets and content you submit. Subject to these terms, you may use the scan outputs and reports generated for your authorized internal or customer-facing defensive workflows.",
      "The Securejung application, interface, branding, and underlying software remain protected by applicable intellectual property law and may not be copied or redistributed except as allowed by law or written permission.",
    ],
  },
  {
    title: "Disclaimers and Liability",
    paragraphs: [
      "The service is provided on an as-is and as-available basis. Passive website review can improve visibility, but it does not guarantee complete detection of security issues or compliance with any standard.",
      "To the maximum extent allowed by law, the operator disclaims implied warranties and is not liable for indirect, incidental, special, consequential, exemplary, or punitive damages arising from use of the service.",
    ],
  },
  {
    title: "Termination",
    paragraphs: [
      "You may stop using Securejung at any time. We may suspend or terminate access for breach of these terms, security risk, legal obligation, or prolonged inactivity where permitted.",
      `If these terms are updated, the revised version becomes effective on ${effectiveDate} or the later date stated in the update.`,
    ],
  },
] as const;

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the terms governing use of Securejung and its passive website security review workspace.",
  alternates: {
    canonical: absoluteUrl("/terms"),
  },
};

export default function TermsOfServicePage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      description="These terms define how Securejung may be used, the defensive boundaries of the product, and the responsibilities attached to each workspace."
      effectiveDate={effectiveDate}
      sections={sections}
    />
  );
}

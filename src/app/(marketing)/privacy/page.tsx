import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { absoluteUrl } from "@/lib/utils";

const effectiveDate = "March 20, 2026";

const sections = [
  {
    title: "Overview",
    paragraphs: [
      "This Privacy Policy explains how Securejung handles information when someone uses the website, marketing pages, authentication flows, and passive website review workspace.",
      "Securejung is designed for defensive security reviews. It inspects public website signals supplied by the user and is intentionally limited to non-intrusive collection.",
    ],
  },
  {
    title: "Information We Collect",
    paragraphs: [
      "We collect information you provide directly, such as your name, email address, login credentials managed through Supabase, and any website URLs you submit for review.",
      "We also collect technical and operational data required to run the service, such as authentication state, scan history, bookmarks, generated reports, and basic request metadata used for reliability and abuse prevention.",
    ],
    items: [
      "Account data such as name, email, avatar, and workspace profile details.",
      "Submitted targets such as public website URLs and the resulting passive scan findings.",
      "Operational metadata such as timestamps, response summaries, and product usage needed to secure and improve the service.",
    ],
  },
  {
    title: "How We Use Information",
    paragraphs: [
      "We use collected information to authenticate users, run passive website reviews, present findings, store scan history, export reports, and maintain the reliability and security of the application.",
      "We may also use service data to debug incidents, enforce rate limits, and improve product quality, but we do not use submitted targets to perform intrusive testing or offensive activity.",
    ],
  },
  {
    title: "How Scanning Data Works",
    paragraphs: [
      "When you submit a website, Securejung fetches only publicly accessible responses, visible markup, metadata, headers, redirects, and safe text endpoints such as robots.txt and security.txt.",
      "The service is not intended to access non-public systems, bypass controls, brute force credentials, or validate exploits. Users are responsible for ensuring they have permission to review the public targets they submit.",
    ],
  },
  {
    title: "Sharing and Service Providers",
    paragraphs: [
      "Securejung relies on infrastructure and service providers needed to operate the product, including hosting, authentication, database, storage, analytics, and error monitoring services when configured.",
      "We do not sell personal information. We share data only as needed to provide the service, comply with legal obligations, protect the platform, or complete a business transfer.",
    ],
  },
  {
    title: "Retention and Security",
    paragraphs: [
      "We retain account data and saved workspace content for as long as needed to provide the service, comply with obligations, resolve disputes, and enforce agreements, unless a shorter period is required by law or customer arrangement.",
      "We use reasonable administrative, technical, and organizational safeguards, but no system can guarantee absolute security. Customers should avoid submitting sensitive secrets or non-public materials through the scan workflow.",
    ],
  },
  {
    title: "Your Choices",
    paragraphs: [
      "You may request access, correction, or deletion of your account information, subject to legal, security, and operational requirements. You may also stop using the service at any time.",
      "If a deployment operator publishes a security or support contact for the service, privacy requests should be sent to that address.",
    ],
  },
  {
    title: "Changes",
    paragraphs: [
      `We may update this Privacy Policy from time to time. When we do, we will update the effective date shown on this page. Changes become effective on ${effectiveDate} or the later date stated in the revised policy.`,
    ],
  },
] as const;

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Review how Securejung collects, uses, stores, and protects account and passive scan data.",
  alternates: {
    canonical: absoluteUrl("/privacy"),
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="This policy explains what Securejung collects, how the data is used, and the boundaries around passive website review activity."
      effectiveDate={effectiveDate}
      sections={sections}
    />
  );
}

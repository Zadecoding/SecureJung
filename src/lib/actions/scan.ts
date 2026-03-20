"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { getScanReport } from "@/lib/data/scans";
import { getViewerContext } from "@/lib/data/viewer";
import { appEnv, isSupabaseConfigured } from "@/lib/env";
import { runPassiveScan } from "@/lib/passive-scan";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/types/database";
import type { ScanReport } from "@/types/security";

const scanSchema = z.object({
  websiteUrl: z
    .string()
    .min(4, "Enter a valid website URL.")
    .refine((value) => /^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}/i.test(value.trim()), {
      message: "Enter a valid website URL.",
    }),
});

async function persistScanReport(report: ScanReport, userId: string) {
  const supabase = await createSupabaseServerClient();
  const scanInsert: Database["public"]["Tables"]["scans"]["Insert"] = {
    user_id: userId,
    website_url: report.websiteUrl,
    score: report.score,
    status: report.status,
    scanned_at: report.scannedAt,
    response_time_ms: report.responseTimeMs,
    notes: report.notes ?? null,
    report_path: report.reportPath ?? null,
  };

  const { data: scanRowData, error: scanError } = await supabase
    .from("scans")
    .insert(scanInsert)
    .select("*")
    .single();

  if (scanError) {
    throw scanError;
  }

  const scanRow = scanRowData as Database["public"]["Tables"]["scans"]["Row"];

  const findingsPayload: Database["public"]["Tables"]["scan_findings"]["Insert"][] =
    report.findings.map((finding) => ({
      scan_id: scanRow.id,
      category: finding.category,
      severity: finding.severity,
      title: finding.title,
      description: finding.description,
      fix: finding.fix,
      evidence_json: finding.evidence as Json,
      created_at: finding.createdAt,
    }));

  const recommendationsPayload: Database["public"]["Tables"]["scan_recommendations"]["Insert"][] =
    report.recommendations.map((recommendation) => ({
      scan_id: scanRow.id,
      priority: recommendation.priority,
      title: recommendation.title,
      recommendation: recommendation.recommendation,
      code_example: recommendation.codeExample || null,
      created_at: recommendation.createdAt,
    }));

  if (findingsPayload.length) {
    const { error } = await supabase.from("scan_findings").insert(findingsPayload);
    if (error) throw error;
  }

  if (recommendationsPayload.length) {
    const { error } = await supabase
      .from("scan_recommendations")
      .insert(recommendationsPayload);
    if (error) throw error;
  }

  return scanRow.id;
}

async function resolveRateLimitKey(userId: string | null) {
  if (userId) {
    return `scan:user:${userId}`;
  }

  const headerStore = await headers();
  const forwardedFor = headerStore
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIp = headerStore.get("x-real-ip")?.trim();

  return `scan:ip:${realIp || forwardedFor || "unknown"}`;
}

async function enforceScanRateLimit(userId: string | null) {
  const limit = userId
    ? appEnv.scanRateLimitAuthLimit
    : appEnv.scanRateLimitDemoLimit;
  const key = await resolveRateLimitKey(userId);
  const result = consumeRateLimit(key, limit, appEnv.scanRateLimitWindowMs);

  if (result.success) {
    return;
  }

  const retryAfterMinutes = Math.max(
    1,
    Math.ceil(result.retryAfterMs / 60_000),
  );

  throw new Error(
    `Scan rate limit reached. Try again in ${retryAfterMinutes} minute${retryAfterMinutes === 1 ? "" : "s"}.`,
  );
}

export async function runScanAction(payload: { websiteUrl: string }) {
  const parsed = scanSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Enter a valid website URL.");
  }

  const viewer = await getViewerContext();
  const authenticatedUserId =
    viewer && !viewer.demoMode ? viewer.profile.userId : null;

  if (isSupabaseConfigured && !viewer) {
    throw new Error("You must sign in to run a scan.");
  }

  await enforceScanRateLimit(authenticatedUserId);

  const report = await runPassiveScan(parsed.data.websiteUrl);

  if (!viewer || viewer.demoMode || !isSupabaseConfigured) {
    return {
      persisted: false,
      demoMode: true,
      report,
    };
  }

  const scanId = await persistScanReport(report, viewer.profile.userId);
  const storedReport = await getScanReport(scanId, viewer);

  revalidatePath("/dashboard");
  revalidatePath(`/results/${scanId}`);

  return {
    persisted: true,
    demoMode: false,
    report: storedReport || { ...report, id: scanId },
  };
}

export async function toggleBookmarkAction(findingId: string, bookmarked: boolean) {
  const viewer = await getViewerContext();

  if (isSupabaseConfigured && !viewer) {
    throw new Error("You must sign in to manage bookmarks.");
  }

  if (!viewer || viewer.demoMode || !isSupabaseConfigured) {
    return { success: false, demoMode: true };
  }

  const supabase = await createSupabaseServerClient();

  if (bookmarked) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("finding_id", findingId)
      .eq("user_id", viewer.profile.userId);

    if (error) throw error;
  } else {
    const bookmarkInsert: Database["public"]["Tables"]["bookmarks"]["Insert"] = {
      user_id: viewer.profile.userId,
      finding_id: findingId,
    };
    const { error } = await supabase.from("bookmarks").insert(bookmarkInsert);

    if (error) throw error;
  }

  revalidatePath("/dashboard");
  revalidatePath("/results");

  return { success: true, bookmarked: !bookmarked, demoMode: false };
}

export async function saveReportSnapshotAction(scanId: string) {
  const viewer = await getViewerContext();

  if (isSupabaseConfigured && !viewer) {
    throw new Error("You must sign in to save report snapshots.");
  }

  if (!viewer || viewer.demoMode || !isSupabaseConfigured) {
    return {
      success: false,
      message: "Saved report vault is available when Supabase is configured.",
    };
  }

  const report = await getScanReport(scanId, viewer);
  if (!report) {
    return { success: false, message: "Scan report not found." };
  }

  const supabase = await createSupabaseServerClient();
  const reportPath = `${viewer.profile.userId}/${scanId}/scan-report.json`;
  const uploadPayload = Buffer.from(JSON.stringify(report, null, 2));

  const { error: uploadError } = await supabase.storage
    .from("scan-reports")
    .upload(reportPath, uploadPayload, {
      contentType: "application/json",
      upsert: true,
    });

  if (uploadError) {
    return {
      success: false,
      message: uploadError.message,
    };
  }

  const { error: updateError } = await supabase
    .from("scans")
    .update({ report_path: reportPath } as Database["public"]["Tables"]["scans"]["Update"])
    .eq("id", scanId)
    .eq("user_id", viewer.profile.userId);

  if (updateError) {
    return {
      success: false,
      message: updateError.message,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/results/${scanId}`);

  return {
    success: true,
    message: "Report snapshot saved to Secure Vault.",
    reportPath,
  };
}


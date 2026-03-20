import { categoryLabels, severityLabels } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { ScanReport } from "@/types/security";

function safeFileStem(input: string) {
  return input.replace(/https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
}

export function exportScanToCsv(report: ScanReport) {
  const rows = [
    ["Website", report.websiteUrl],
    ["Score", String(report.score)],
    ["Risk Level", report.riskLevel],
    ["Scanned At", formatDateTime(report.scannedAt)],
    ["Response Time", report.responseTimeMs ? `${report.responseTimeMs} ms` : "-"],
    [],
    ["Severity", "Category", "Title", "Explanation", "Fix"],
    ...report.findings.map((finding) => [
      severityLabels[finding.severity],
      categoryLabels[finding.category],
      finding.title,
      finding.description,
      finding.fix,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          if (value === undefined) return "";
          const stringValue = String(value);
          return `"${stringValue.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeFileStem(report.websiteUrl)}-securejung-report.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function exportScanToPdf(report: ScanReport) {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf/dist/jspdf.es.min.js"),
    import("jspdf-autotable/es"),
  ]);
  const autoTable = autoTableModule.default;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFillColor(6, 8, 22);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight(), "F");
  doc.setTextColor(248, 251, 255);
  doc.setFontSize(22);
  doc.text("Securejung Report", 40, 48);
  doc.setFontSize(11);
  doc.setTextColor(159, 178, 214);
  doc.text(report.websiteUrl, 40, 68);
  doc.text(`Score ${report.score}/100`, 40, 88);
  doc.text(`Risk ${report.riskLevel}`, 150, 88);
  doc.text(`Scanned ${formatDateTime(report.scannedAt)}`, 250, 88);
  doc.text(report.aiSummary, 40, 112, { maxWidth: 515 });

  autoTable(doc, {
    startY: 142,
    theme: "grid",
    styles: {
      fillColor: [11, 18, 38],
      textColor: [248, 251, 255],
      lineColor: [36, 56, 97],
      lineWidth: 0.5,
      fontSize: 9,
      cellPadding: 7,
    },
    headStyles: {
      fillColor: [30, 41, 80],
      textColor: [156, 227, 255],
      fontStyle: "bold",
    },
    head: [["Severity", "Category", "Title", "Fix"]],
    body: report.findings.map((finding) => [
      severityLabels[finding.severity],
      categoryLabels[finding.category],
      finding.title,
      finding.fix,
    ]),
  });

  doc.save(`${safeFileStem(report.websiteUrl)}-securejung-report.pdf`);
}


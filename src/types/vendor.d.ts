declare module "jspdf/dist/jspdf.es.min.js" {
  export * from "jspdf";
}

declare module "jspdf-autotable/es" {
  import type { jsPDF } from "jspdf";

  interface AutoTableOptions {
    [key: string]: unknown;
  }

  const autoTable: (doc: jsPDF, options: AutoTableOptions) => jsPDF;
  export default autoTable;
}

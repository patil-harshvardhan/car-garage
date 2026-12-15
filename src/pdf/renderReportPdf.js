import React from "react";

/**
 * Builds the PDF document and resolves to a Blob. The renderer and the document
 * are imported on demand so neither is part of the main application bundle.
 */
export async function renderReportPdf(props) {
  const [{ pdf }, { default: ReportDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./ReportDocument.jsx"),
  ]);

  return pdf(React.createElement(ReportDocument, props)).toBlob();
}

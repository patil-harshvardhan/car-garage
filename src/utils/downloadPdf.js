import { resolveBrandLogo } from "./brandLogo";

const CHART_ATTRIBUTE = "data-pdf-chart";

export function sanitiseFilename(name) {
  return String(name || "")
    .replace(/\.pdf$/i, "")
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function captureChart(html2canvas, element) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
  });

  return {
    src: canvas.toDataURL("image/png"),
    width: canvas.width,
    height: canvas.height,
  };
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Builds a text-based PDF report. Only the three chart plots are rasterised;
 * every label, value, table row and defect is real PDF text, so the result is
 * selectable, searchable and paginates without cutting rows in half.
 */
export async function downloadPdf({
  vehicle,
  mot,
  motError = null,
  bmwInfo = null,
  root,
  filename,
}) {
  const nodes = root
    ? Array.from(root.querySelectorAll(`[${CHART_ATTRIBUTE}]`))
    : [];

  const [{ default: html2canvas }, logo] = await Promise.all([
    import("html2canvas-pro"),
    resolveBrandLogo(vehicle?.make),
  ]);

  const charts = {};
  for (const node of nodes) {
    const key = node.getAttribute(CHART_ATTRIBUTE);
    if (!key) continue;

    try {
      charts[key] = await captureChart(html2canvas, node);
    } catch (error) {
      // A missing chart should not stop the report from downloading.
      console.warn(`Could not capture chart "${key}"`, error);
    }
  }

  const { renderReportPdf } = await import("../pdf/renderReportPdf");
  const blob = await renderReportPdf({
    vehicle,
    mot,
    motError,
    bmwInfo,
    logo,
    charts,
    generatedAt: new Date().toLocaleString("en-GB"),
  });

  saveBlob(blob, `${sanitiseFilename(filename) || "vehicle-report"}.pdf`);
}

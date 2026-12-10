const PAGE_MARGIN = 36;
const SECTION_GAP = 14;

function sanitiseFilename(name) {
  return String(name || "")
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function captureSection(html2canvas, element) {
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
    ignoreElements: (node) =>
      typeof node.hasAttribute === "function" &&
      node.hasAttribute("data-html2canvas-ignore"),
  });
}

function sliceCanvas(canvas, sourceHeight) {
  const slice = document.createElement("canvas");
  slice.width = canvas.width;
  slice.height = sourceHeight;

  const context = slice.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, slice.width, slice.height);

  return slice;
}

/**
 * Captures each `data-pdf-section` element and lays them out on A4 pages.
 * Sections smaller than a page are kept intact; a section taller than a page
 * (for example a long MOT test history) is sliced across pages.
 */
export async function downloadPdf({ sections, filename }) {
  // Loaded on demand so the report page does not pay for the PDF libraries
  // until the user actually downloads a report.
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"),
    import("html2canvas-pro"),
  ]);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  const maxContentHeight = pageHeight - PAGE_MARGIN * 2;
  let cursorY = PAGE_MARGIN;

  const startNewPage = () => {
    pdf.addPage();
    cursorY = PAGE_MARGIN;
  };

  for (const section of sections) {
    if (!section || !section.isConnected) continue;

    const canvas = await captureSection(html2canvas, section);
    if (!canvas.width || !canvas.height) continue;

    const fullHeight = (canvas.height * contentWidth) / canvas.width;

    if (fullHeight <= maxContentHeight) {
      if (
        cursorY > PAGE_MARGIN &&
        cursorY + fullHeight > pageHeight - PAGE_MARGIN
      ) {
        startNewPage();
      }

      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        PAGE_MARGIN,
        cursorY,
        contentWidth,
        fullHeight
      );
      cursorY += fullHeight + SECTION_GAP;
      continue;
    }

    // Tall section: slice it into page-sized chunks.
    const sliceHeightPx = Math.max(
      1,
      Math.floor((canvas.width * maxContentHeight) / contentWidth)
    );
    let offset = 0;

    while (offset < canvas.height) {
      const sourceHeight = Math.min(
        sliceHeightPx,
        canvas.height - offset
      );
      const slice = sliceCanvas(canvas, sourceHeight);
      const context = slice.getContext("2d");
      context.drawImage(
        canvas,
        0,
        offset,
        canvas.width,
        sourceHeight,
        0,
        0,
        canvas.width,
        sourceHeight
      );

      const sliceHeight = (sourceHeight * contentWidth) / canvas.width;

      if (cursorY > PAGE_MARGIN) {
        startNewPage();
      }

      pdf.addImage(
        slice.toDataURL("image/png"),
        "PNG",
        PAGE_MARGIN,
        cursorY,
        contentWidth,
        sliceHeight
      );

      cursorY += sliceHeight;
      offset += sourceHeight;
    }

    cursorY += SECTION_GAP;
  }

  pdf.save(`${sanitiseFilename(filename) || "vehicle-report"}.pdf`);
}

import React from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  Image,
} from "@react-pdf/renderer";
import { DEFECT_TYPES, formatDate, formatMileage } from "../utils/mot";

const DAY_MS = 24 * 60 * 60 * 1000;
const CONTENT_WIDTH = 519; // A4 width minus 38pt margins on each side.

const COLORS = {
  ink: "#111827",
  body: "#374151",
  muted: "#6b7280",
  line: "#e5e7eb",
  panel: "#f9fafb",
  panelStrong: "#f3f4f6",
  blue: "#2563eb",
  blueBg: "#eff6ff",
  green: "#16a34a",
  greenBg: "#dcfce7",
  greenText: "#166534",
  red: "#dc2626",
  redBg: "#fee2e2",
  redText: "#991b1b",
  amber: "#d97706",
  amberBg: "#fef3c7",
  amberText: "#92400e",
  orange: "#ea580c",
  orangeBg: "#ffedd5",
  orangeText: "#9a3412",
  tealBg: "#ccfbf1",
  tealText: "#115e59",
  grayBg: "#f3f4f6",
  grayText: "#374151",
};

const DEFECT_COLORS = {
  DANGEROUS: { bg: COLORS.redBg, text: COLORS.redText },
  FAIL: { bg: COLORS.redBg, text: COLORS.redText },
  MAJOR: { bg: COLORS.orangeBg, text: COLORS.orangeText },
  MINOR: { bg: COLORS.amberBg, text: COLORS.amberText },
  ADVISORY: { bg: "#dbeafe", text: "#1e40af" },
  "USER ENTERED": { bg: COLORS.grayBg, text: COLORS.grayText },
  PRS: { bg: COLORS.tealBg, text: COLORS.tealText },
};

const REPLACEMENTS = {
  "\u00b7": "|",
  "\u2013": "-",
  "\u2014": "-",
  "\u2018": "'",
  "\u2019": "'",
  "\u201c": '"',
  "\u201d": '"',
  "\u2026": "...",
  "\u00d7": "x",
  "\u00a0": " ",
  "\u2022": "-",
};

// The built-in Helvetica font only covers WinAnsi. Normalise the few characters
// the UI uses that fall outside it so no glyph renders as a blank box. Collapse
// runs of whitespace so double spaces and API line breaks do not become gaps.
function text(value) {
  if (value == null) return "";
  return String(value)
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /[\u00b7\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u00d7\u00a0\u2022]/g,
      (char) => REPLACEMENTS[char] || char
    );
}

function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toLocaleString("en-GB") : "N/A";
}

function chartHeight(chart, width) {
  if (!chart?.width || !chart?.height) return null;
  return Math.round((width * chart.height) / chart.width);
}

function resolveMotStatus(vehicle, mot) {
  const rawExpiry =
    vehicle?.motExpiryDate ||
    (mot?.latest?.expiryDate ? mot.latest.expiryDate.toISOString() : null);
  const parsed = rawExpiry ? new Date(rawExpiry) : null;
  const expiry =
    parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  const daysLeft = expiry
    ? Math.ceil((expiry.getTime() - Date.now()) / DAY_MS)
    : null;

  const dvlaStatus = String(vehicle?.motStatus || "").toLowerCase();
  const statusFromDvla =
    dvlaStatus === "valid" ? true : dvlaStatus ? false : null;

  let isValid = null;
  if (daysLeft != null) isValid = daysLeft >= 0;
  if (statusFromDvla === false) isValid = false;
  if (statusFromDvla === true && daysLeft == null) isValid = true;

  return { expiry, daysLeft, isValid };
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 38,
    paddingBottom: 48,
    paddingHorizontal: 38,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: COLORS.ink,
    lineHeight: 1.35,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: COLORS.blue,
    paddingBottom: 12,
    marginBottom: 10,
  },
  headerMain: { flexDirection: "row", alignItems: "center", flex: 1 },
  logo: { width: 46, height: 46, objectFit: "contain", marginRight: 10 },
  logoFallback: {
    width: 46,
    height: 46,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 6,
    backgroundColor: COLORS.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  logoInitial: { fontSize: 20, fontWeight: "bold", color: COLORS.muted },
  // Fixed-height rows keep the header deterministic. Relying on inherited
  // line-height here caused the title and registration to overlap.
  headerText: { flexShrink: 1 },
  eyebrowRow: { minHeight: 10, justifyContent: "flex-end" },
  titleRow: { minHeight: 28, justifyContent: "center" },
  registrationRow: {
    minHeight: 16,
    justifyContent: "center",
    marginTop: 3,
  },
  eyebrow: { fontSize: 7, letterSpacing: 2, color: COLORS.blue },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.ink,
    lineHeight: 1.1,
  },
  registration: {
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.muted,
    lineHeight: 1.1,
  },
  headerMeta: { alignItems: "flex-end", marginLeft: 12 },
  metaLabel: { fontSize: 6.5, color: COLORS.muted, marginBottom: 2 },
  metaValue: { fontSize: 8, color: COLORS.body },

  section: { marginTop: 16 },
  sectionTitle: { fontSize: 12, fontWeight: "bold", color: COLORS.ink },
  sectionSub: { fontSize: 7.5, color: COLORS.muted, marginBottom: 8 },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailCard: {
    width: "48.5%",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    backgroundColor: COLORS.panel,
    padding: 8,
    marginBottom: 8,
  },
  detailLabel: { fontSize: 6.5, color: COLORS.muted, marginBottom: 2 },
  detailValue: { fontSize: 10.5, fontWeight: "bold", color: COLORS.ink },

  taxCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    padding: 9,
    marginBottom: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  taxLabel: { fontSize: 6.5, color: COLORS.muted },
  taxValue: { fontSize: 10.5, fontWeight: "bold", color: COLORS.ink },

  infoPanel: {
    borderRadius: 4,
    backgroundColor: COLORS.panelStrong,
    padding: 10,
    marginBottom: 8,
  },
  infoTitle: { fontSize: 10.5, fontWeight: "bold", marginBottom: 6 },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  infoItem: { width: "48.5%", fontSize: 8, color: COLORS.body, marginBottom: 4 },
  infoLabel: { fontWeight: "bold", color: COLORS.ink },

  strip: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    borderRadius: 4,
    backgroundColor: COLORS.blueBg,
    padding: 10,
    marginBottom: 8,
  },
  stripItem: { width: "48.5%", fontSize: 8.5, color: COLORS.body, marginBottom: 3 },
  stripLabel: { fontWeight: "bold", color: COLORS.ink },

  statusBanner: {
    borderWidth: 1,
    borderRadius: 4,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "stretch",
  },
  // A solid strip instead of a one-sided border: react-pdf strokes per-side
  // borders twice and clips them into wedges, which shows as a seam at the
  // rounded corners.
  statusAccent: {
    width: 5,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  statusBody: {
    flex: 1,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusLabel: { fontSize: 6.5, color: COLORS.muted, marginBottom: 2 },
  statusValue: { fontSize: 12, fontWeight: "bold" },
  statusNote: { fontSize: 8, color: COLORS.body },
  statusExpiry: { fontSize: 8, color: COLORS.body, textAlign: "right" },

  statGrid: {
    flexDirection: "column",
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statBox: {
    width: "31.5%",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    padding: 7,
    marginBottom: 7,
  },
  statLabel: { fontSize: 6, color: COLORS.muted, marginBottom: 3 },
  statValue: { fontSize: 12, fontWeight: "bold" },
  statHint: { fontSize: 6.5, color: COLORS.muted, marginTop: 2 },

  chartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  chartCard: {
    width: "48.5%",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  chartCardFull: {
    width: "100%",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  chartTitle: { fontSize: 9.5, fontWeight: "bold", marginBottom: 2 },
  chartSub: { fontSize: 7, color: COLORS.muted, marginBottom: 6 },
  chartImage: { width: "100%" },
  chartNote: { fontSize: 7, color: COLORS.redText, marginTop: 5 },

  testCard: {
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 3,
    marginBottom: 5,
    flexDirection: "row",
    alignItems: "stretch",
  },
  testAccent: {
    width: 5,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
  },
  testBody: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  testHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  testDate: { fontSize: 9.5, fontWeight: "bold" },
  testMeta: { fontSize: 7.5, color: COLORS.muted, marginTop: 2 },
  // Uppercase labels never reach the descender, so symmetric padding looks
  // bottom-heavy. Keep the same total height but shift the text down.
  pill: { borderRadius: 8, paddingTop: 2.75, paddingBottom: 1.25, paddingHorizontal: 8 },
  // The inherited line box was computed from the page font size, so labels sat
  // high. A line height relative to the label size centres them.
  pillText: { fontSize: 7, fontWeight: "bold", lineHeight: 1.35 },
  testNumber: { fontSize: 7, color: COLORS.muted, marginTop: 3 },
  defectRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 3,
  },
  badge: {
    width: 54,
    borderRadius: 2,
    paddingTop: 2.75,
    paddingBottom: 1.25,
    alignItems: "center",
    marginRight: 6,
  },
  badgeText: { fontSize: 6, fontWeight: "bold", lineHeight: 1.35 },
  defectText: { flex: 1, fontSize: 8, color: COLORS.body, lineHeight: 1.35 },
  recurringItem: {
    fontSize: 8,
    color: COLORS.body,
    lineHeight: 1.35,
    marginTop: 2,
  },

  bmwPanel: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 4,
    backgroundColor: COLORS.blueBg,
    padding: 10,
  },
  bmwHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  bmwTitle: { fontSize: 12, fontWeight: "bold", color: COLORS.ink },
  bmwTag: {
    borderRadius: 8,
    paddingTop: 2.75,
    paddingBottom: 1.25,
    paddingHorizontal: 7,
    backgroundColor: "#dbeafe",
  },
  bmwTagText: {
    fontSize: 6.5,
    fontWeight: "bold",
    color: "#1e40af",
    lineHeight: 1.35,
  },
  bmwGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  bmwTile: {
    width: "48.5%",
    backgroundColor: "#ffffff",
    borderRadius: 3,
    padding: 7,
    marginBottom: 6,
  },
  bmwTileLabel: { fontSize: 6.5, color: COLORS.muted, marginBottom: 2 },
  bmwTileValue: { fontSize: 9.5, fontWeight: "bold", color: COLORS.ink },
  bmwNotice: {
    borderWidth: 1,
    borderColor: "#fde68a",
    backgroundColor: COLORS.amberBg,
    borderRadius: 3,
    padding: 7,
    marginTop: 2,
    marginBottom: 6,
  },
  bmwNoticeTitle: {
    fontSize: 7.5,
    fontWeight: "bold",
    color: COLORS.amberText,
    marginBottom: 2,
  },
  bmwNoticeText: { fontSize: 7.5, color: COLORS.amberText, marginBottom: 1 },
  bmwIssueGroup: {
    backgroundColor: "#ffffff",
    borderRadius: 3,
    padding: 8,
    marginTop: 6,
  },
  bmwGroupTitle: {
    fontSize: 8.5,
    fontWeight: "bold",
    color: COLORS.ink,
    marginBottom: 5,
  },
  bmwIssueRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 5,
  },
  bmwSeverity: {
    width: 46,
    borderRadius: 2,
    paddingTop: 2.75,
    paddingBottom: 1.25,
    marginRight: 5,
    alignItems: "center",
  },
  bmwSeverityText: { fontSize: 5.5, fontWeight: "bold", lineHeight: 1.35 },
  bmwIssueBody: { flex: 1 },
  bmwIssueTitle: { fontSize: 7.5, fontWeight: "bold", color: COLORS.ink },
  bmwIssueDetail: {
    fontSize: 7,
    color: COLORS.body,
    lineHeight: 1.35,
    marginTop: 1,
  },
  bmwFootnote: { fontSize: 6.5, color: COLORS.muted, marginTop: 7 },

  emptyPanel: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
    borderRadius: 4,
    padding: 16,
    alignItems: "center",
    marginTop: 4,
  },
  emptyTitle: { fontSize: 10, fontWeight: "bold", color: COLORS.body },
  emptyText: { fontSize: 8, color: COLORS.muted, marginTop: 3 },

  footer: {
    position: "absolute",
    // `bottom` produced a huge negative offset when combined with `fixed` and
    // the page padding. A fixed top position on A4 is deterministic.
    top: 805,
    left: 38,
    right: 38,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: COLORS.muted,
  },
});

function DetailCard({ label, value }) {
  return (
    <View style={styles.detailCard}>
      <Text style={styles.detailLabel}>{text(label)}</Text>
      <Text style={styles.detailValue}>{text(value)}</Text>
    </View>
  );
}

function InfoItem({ label, value }) {
  return (
    <Text style={styles.infoItem}>
      <Text style={styles.infoLabel}>{text(label)}: </Text>
      {text(value)}
    </Text>
  );
}

function StatBox({ label, value, hint, tone }) {
  const toneStyle =
    tone === "green"
      ? { backgroundColor: COLORS.greenBg, borderColor: "#bbf7d0" }
      : tone === "red"
      ? { backgroundColor: COLORS.redBg, borderColor: "#fecaca" }
      : {};
  const valueStyle =
    tone === "green"
      ? { color: COLORS.greenText }
      : tone === "red"
      ? { color: COLORS.redText }
      : { color: COLORS.ink };

  return (
    <View style={[styles.statBox, toneStyle]}>
      <Text style={styles.statLabel}>{text(label)}</Text>
      <Text style={[styles.statValue, valueStyle]}>{text(value)}</Text>
      {hint ? <Text style={styles.statHint}>{text(hint)}</Text> : null}
    </View>
  );
}

function ChartCard({ title, subtitle, chart, width, full = false, note }) {
  const height = chartHeight(chart, width);

  return (
    <View
      style={full ? styles.chartCardFull : styles.chartCard}
      wrap={false}
    >
      <Text style={styles.chartTitle}>{text(title)}</Text>
      <Text style={styles.chartSub}>{text(subtitle)}</Text>
      {chart && height ? (
        <Image
          src={chart.src}
          style={[styles.chartImage, { height }]}
        />
      ) : (
        <Text style={styles.chartSub}>Chart unavailable.</Text>
      )}
      {note ? <Text style={styles.chartNote}>{text(note)}</Text> : null}
    </View>
  );
}

function TestEntry({ test }) {
  // Keep short entries whole; allow very long ones to flow but never split a
  // single defect line or the header from its content.
  const breakable = test.defects.length > 6;
  const resultBg = test.passed ? COLORS.greenBg : COLORS.redBg;
  const resultText = test.passed ? COLORS.greenText : COLORS.redText;

  const meta = [
    test.mileageMiles != null
      ? formatMileage(test.mileageMiles)
      : "Mileage not recorded",
    test.passed && test.expiryDateLabel
      ? `Expires ${test.expiryDateLabel}`
      : null,
  ]
    .filter(Boolean)
    .join(" | ");

  return (
    <View style={styles.testCard} wrap={breakable ? true : false}>
      <View
        style={[
          styles.testAccent,
          { backgroundColor: test.passed ? COLORS.green : COLORS.red },
        ]}
      />
      <View style={styles.testBody}>
        <View style={styles.testHeader} minPresenceAhead={44}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.testDate}>{text(test.completedDateLabel)}</Text>
            <Text style={styles.testMeta}>{text(meta)}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: resultBg }]}>
            <Text style={[styles.pillText, { color: resultText }]}>
              {test.passed ? "PASS" : "FAIL"}
            </Text>
          </View>
        </View>

        <Text style={styles.testNumber}>
          {text(
            `Test no. ${test.motTestNumber || "N/A"}${
              test.location ? ` | ${test.location}` : ""
            }`
          )}
        </Text>

        {test.defects.length > 0 ? (
          test.defects.map((defect, index) => {
            const metaDefect =
              DEFECT_TYPES[defect.type] || DEFECT_TYPES.ADVISORY;
            const color =
              DEFECT_COLORS[defect.type] || DEFECT_COLORS.ADVISORY;

            return (
              <View
                key={`${defect.type}-${index}`}
                style={styles.defectRow}
                wrap={false}
              >
                <View style={[styles.badge, { backgroundColor: color.bg }]}>
                  <Text style={[styles.badgeText, { color: color.text }]}>
                    {text(metaDefect.label).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.defectText}>{text(defect.text)}</Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.testNumber}>No defects recorded.</Text>
        )}
      </View>
    </View>
  );
}

function formatBmwEngine(engine) {
  if (!engine) return "Unknown";
  if (engine.code === "Electric") return "Electric motor";
  const parts = [engine.code];
  if (engine.capacityCc) parts.push(`${(engine.capacityCc / 1000).toFixed(1)}L`);
  if (engine.cylinders) parts.push(`${engine.cylinders}-cyl`);
  return parts.join(" | ");
}

function BmwIssueGroup({ title, codeLabel, issues }) {
  if (!issues?.length) return null;

  return (
    <View style={styles.bmwIssueGroup}>
      <Text style={styles.bmwGroupTitle}>
        {text([title, codeLabel].filter(Boolean).join(" | "))}
      </Text>
      {issues.map((item) => {
        const major = item.severity === "major";
        return (
          <View
            key={`${item.source}-${item.code}-${item.title}`}
            style={styles.bmwIssueRow}
            wrap={false}
          >
            <View
              style={[
                styles.bmwSeverity,
                { backgroundColor: major ? COLORS.redBg : COLORS.amberBg },
              ]}
            >
              <Text
                style={[
                  styles.bmwSeverityText,
                  { color: major ? COLORS.redText : COLORS.amberText },
                ]}
              >
                {major ? "MAJOR" : "MODERATE"}
              </Text>
            </View>
            <View style={styles.bmwIssueBody}>
              <Text style={styles.bmwIssueTitle}>{text(item.title)}</Text>
              <Text style={styles.bmwIssueDetail}>{text(item.detail)}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function BmwInfoSection({ bmwInfo }) {
  if (!bmwInfo) return null;

  const engineIssues = bmwInfo.issues.filter((i) => i.source === "engine");
  const chassisIssues = bmwInfo.issues.filter((i) => i.source === "chassis");
  const seriesLabel = bmwInfo.series || bmwInfo.seriesList.join(" / ");

  const fuels = [
    ...new Set(
      bmwInfo.candidates.map((candidate) =>
        candidate.electrified ? "Plug-in hybrid" : candidate.fuel
      )
    ),
  ];
  const capacity = bmwInfo.engines.find((e) => e.capacityCc)?.capacityCc;
  const powertrainParts = [fuels.join(" / ")];
  if (capacity) powertrainParts.push(`${capacity} cc`);
  if (bmwInfo.detected?.drivetrain) {
    powertrainParts.push(bmwInfo.detected.drivetrain);
  }

  const chassisValue =
    bmwInfo.chassis.length === 1
      ? `${bmwInfo.chassis[0].code} | ${
          bmwInfo.detected?.bodyStyle || bmwInfo.chassis[0].bodyStyle
        }`
      : bmwInfo.chassis.map((item) => item.code).join(" / ");

  const tiles = [
    { label: "Model", value: `${seriesLabel} ${bmwInfo.badge}`.trim() },
    { label: "Chassis", value: chassisValue },
    {
      label: "Engine",
      value: bmwInfo.engines.map(formatBmwEngine).join(" / "),
    },
    { label: "Powertrain", value: powertrainParts.join(" | ") },
  ];

  return (
    <View style={styles.bmwPanel}>
      <View style={styles.bmwHeader} wrap={false}>
        <Text style={styles.bmwTitle}>BMW model info</Text>
        <View style={styles.bmwTag}>
          <Text style={styles.bmwTagText}>ESTIMATED FROM REG &amp; MOT DATA</Text>
        </View>
      </View>

      <View style={styles.bmwGrid}>
        {tiles.map((tile) => (
          <View key={tile.label} style={styles.bmwTile} wrap={false}>
            <Text style={styles.bmwTileLabel}>{text(tile.label)}</Text>
            <Text style={styles.bmwTileValue}>{text(tile.value)}</Text>
          </View>
        ))}
      </View>

      {bmwInfo.confidence === "possible" ? (
        <View style={styles.bmwNotice} wrap={false}>
          <Text style={styles.bmwNoticeTitle}>
            Possible matches - the model description/year fits more than one
            variant:
          </Text>
          {bmwInfo.candidates.map((candidate) => (
            <Text
              key={`${candidate.series}-${candidate.engine}-${candidate.chassis.join("-")}`}
              style={styles.bmwNoticeText}
            >
              {text(
                `${candidate.badge} (${
                  candidate.toYear == null
                    ? `${candidate.fromYear}-present`
                    : `${candidate.fromYear}-${candidate.toYear}`
                }) | ${candidate.engine} | ${candidate.chassis.join(" / ")}`
              )}
            </Text>
          ))}
        </View>
      ) : null}

      <BmwIssueGroup
        title="Engine common issues"
        codeLabel={bmwInfo.engines.map((e) => e.code).join(" / ")}
        issues={engineIssues}
      />
      <BmwIssueGroup
        title="Chassis common issues"
        codeLabel={bmwInfo.chassis.map((c) => c.code).join(" / ")}
        issues={chassisIssues}
      />

      <Text style={styles.bmwFootnote}>
        {text(
          "Estimated from the model description, year, fuel and engine size - not a VIN build sheet. Factory options, paint and trim codes need a VIN."
        )}
      </Text>
    </View>
  );
}

function MotContent({ vehicle, mot, charts, motError }) {
  if (!mot && !motError) {
    return (
      <View style={styles.emptyPanel} wrap={false}>
        <Text style={styles.emptyTitle}>MOT data unavailable</Text>
        <Text style={styles.emptyText}>
          No MOT history was returned for this vehicle.
        </Text>
      </View>
    );
  }

  if (motError) {
    return (
      <View style={styles.emptyPanel} wrap={false}>
        <Text style={styles.emptyTitle}>MOT history unavailable</Text>
        <Text style={styles.emptyText}>
          The MOT History service could not be reached for this vehicle.
        </Text>
      </View>
    );
  }

  const { expiry, daysLeft, isValid } = resolveMotStatus(vehicle, mot);
  const statusLabel =
    isValid === true
      ? "MOT valid"
      : isValid === false
      ? "MOT expired"
      : "MOT status unknown";
  const statusColor =
    isValid === true
      ? COLORS.green
      : isValid === false
      ? COLORS.red
      : COLORS.muted;
  const statusBg =
    isValid === true
      ? COLORS.greenBg
      : isValid === false
      ? COLORS.redBg
      : COLORS.grayBg;

  const daysNote =
    daysLeft == null
      ? null
      : daysLeft >= 0
      ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`
      : `${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`;

  const hasTests = mot.totalTests > 0;

  return (
    <>
      <View
        style={[
          styles.statusBanner,
          { borderColor: statusColor, backgroundColor: statusBg },
        ]}
        wrap={false}
      >
        <View
          style={[styles.statusAccent, { backgroundColor: statusColor }]}
        />
        <View style={styles.statusBody}>
          <View>
            <Text style={styles.statusLabel}>MOT STATUS</Text>
            <Text style={[styles.statusValue, { color: statusColor }]}>
              {text(statusLabel)}
            </Text>
            {daysNote ? (
              <Text style={styles.statusNote}>{text(daysNote)}</Text>
            ) : null}
          </View>
          <Text style={styles.statusExpiry}>
            {expiry
              ? `${isValid ? "Valid until" : "Expired on"}\n${formatDate(expiry)}`
              : "No expiry date available"}
          </Text>
        </View>
      </View>

      {mot.vehicle ? (
        <View style={styles.strip} wrap={false}>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>First used: </Text>
            {text(mot.vehicle.firstUsedDate)}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Registered: </Text>
            {text(mot.vehicle.registrationDate)}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Manufactured: </Text>
            {text(mot.vehicle.manufactureDate)}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Engine size: </Text>
            {text(mot.vehicle.engineSize ? `${mot.vehicle.engineSize} cc` : "N/A")}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Colour: </Text>
            {text(mot.vehicle.primaryColour || "N/A")}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Outstanding recall: </Text>
            {text(mot.vehicle.hasOutstandingRecall || "N/A")}
          </Text>
        </View>
      ) : null}

      {hasTests ? (
        <>
          <View style={styles.statGrid}>
            <View style={styles.statRow} wrap={false}>
              <StatBox label="Total tests" value={mot.totalTests} />
              <StatBox
                label="Pass rate"
                value={`${mot.passRate}%`}
                hint={`${mot.passes} pass | ${mot.fails} fail`}
                tone={mot.passRate >= 50 ? "green" : "red"}
              />
              <StatBox
                label="Latest mileage"
                value={formatMileage(mot.latestMileage)}
                hint={
                  mot.latest
                    ? `Recorded ${mot.latest.completedDateLabel}`
                    : undefined
                }
              />
            </View>
            <View style={styles.statRow} wrap={false}>
              <StatBox
                label="Average per year"
                value={
                  mot.averageAnnualMileage != null
                    ? `${number(mot.averageAnnualMileage)} mi`
                    : "N/A"
                }
              />
              <StatBox
                label="First test"
                value={mot.firstTestDate ? formatDate(mot.firstTestDate) : "N/A"}
              />
              <StatBox
                label="Outstanding recall"
                value={mot.vehicle?.hasOutstandingRecall || "N/A"}
                tone={
                  String(
                    mot.vehicle?.hasOutstandingRecall || ""
                  ).toLowerCase() === "yes"
                    ? "red"
                    : String(
                        mot.vehicle?.hasOutstandingRecall || ""
                      ).toLowerCase() === "no"
                    ? "green"
                    : undefined
                }
              />
            </View>
          </View>

          <View style={styles.chartRow}>
            <ChartCard
              title="Mileage over time"
              subtitle="Odometer readings at each test. Green = pass, red = fail."
              chart={charts.mileage}
              width={CONTENT_WIDTH * 0.485 - 16}
            />
            <ChartCard
              title="Test results by year"
              subtitle="Green = pass, red = fail. Stacked by test year."
              chart={charts.passfail}
              width={CONTENT_WIDTH * 0.485 - 16}
            />
          </View>

          <ChartCard
            title="Defects by severity"
            subtitle="Every defect recorded across all MOT tests, grouped by severity."
            chart={charts.defects}
            width={CONTENT_WIDTH - 16}
            full
          />

          {mot.topDefects?.length > 0 ? (
            <View style={{ marginTop: 2, marginBottom: 10 }} wrap={false}>
              <Text style={styles.chartTitle}>Most recurring defects</Text>
              {mot.topDefects.map((defect, index) => (
                <Text key={defect.text} style={styles.recurringItem}>
                  {index + 1}. {text(defect.text)} ({defect.count}x)
                </Text>
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Test history</Text>
            <Text style={styles.sectionSub}>
              {text(
                `Newest first | ${mot.totalTests} test${
                  mot.totalTests === 1 ? "" : "s"
                } recorded`
              )}
            </Text>
            {mot.tests.map((test) => (
              <TestEntry
                key={test.motTestNumber || test.completedDate.toISOString()}
                test={test}
              />
            ))}
          </View>
        </>
      ) : (
        <View style={styles.emptyPanel} wrap={false}>
          <Text style={styles.emptyTitle}>No MOT tests recorded</Text>
          <Text style={styles.emptyText}>
            This vehicle may be too new or has no test history held by DVSA.
          </Text>
        </View>
      )}
    </>
  );
}

export default function ReportDocument({
  vehicle,
  mot,
  bmwInfo = null,
  logo,
  charts = {},
  motError = null,
  generatedAt,
}) {
  if (!vehicle) return null;

  const title = [vehicle.make, mot?.vehicle?.model || vehicle.model]
    .filter(Boolean)
    .join(" ");
  const initial = text(vehicle.make || "?").charAt(0).toUpperCase();

  return (
    <Document
      title={`${title} (${vehicle.registrationNumber}) - Vehicle report`}
      author="Car Garage"
      subject="DVLA and MOT history report"
    >
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header} wrap={false}>
          <View style={styles.headerMain}>
            {logo ? (
              <Image src={logo} style={styles.logo} />
            ) : (
              <View style={styles.logoFallback}>
                <Text style={styles.logoInitial}>{initial}</Text>
              </View>
            )}
            <View style={styles.headerText}>
              <View style={styles.eyebrowRow}>
                <Text style={styles.eyebrow}>VEHICLE REPORT</Text>
              </View>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{text(title || "Vehicle")}</Text>
              </View>
              <View style={styles.registrationRow}>
                <Text style={styles.registration}>
                  {text(vehicle.registrationNumber)}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.headerMeta}>
            <Text style={styles.metaLabel}>GENERATED</Text>
            <Text style={styles.metaValue}>{text(generatedAt)}</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <DetailCard label="Fuel type" value={vehicle.fuelType} />
          <DetailCard
            label="Year of manufacture"
            value={vehicle.yearOfManufacture}
          />
          <DetailCard
            label="Engine capacity"
            value={vehicle.engineCapacity ? `${vehicle.engineCapacity} cc` : "N/A"}
          />
          <DetailCard
            label="Revenue weight"
            value={vehicle.revenueWeight ? `${vehicle.revenueWeight} kg` : "N/A"}
          />
          <DetailCard
            label="CO2 emissions"
            value={vehicle.co2Emissions ? `${vehicle.co2Emissions} g/km` : "N/A"}
          />
          <DetailCard label="Colour" value={vehicle.colour} />
        </View>

        <View style={styles.taxCard} wrap={false}>
          <View
            style={[
              styles.dot,
              {
                backgroundColor:
                  String(vehicle.taxStatus || "").toLowerCase() === "taxed"
                    ? COLORS.green
                    : COLORS.red,
              },
            ]}
          />
          <View style={{ marginLeft: 8 }}>
            <Text style={styles.taxLabel}>TAX STATUS</Text>
            <Text style={styles.taxValue}>
              {text(vehicle.taxStatus || "Unknown")}
              {vehicle.taxDueDate
                ? ` (Due: ${formatDate(vehicle.taxDueDate)})`
                : ""}
            </Text>
          </View>
        </View>

        <View style={styles.infoPanel}>
          <Text style={styles.infoTitle}>Additional information</Text>
          <View style={styles.infoGrid}>
            <InfoItem label="Euro status" value={vehicle.euroStatus || "N/A"} />
            <InfoItem
              label="Real driving emissions"
              value={vehicle.realDrivingEmissions || "N/A"}
            />
            <InfoItem label="Type approval" value={vehicle.typeApproval || "N/A"} />
            <InfoItem label="Wheel plan" value={vehicle.wheelplan || "N/A"} />
            <InfoItem
              label="Marked for export"
              value={vehicle.markedForExport ? "Yes" : "No"}
            />
            <InfoItem
              label="MOT expiry"
              value={
                vehicle.motExpiryDate
                  ? formatDate(vehicle.motExpiryDate)
                  : "N/A"
              }
            />
          </View>
        </View>

        <View style={styles.strip}>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>First registered: </Text>
            {text(vehicle.monthOfFirstRegistration || "N/A")}
          </Text>
          <Text style={styles.stripItem}>
            <Text style={styles.stripLabel}>Last V5C issued: </Text>
            {text(
              vehicle.dateOfLastV5CIssued
                ? formatDate(vehicle.dateOfLastV5CIssued)
                : "N/A"
            )}
          </Text>
        </View>

        <BmwInfoSection bmwInfo={bmwInfo} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MOT history</Text>
          <Text style={styles.sectionSub}>Source: DVSA MOT History API</Text>
          <MotContent
            vehicle={vehicle}
            mot={mot}
            charts={charts}
            motError={motError}
          />
        </View>

        <View style={styles.footer} fixed>
          <Text>
            {text(vehicle.registrationNumber)} | Vehicle report
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

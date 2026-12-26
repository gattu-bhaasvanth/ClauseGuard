import { test, describe } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "../../frontend");

describe("Phase 2: Legal Redlining & Cross-Document Evidence Studio Tests", () => {
  test("1. redlineData.ts defines 3 negotiation postures and cross-document discrepancy catalog", async () => {
    const redlinePath = path.join(frontendRoot, "src", "components", "analysis", "redlineData.ts");
    assert.ok(fs.existsSync(redlinePath), "redlineData.ts must exist");
    const content = fs.readFileSync(redlinePath, "utf-8");

    assert.ok(content.includes("Strict RERA Statutory"), "Must define Strict RERA Statutory posture");
    assert.ok(content.includes("Balanced Compromise"), "Must define Balanced Compromise posture");
    assert.ok(content.includes("Buyer-Protective"), "Must define Buyer-Protective posture");
    assert.ok(content.includes("CROSS_DOCUMENT_DISCREPANCIES"), "Must export CROSS_DOCUMENT_DISCREPANCIES");
    assert.ok(content.includes("carpet-area"), "Must include carpet-area discrepancy");
    assert.ok(content.includes("possession-date"), "Must include possession-date discrepancy");
    assert.ok(content.includes("earnest-money"), "Must include earnest-money discrepancy");
  });

  test("2. DocumentViewerMock preserves export name and implements Document Switcher with Page & Zoom controls", () => {
    const viewerPath = path.join(frontendRoot, "src", "components", "analysis", "DocumentViewerMock.tsx");
    assert.ok(fs.existsSync(viewerPath), "DocumentViewerMock.tsx must exist");
    const content = fs.readFileSync(viewerPath, "utf-8");

    assert.ok(content.includes("export function DocumentViewerMock"), "Must preserve DocumentViewerMock export name");
    assert.ok(content.includes("ChevronLeft") && content.includes("ChevronRight"), "Must implement pagination controls");
    assert.ok(content.includes("ZoomIn") && content.includes("ZoomOut"), "Must implement zoom controls");
    assert.ok(content.includes("docList.map"), "Must render document switcher options");
  });

  test("3. DocumentViewerMock implements Synchronized Clause Highlighting with Severity-Coded Styling", () => {
    const viewerPath = path.join(frontendRoot, "src", "components", "analysis", "DocumentViewerMock.tsx");
    const content = fs.readFileSync(viewerPath, "utf-8");

    assert.ok(content.includes("canvas-clause-"), "Must have anchor IDs for synchronized auto-scrolling");
    assert.ok(content.includes("scrollIntoView"), "Must smoothly scroll to active clause element");
    assert.ok(content.includes("border-rose-500"), "Must support crimson/rose high-risk styling");
    assert.ok(content.includes("border-amber-500"), "Must support amber medium-risk styling");
    assert.ok(content.includes("border-emerald-500"), "Must support emerald verified/safe styling");
  });

  test("4. DocumentViewerMock implements Side-by-Side Cross-Document Conflict Diff Mode", () => {
    const viewerPath = path.join(frontendRoot, "src", "components", "analysis", "DocumentViewerMock.tsx");
    const content = fs.readFileSync(viewerPath, "utf-8");

    assert.ok(content.includes("Compare Cross-Document Discrepancies"), "Must include toggle button for cross-doc diff");
    assert.ok(content.includes("isDiffMode"), "Must manage diff mode toggle state");
    assert.ok(content.includes("DOC A"), "Must label Document A");
    assert.ok(content.includes("DOC B"), "Must label Document B");
    assert.ok(content.includes("line-through"), "Must display red strikethrough diff highlight");
  });

  test("5. EvidenceDrawer implements AI Redline & RERA Counter-Draft Studio with 3 Postures and 1-Click Actions", () => {
    const drawerPath = path.join(frontendRoot, "src", "components", "analysis", "EvidenceDrawer.tsx");
    assert.ok(fs.existsSync(drawerPath), "EvidenceDrawer.tsx must exist");
    const content = fs.readFileSync(drawerPath, "utf-8");

    assert.ok(content.includes("AI Redline & RERA Counter-Draft"), "Must render AI Redline & RERA Counter-Draft section");
    assert.ok(content.includes("Strict RERA"), "Must include Strict RERA option");
    assert.ok(content.includes("Balanced"), "Must include Balanced option");
    assert.ok(content.includes("Pro-Buyer") || content.includes("Buyer-Protective"), "Must include Pro-Buyer option");
    assert.ok(content.includes("Accept Redline into Addendum"), "Must render Accept Redline into Addendum button");
    assert.ok(content.includes("Copy Counter-Draft"), "Must render Copy Counter-Draft button");
    assert.ok(content.includes("Remediated"), "Must update badge to Remediated upon acceptance");
  });

  test("6. DocumentAnalysisPage integrates DocumentViewerMock, ClauseList, and EvidenceDrawer with dynamic remediation state", () => {
    const pagePath = path.join(
      frontendRoot,
      "src",
      "app",
      "dashboard",
      "transactions",
      "[id]",
      "analysis",
      "page.tsx"
    );
    assert.ok(fs.existsSync(pagePath), "analysis/page.tsx must exist");
    const content = fs.readFileSync(pagePath, "utf-8");

    assert.ok(content.includes("<DocumentViewerMock"), "Must render DocumentViewerMock");
    assert.ok(content.includes("<ClauseList"), "Must render ClauseList");
    assert.ok(content.includes("<EvidenceDrawer"), "Must render EvidenceDrawer");
    assert.ok(content.includes("handleAcceptRedline"), "Must wire handleAcceptRedline");
    assert.ok(content.includes("onAcceptRedline={handleAcceptRedline}"), "EvidenceDrawer must receive onAcceptRedline");
  });
});

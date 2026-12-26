import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "../../frontend");

describe("Sidebar Transaction-Awareness & Footer Architecture Summary Tests", () => {
  it("1. Sidebar renders streamlined 4-link navigation without demo bundle card", () => {
    const sidebarPath = path.join(frontendRoot, "src/components/layout/Sidebar.tsx");
    assert.ok(fs.existsSync(sidebarPath), "Sidebar.tsx must exist");
    const content = fs.readFileSync(sidebarPath, "utf-8");

    assert.ok(content.includes('name: "Dashboard"'), "Sidebar must include Dashboard link");
    assert.ok(content.includes('name: "Documents"'), "Sidebar must include Documents link");
    assert.ok(content.includes('name: "Reports"'), "Sidebar must include Reports link");
    assert.ok(content.includes('name: "Settings"'), "Sidebar must include Settings link");
    assert.ok(content.includes("Exit to Landing Page"), "Sidebar must preserve Exit to Landing Page link");

    // Removed redundant sidebar clutter
    assert.ok(!content.includes("ACTIVE DEMO BUNDLE"), "Sidebar must not render ACTIVE DEMO BUNDLE card");
    assert.ok(!content.includes('"Test Residency — Flat B-204"'), "Must not hardcode Test Residency in Sidebar");
  });

  it("2. Landing page footer is a minimal single-row layout with essential links and disclaimer", () => {
    const footerPath = path.join(frontendRoot, "src/components/layout/Footer.tsx");
    assert.ok(fs.existsSync(footerPath), "Footer.tsx must exist");
    const content = fs.readFileSync(footerPath, "utf-8");

    // Brand and essential links
    assert.ok(content.includes("ClauseGuard"), "Footer must display ClauseGuard brand");
    assert.ok(content.includes("/dashboard"), "Footer must link to Dashboard");
    assert.ok(content.includes("/dashboard/transactions/new"), "Footer must link to New Transaction");
    assert.ok(content.includes("/dashboard/transactions/skyview-a1204"), "Footer must link to Live Demo");

    // Subtle disclaimer & copyright
    assert.ok(
      content.includes("Informational analysis only"),
      "Footer must include one-line informational legal disclaimer"
    );
    assert.ok(content.includes("&copy;"), "Footer must include copyright notice");

    // Multi-column architecture list removed
    assert.ok(!content.includes("Architecture & Intelligence"), "Footer must not use multi-column Architecture & Intelligence list");
  });

  it("3. Transaction detail and analysis pages notify listeners of loaded transaction title", () => {
    const detailPath = path.join(frontendRoot, "src/app/dashboard/transactions/[id]/page.tsx");
    const analysisPath = path.join(frontendRoot, "src/app/dashboard/transactions/[id]/analysis/page.tsx");

    const detailContent = fs.readFileSync(detailPath, "utf-8");
    const analysisContent = fs.readFileSync(analysisPath, "utf-8");

    assert.ok(detailContent.includes("cg-tx-loaded"), "Detail page must dispatch cg-tx-loaded event");
    assert.ok(analysisContent.includes("cg-tx-loaded"), "Analysis page must dispatch cg-tx-loaded event");
  });
});

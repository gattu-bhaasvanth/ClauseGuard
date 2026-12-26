import { describe, it } from "node:test";
import assert from "node:assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "../../frontend");

describe("Phase 4: Global Cmd+K Command Palette, Automated Negotiation Dossier & Executive Polish Tests", () => {
  it("1. commandPaletteStore.ts and CommandPalette.tsx exist with full accessibility and shortcuts", () => {
    const storePath = path.join(frontendRoot, "src/lib/commandPaletteStore.ts");
    const palettePath = path.join(frontendRoot, "src/components/palette/CommandPalette.tsx");

    assert.ok(fs.existsSync(storePath), "commandPaletteStore.ts must exist");
    assert.ok(fs.existsSync(palettePath), "CommandPalette.tsx must exist");

    const storeContent = fs.readFileSync(storePath, "utf-8");
    assert.ok(storeContent.includes("export function openCommandPalette"), "Must export openCommandPalette");
    assert.ok(storeContent.includes("export function closeCommandPalette"), "Must export closeCommandPalette");
    assert.ok(storeContent.includes("export function useCommandPalette"), "Must export useCommandPalette");

    const paletteContent = fs.readFileSync(palettePath, "utf-8");
    assert.ok(paletteContent.includes("role=\"dialog\""), "Must declare dialog role");
    assert.ok(paletteContent.includes("aria-modal=\"true\""), "Must declare aria-modal");
    assert.ok(paletteContent.includes("metaKey || e.ctrlKey") && paletteContent.includes("k"), "Must handle Cmd+K / Ctrl+K");
    assert.ok(paletteContent.includes("ArrowDown") && paletteContent.includes("ArrowUp"), "Must handle arrow navigation");
  });

  it("2. CommandPalette.tsx indexes Quick Actions, Transactions, Documents, and Statutory RERA Benchmarks", () => {
    const palettePath = path.join(frontendRoot, "src/components/palette/CommandPalette.tsx");
    const content = fs.readFileSync(palettePath, "utf-8");

    // Quick Actions
    assert.ok(content.includes("Generate Developer Demand Dossier"), "Must index Demand Dossier action");
    assert.ok(content.includes("Download Executive Brief PDF"), "Must index Download Executive Brief PDF");
    assert.ok(content.includes("Simulate Delay & Financial Exposure"), "Must index Delay Simulator action");
    assert.ok(content.includes("Open AI Redline & Counter-Draft Studio"), "Must index Redline Studio action");
    assert.ok(content.includes("Open ML Diagnostics Hub"), "Must index ML Diagnostics Hub action");

    // Transactions
    assert.ok(content.includes("SkyView Tower B"), "Must index SkyView transaction");

    // Documents
    assert.ok(content.includes("Agreement for Sale"), "Must index Agreement for Sale");
    assert.ok(content.includes("Allotment Letter"), "Must index Allotment Letter");
    assert.ok(content.includes("Marketing Brochure"), "Must index Marketing Brochure");

    // Statutory Benchmarks
    assert.ok(content.includes("RERA Section 18"), "Must index Section 18 benchmark");
    assert.ok(content.includes("RERA Section 13(1)"), "Must index Section 13(1) benchmark");
    assert.ok(content.includes("RERA Section 14(2)"), "Must index Section 14(2) benchmark");
  });

  it("3. DashboardHeader.tsx and TransactionCopilotPanel.tsx trigger Command Palette", () => {
    const headerPath = path.join(frontendRoot, "src/components/layout/DashboardHeader.tsx");
    const copilotPath = path.join(frontendRoot, "src/components/copilot/TransactionCopilotPanel.tsx");

    const headerContent = fs.readFileSync(headerPath, "utf-8");
    assert.ok(headerContent.includes("openCommandPalette"), "DashboardHeader should import and call openCommandPalette");
    assert.ok(headerContent.includes("header-command-palette-trigger"), "DashboardHeader should have command palette trigger button");

    const copilotContent = fs.readFileSync(copilotPath, "utf-8");
    assert.ok(copilotContent.includes("openCommandPalette"), "TransactionCopilotPanel should import openCommandPalette");
    assert.ok(copilotContent.includes("copilot-command-palette-btn"), "TransactionCopilotPanel should render command palette trigger");
  });

  it("4. NegotiationScriptBox.tsx implements complete Automated Negotiation Dossier", () => {
    const dossierPath = path.join(frontendRoot, "src/components/copilot/NegotiationScriptBox.tsx");
    assert.ok(fs.existsSync(dossierPath), "NegotiationScriptBox.tsx must exist");

    const content = fs.readFileSync(dossierPath, "utf-8");

    // Multi-Tone generation
    assert.ok(content.includes("Formal Legal Demand"), "Must support Formal Legal Demand tone");
    assert.ok(content.includes("Executive Memo") || content.includes("Executive Pre-Signing"), "Must support Executive Memo tone");
    assert.ok(content.includes("RERA Section 18"), "Must support RERA Section 18 tone");

    // Itemized grounds citing exact page numbers and clauses
    assert.ok(content.includes("Clause 14 & 19"), "Must cite Clause 14 & 19");
    assert.ok(content.includes("Clause 8"), "Must cite Clause 8 (Earnest Money)");
    assert.ok(content.includes("Schedule C vs Brochure"), "Must cite Area variance");
    assert.ok(content.includes("Clause 22"), "Must cite Clause 22 (Alterations)");
    assert.ok(content.includes("pageNumber") || content.includes("Page"), "Must cite Page numbers");

    // Statutory citations
    assert.ok(content.includes("Section 18 & Section 19(7)"), "Must cite Section 18 & 19(7)");
    assert.ok(content.includes("Section 13(1)"), "Must cite Section 13(1)");
    assert.ok(content.includes("Section 2(k)"), "Must cite Section 2(k)");
    assert.ok(content.includes("Section 14(2)"), "Must cite Section 14(2)");

    // Interactive Actions: Copy, Export, Print
    assert.ok(content.includes("handleCopy"), "Must implement 1-click clipboard copy");
    assert.ok(content.includes("handleDownload"), "Must implement download legal text");
    assert.ok(content.includes("handlePrint"), "Must implement print functionality");
  });

  it("5. TransactionCommandCenter.tsx integrates Demand Notice action and Dossier section", () => {
    const cmdCenterPath = path.join(frontendRoot, "src/components/copilot/TransactionCommandCenter.tsx");
    const content = fs.readFileSync(cmdCenterPath, "utf-8");

    assert.ok(content.includes("data-testid=\"generate-demand-notice-btn\""), "Must have Demand Notice button in hero");
    assert.ok(content.includes("NegotiationScriptBox"), "Must import and render NegotiationScriptBox");
    assert.ok(content.includes("negotiation-dossier-section"), "Must have negotiation dossier section");
    assert.ok(content.includes("open-negotiation-dossier"), "Must listen to open-negotiation-dossier event");
  });

  it("6. DashboardLayout.tsx globally mounts CommandPalette and ToastContainer", () => {
    const layoutPath = path.join(frontendRoot, "src/app/dashboard/layout.tsx");
    const content = fs.readFileSync(layoutPath, "utf-8");

    assert.ok(content.includes("CommandPalette"), "DashboardLayout must mount CommandPalette");
    assert.ok(content.includes("ToastContainer"), "DashboardLayout must mount ToastContainer");
  });

  it("7. Toast notification store and container provide accessible micro-interactions", () => {
    const toastStorePath = path.join(frontendRoot, "src/lib/toastStore.ts");
    const toastContainerPath = path.join(frontendRoot, "src/components/ui/ToastContainer.tsx");

    assert.ok(fs.existsSync(toastStorePath), "toastStore.ts must exist");
    assert.ok(fs.existsSync(toastContainerPath), "ToastContainer.tsx must exist");

    const storeContent = fs.readFileSync(toastStorePath, "utf-8");
    assert.ok(storeContent.includes("showToast"), "Must export showToast");
    assert.ok(storeContent.includes("dismissToast"), "Must export dismissToast");
    assert.ok(storeContent.includes("useToast"), "Must export useToast");

    const containerContent = fs.readFileSync(toastContainerPath, "utf-8");
    assert.ok(containerContent.includes("aria-live=\"polite\""), "Must have accessible polite live region");
    assert.ok(containerContent.includes("role=\"alert\""), "Must have role alert for toast items");
  });
});

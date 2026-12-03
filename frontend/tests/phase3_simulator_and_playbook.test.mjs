import { test, describe } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "..");

describe("Phase 3: Financial Exposure Simulator & Statutory Playbook Engine Tests", () => {
  test("1. playbookStore.ts defines default rules, calculation engine, and INR currency formatter", () => {
    const storePath = path.join(frontendRoot, "src", "lib", "playbookStore.ts");
    assert.ok(fs.existsSync(storePath), "playbookStore.ts must exist");
    const content = fs.readFileSync(storePath, "utf-8");

    assert.ok(content.includes("DEFAULT_PLAYBOOK_RULES"), "Must export DEFAULT_PLAYBOOK_RULES");
    assert.ok(content.includes("rule-earnest-cap"), "Must include rule-earnest-cap");
    assert.ok(content.includes("rule-interest-parity"), "Must include rule-interest-parity");
    assert.ok(content.includes("rule-carpet-pricing"), "Must include rule-carpet-pricing");
    assert.ok(content.includes("calculateAdjustedHealthScore"), "Must export calculateAdjustedHealthScore");
    assert.ok(content.includes("formatINR"), "Must export formatINR");
  });

  test("2. FinancialExposureCard implements interactive delay & consideration sliders with real-time RERA calculation", () => {
    const finPath = path.join(frontendRoot, "src", "components", "copilot", "FinancialExposureCard.tsx");
    assert.ok(fs.existsSync(finPath), "FinancialExposureCard.tsx must exist");
    const content = fs.readFileSync(finPath, "utf-8");

    assert.ok(content.includes("delayMonths"), "Must manage delayMonths slider state");
    assert.ok(content.includes("setDelayMonths"), "Must provide setDelayMonths state updater");
    assert.ok(content.includes("consideration"), "Must manage consideration slider state");
    assert.ok(content.includes("annualRERAInterestRate") || content.includes("monthlyRERAStatutoryPayout"), "Must compute statutory RERA payout");
    assert.ok(content.includes("asymmetryGap"), "Must compute asymmetry gap");
    assert.ok(content.includes("const fin = financial ||"), "Must safely guard financial input");
    assert.ok(content.includes("fin.totalFinancialAtRiskFormatted"), "Must retain totalFinancialAtRiskFormatted for safety tests");
  });

  test("3. QuantifiedImpactCard implements interactive delay simulation and net financial harm calculations", () => {
    const quantPath = path.join(frontendRoot, "src", "components", "copilot", "QuantifiedImpactCard.tsx");
    assert.ok(fs.existsSync(quantPath), "QuantifiedImpactCard.tsx must exist");
    const content = fs.readFileSync(quantPath, "utf-8");

    assert.ok(content.includes("delayMonths"), "Must track delayMonths");
    assert.ok(content.includes("totalContractPayout"), "Must compute totalContractPayout");
    assert.ok(content.includes("totalRERAPayout"), "Must compute totalRERAPayout");
    assert.ok(content.includes("asymmetryGap"), "Must compute asymmetryGap");
  });

  test("4. PlaybookRulesChecklist component exists and provides interactive rule toggling and score feedback", () => {
    const checklistPath = path.join(frontendRoot, "src", "components", "playbook", "PlaybookRulesChecklist.tsx");
    assert.ok(fs.existsSync(checklistPath), "PlaybookRulesChecklist.tsx must exist");
    const content = fs.readFileSync(checklistPath, "utf-8");

    assert.ok(content.includes("usePlaybook"), "Must consume usePlaybook hook");
    assert.ok(content.includes("toggleRule"), "Must call toggleRule on click");
    assert.ok(content.includes("Playbook Health Score"), "Must render dynamic health score indicator");
  });

  test("5. Settings page and Transaction Command Center integrate PlaybookRulesChecklist", () => {
    const settingsPath = path.join(frontendRoot, "src", "app", "dashboard", "settings", "page.tsx");
    const settingsContent = fs.readFileSync(settingsPath, "utf-8");
    assert.ok(settingsContent.includes("PlaybookRulesChecklist"), "Settings page must import PlaybookRulesChecklist");
    assert.ok(settingsContent.includes("<PlaybookRulesChecklist"), "Settings page must render PlaybookRulesChecklist");

    const cmdPath = path.join(frontendRoot, "src", "components", "copilot", "TransactionCommandCenter.tsx");
    const cmdContent = fs.readFileSync(cmdPath, "utf-8");
    assert.ok(cmdContent.includes("PlaybookRulesChecklist"), "TransactionCommandCenter must import PlaybookRulesChecklist");
    assert.ok(cmdContent.includes("<PlaybookRulesChecklist"), "TransactionCommandCenter must render PlaybookRulesChecklist");

    const txPath = path.join(frontendRoot, "src", "app", "dashboard", "transactions", "[id]", "page.tsx");
    const txContent = fs.readFileSync(txPath, "utf-8");
    assert.ok(txContent.includes("usePlaybook"), "Transaction page must import and use usePlaybook");
    assert.ok(txContent.includes("liveHealthScore"), "Transaction page must use liveHealthScore");
    assert.ok(txContent.includes("TransactionHealthScore"), "Transaction page must render TransactionHealthScore");
  });
});

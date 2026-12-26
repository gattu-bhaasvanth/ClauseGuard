import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, "../../frontend");

describe("DashboardHeader Clean Navigation Tests", () => {
  const headerPath = path.join(frontendRoot, "src/components/layout/DashboardHeader.tsx");

  it("1. DashboardHeader renders search command bar and New Transaction CTA without clutter", () => {
    assert.ok(fs.existsSync(headerPath), "DashboardHeader.tsx must exist");
    const content = fs.readFileSync(headerPath, "utf-8");

    assert.ok(
      content.includes('data-testid="header-command-palette-trigger"'),
      "Header must include Command Palette search trigger"
    );
    assert.ok(
      content.includes('href="/dashboard/transactions/new"') && content.includes("New Transaction"),
      "Header must include + New Transaction button"
    );

    // Static avatar & empty notification bell clutter removed
    assert.ok(!content.includes(">BG<"), "Header must not render static BG avatar badge");
    assert.ok(!content.includes("alerts-bell-button"), "Header must not render unused notification bell");
  });
});

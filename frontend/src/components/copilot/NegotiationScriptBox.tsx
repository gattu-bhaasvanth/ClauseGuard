"use client";

import React, { useState, useMemo } from "react";
import {
  Copy,
  Check,
  MessageSquareCode,
  FileText,
  Scale,
  Download,
  Printer,
  ChevronDown,
  Sparkles,
  ShieldAlert,
  Building,
  User,
  Calendar,
  CheckSquare,
  Square,
} from "lucide-react";
import { showToast } from "@/lib/toastStore";

export interface HighFindingItem {
  id: string;
  clauseNumber: string;
  clauseTitle: string;
  documentName: string;
  pageNumber: string | number;
  issueSummary: string;
  statutoryCitation: string;
  financialImpact?: string;
  proposedRider: string;
}

export interface DiscrepancyItem {
  id: string;
  title: string;
  docA: string;
  docB: string;
  issue: string;
  statutoryCitation: string;
}

export interface NegotiationDossierData {
  bundleId?: string;
  projectName?: string;
  unitNumber?: string;
  developerName?: string;
  buyerName?: string;
  totalConsideration?: string;
  findings?: HighFindingItem[];
  discrepancies?: DiscrepancyItem[];
}

interface NegotiationScriptBoxProps {
  script?: string;
  dossierData?: NegotiationDossierData;
  onClose?: () => void;
  isModal?: boolean;
}

const DEFAULT_FINDINGS: HighFindingItem[] = [
  {
    id: "f-01",
    clauseNumber: "Clause 14 & 19",
    clauseTitle: "Asymmetric Delay Compensation & Late Interest",
    documentName: "Agreement for Sale",
    pageNumber: 18,
    issueSummary:
      "Developer pays nominal ₹5/sq.ft/month (~2% p.a.) for delayed possession, while penalizing Buyer at 18% compound annual interest for payment delays.",
    statutoryCitation:
      "Section 18 & Section 19(7) of Real Estate (Regulation and Development) Act, 2016 (SBI MCLR + 2% Parity Rule)",
    financialImpact: "₹6,75,000+ uncompensated annual risk per year of delay",
    proposedRider:
      "The Developer and Allottee hereby agree that in the event of delay in project completion or late payment, the compensation rate shall be equal and bilateral, fixed strictly at SBI MCLR + 2.0% per annum.",
  },
  {
    id: "f-02",
    clauseNumber: "Clause 8",
    clauseTitle: "Excessive Earnest Money Forfeiture",
    documentName: "Agreement for Sale",
    pageNumber: 12,
    issueSummary:
      "Contract authorizes developer to forfeit 20% of total consideration (₹29,00,000) upon cancellation by allottee.",
    statutoryCitation:
      "Section 13(1) of RERA Act, 2016 (Statutory advance/earnest money strictly capped at 10%)",
    financialImpact: "₹14,50,000 excess buyer capital at unilateral forfeiture risk",
    proposedRider:
      "In the event of cancellation, the Developer's maximum permissible deduction shall not exceed 10% of total basic consideration, with remaining funds refunded within 45 days.",
  },
  {
    id: "f-03",
    clauseNumber: "Schedule C vs Brochure",
    clauseTitle: "Super-Built-Up vs RERA Carpet Area Variance",
    documentName: "Agreement for Sale & Marketing Brochure",
    pageNumber: "Sch. C & p. 4",
    issueSummary:
      "Contract charges consideration based on 1,850 sq.ft Super Built-Up Area, whereas RERA Certificate mandates 1,210 sq.ft actual Carpet Area (640 sq.ft unaccounted loading).",
    statutoryCitation:
      "Section 2(k) & Section 4(2)(h) of RERA Act, 2016 (Mandatory sale solely on RERA Carpet Area)",
    financialImpact: "Unaccounted loading risk of 34.6% on total consideration",
    proposedRider:
      "The total consideration shall be determined strictly based upon the RERA Carpet Area of 1,210 sq.ft at the mutually verified rate, with zero super-built-up loading.",
  },
  {
    id: "f-04",
    clauseNumber: "Clause 22 & Annexure D",
    clauseTitle: "Unilateral Floor Plan Alterations & Uncompensated Grace Period",
    documentName: "Agreement for Sale",
    pageNumber: 26,
    issueSummary:
      "Developer retains unilateral discretion to alter layout plans, specifications, and claim a 6-month grace period without delay compensation.",
    statutoryCitation:
      "Section 14(2) of RERA Act, 2016 (Requires prior written consent of at least two-thirds of allottees)",
    financialImpact: "Uncontrolled specification risk and handover deferral",
    proposedRider:
      "No structural alteration, layout modification, or specification downgrade shall occur without prior written consent of 2/3 of allottees per RERA Section 14(2). Grace period must carry statutory interest.",
  },
];

export const NegotiationScriptBox: React.FC<NegotiationScriptBoxProps> = ({
  script,
  dossierData,
  onClose,
  isModal = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"notice" | "summary" | "rider">("notice");
  const [tone, setTone] = useState<"legal" | "executive" | "rera">("legal");

  // Editable notice fields
  const [buyerName, setBuyerName] = useState(dossierData?.buyerName || "Arun Sharma");
  const [developerName, setDeveloperName] = useState(
    dossierData?.developerName || "SkyView Infra Projects Pvt Ltd"
  );
  const [unitNumber, setUnitNumber] = useState(
    dossierData?.unitNumber ? `${dossierData.unitNumber}, SkyView Tower B` : "Unit A-1204, Tower B, SkyView Heights"
  );
  const [totalPrice, setTotalPrice] = useState(
    dossierData?.totalConsideration || "₹1,45,00,000"
  );

  // Findings selection state
  const findingsList = dossierData?.findings || DEFAULT_FINDINGS;
  const [selectedFindingIds, setSelectedFindingIds] = useState<string[]>(
    findingsList.map((f) => f.id)
  );

  const toggleFinding = (id: string) => {
    setSelectedFindingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeFindings = useMemo(
    () => findingsList.filter((f) => selectedFindingIds.includes(f.id)),
    [findingsList, selectedFindingIds]
  );

  // Generate Notice Text based on selected tone
  const generatedNoticeText = useMemo(() => {
    const today = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    if (tone === "executive") {
      return `PRE-SIGNING CONTRACTUAL REVISION MEMORANDUM

DATE: ${today}
TO: Management & Sales Directorate, ${developerName}
FROM: ${buyerName} (Prospective Allottee)
RE: Proposed Revisions for ${unitNumber} (Total Value: ${totalPrice})

Dear Sir/Madam,

Thank you for providing the transaction documents for ${unitNumber}. Prior to executing the registered Agreement for Sale, our independent statutory review identified several key clauses requiring bilateral alignment with RERA standards:

${activeFindings
  .map(
    (f, idx) =>
      `${idx + 1}. ${f.clauseTitle.toUpperCase()} (${f.documentName}, ${f.clauseNumber}, Page ${f.pageNumber})
   • Current Inconsistency: ${f.issueSummary}
   • Statutory Rule: ${f.statutoryCitation}
   • Proposed Revision Rider:
     "${f.proposedRider}"`
  )
  .join("\n\n")}

NEXT STEPS:
We remain committed to executing this transaction expeditiously once these standard bilateral parity amendments are integrated into the execution draft addendum.

Sincerely,
${buyerName}
Allottee / Purchaser`;
    }

    if (tone === "rera") {
      return `FORMAL STATUTORY GRIEVANCE NOTICE
UNDER SECTION 18 & SECTION 31 OF REAL ESTATE (REGULATION AND DEVELOPMENT) ACT, 2016

DATE: ${today}
BY REGISTERED POST / ELECTRONIC TRANSMISSION

TO:
The Board of Directors,
${developerName}

FROM:
${buyerName}
Allottee of ${unitNumber}
Total Consideration: ${totalPrice}

SUBJECT: FORMAL NOTICE OF STATUTORY NON-COMPLIANCE IN BUILDER-BUYER AGREEMENT AND DEMAND FOR CONFORMING AMENDMENT PRIOR TO STATUTORY RERA ESCALATION

Sir/Madam,

Please take notice that the undersigned Allottee has conducted a statutory scrutiny of the draft Builder-Buyer Agreement tendered for ${unitNumber}. The agreement contains clauses in direct violation of the Real Estate (Regulation and Development) Act, 2016, and binding Supreme Court precedents (including Pioneer Urban Land & Infrastructure Ltd. v. Govindan Raghavan):

ITEMIZED GROUNDS OF STATUTORY VIOLATION:

${activeFindings
  .map(
    (f, idx) =>
      `ITEM ${idx + 1}: ${f.clauseTitle.toUpperCase()}
Document: ${f.documentName} | Reference: ${f.clauseNumber} | Page: ${f.pageNumber}
• Factual Breach: ${f.issueSummary}
• Statutory Violation: ${f.statutoryCitation}
• Required Remediation:
  "${f.proposedRider}"`
  )
  .join("\n\n")}

DEMAND FOR RELIEF:
You are hereby called upon to furnish a conforming bilateral Addendum within fifteen (15) days of receipt of this notice. Failure to rectify these one-sided conditions will compel the undersigned to initiate formal proceedings before the Real Estate Regulatory Authority under Section 31 of RERA 2016.

Yours faithfully,

${buyerName}
Allottee`;
    }

    // Default: Formal Legal Demand Notice
    return `LEGAL DEMAND & STATUTORY COUNTER-REDLINE NOTICE

DATE: ${today}

TO:
Legal Department & Conveyance Division,
${developerName}

FROM:
${buyerName} (Allottee)
Subject Property: ${unitNumber}
Total Consideration: ${totalPrice}

SUBJECT: DEMAND FOR BILATERAL RERA AMENDMENTS AND REDLINE RIDERS TO THE AGREEMENT FOR SALE

Dear Counsel / Legal Team,

In connection with the execution of the Agreement for Sale for ${unitNumber}, this formal communication conveys our non-negotiable legal redlines to resolve material asymmetries and ensure full compliance with the Real Estate (Regulation and Development) Act, 2016 (RERA).

As affirmed by the Hon'ble Supreme Court of India, standardized one-sided clauses that penalize purchasers while shielding promoters constitute unfair trade practices and are legally unenforceable.

We specifically demand the following amendments to be incorporated via a stamped Bilateral Addendum:

${activeFindings
  .map(
    (f, idx) =>
      `----------------------------------------------------------------------
SECTION ${idx + 1}: ${f.clauseTitle.toUpperCase()}
Reference: ${f.documentName}, ${f.clauseNumber} (Page ${f.pageNumber})
Financial Exposure: ${f.financialImpact || "Substantial uncompensated liability"}

CURRENT SKEWED CLAUSE:
${f.issueSummary}

STATUTORY BENCHMARK:
${f.statutoryCitation}

MANDATORY COUNTER-RIDER LANGUAGE:
"${f.proposedRider}"`
  )
  .join("\n\n")}
----------------------------------------------------------------------

REMEDIATION TIMELINE:
Please provide the revised execution draft reflecting the above riders within seven (7) business days to enable timely execution and registration.

Respectfully submitted,

____________________________
${buyerName}
Allottee / Purchaser`;
  }, [activeFindings, buyerName, developerName, tone, totalPrice, unitNumber]);

  const handleCopy = () => {
    const textToCopy =
      activeTab === "rider"
        ? script || activeFindings.map((f) => f.proposedRider).join("\n\n")
        : generatedNoticeText;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast({
      title: "Copied to Clipboard",
      message: "Formal Developer Demand Notice ready to paste into email or document.",
      type: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([generatedNoticeText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `ClauseGuard_Developer_Demand_Notice_${buyerName.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showToast({
      title: "Dossier Downloaded",
      message: "Exported legal demand notice as .txt file.",
      type: "info",
    });
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Developer Demand Notice — ${buyerName}</title>
          <style>
            body { font-family: monospace, sans-serif; font-size: 13px; line-height: 1.6; padding: 40px; color: #111; }
            pre { white-space: pre-wrap; word-wrap: break-word; }
          </style>
        </head>
        <body>
          <pre>${generatedNoticeText}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // If simple script is passed and no detailed dossier requested, render lightweight box with upgrade toggle
  if (script && !dossierData && activeTab === "rider") {
    return (
      <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
            <MessageSquareCode className="w-4 h-4 text-[#14532D]" />
            <span>Recommended Builder Amendment Language:</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("notice")}
              className="text-[11px] text-[#14532D] font-semibold hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Full Demand Dossier</span>
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#14532D] transition-colors px-2 py-1 rounded bg-[#F4F2EC] hover:bg-[#EDEAE2] border border-[#E7E5DF]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span className="text-[#15803D]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Language</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs font-mono text-[#1C1917] leading-relaxed whitespace-pre-wrap select-all">
          {script}
        </div>
        <p className="text-[11px] text-[#57534E]">
          Submit this specific draft rider clause to the developer or your conveyance attorney to request pre-signing revision.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-[#E7E5DF] shadow-paper-lift overflow-hidden flex flex-col">
      {/* Dossier Header */}
      <div className="p-5 border-b border-[#E7E5DF] bg-[#F9F8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-semibold uppercase tracking-wider">
              Automated Negotiation Dossier
            </span>
            <span className="text-xs text-[#78716C] font-mono">
              RERA Compliant Redline
            </span>
          </div>
          <h3 className="text-base font-bold text-[#1C1917] flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#14532D]" />
            <span>Developer Demand &amp; Statutory Redline Notice</span>
          </h3>
          <p className="text-xs text-[#57534E] mt-0.5">
            Auto-compiled legal communication citing exact clause numbers, page references, and RERA sections.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold text-xs transition-all active:scale-95 shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Full Notice</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F4F2EC] text-[#1C1917] border border-[#E7E5DF] text-xs font-medium transition-all"
            title="Download text file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export .txt</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F4F2EC] text-[#1C1917] border border-[#E7E5DF] text-xs font-medium transition-all"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="text-[#57534E] hover:text-[#1C1917] p-1.5 rounded-lg hover:bg-[#F4F2EC] ml-1"
              aria-label="Close"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Control Strip: Tone Switcher & Customizer */}
      <div className="p-4 border-b border-[#E7E5DF] bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tone Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#57534E] font-medium mr-1">Tone:</span>
          <div className="inline-flex p-1 rounded-xl bg-[#F4F2EC] border border-[#E7E5DF] text-xs font-medium">
            <button
              onClick={() => setTone("legal")}
              className={`px-3 py-1 rounded-lg transition-all ${
                tone === "legal"
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              Formal Legal Demand
            </button>
            <button
              onClick={() => setTone("executive")}
              className={`px-3 py-1 rounded-lg transition-all ${
                tone === "executive"
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              Executive Memo
            </button>
            <button
              onClick={() => setTone("rera")}
              className={`px-3 py-1 rounded-lg transition-all ${
                tone === "rera"
                  ? "bg-[#14532D] text-white shadow-sm"
                  : "text-[#57534E] hover:text-[#1C1917]"
              }`}
            >
              RERA Section 18 Notice
            </button>
          </div>
        </div>

        {/* Tab format */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("notice")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "notice"
                ? "bg-[#F0FDF4] text-[#14532D] border border-[#BBF7D0]"
                : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            Full Legal Demand ({activeFindings.length} Items)
          </button>
          <button
            onClick={() => setActiveTab("rider")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "rider"
                ? "bg-[#F0FDF4] text-[#14532D] border border-[#BBF7D0]"
                : "text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            Proposed Riders Only
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E7E5DF]">
        {/* Left Column: Scope Customizer & Item Checklist */}
        <div className="p-4 space-y-4 bg-[#F9F8F5]">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#14532D]" />
              <span>Dossier Parties &amp; Scope</span>
            </h4>
            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[11px] text-[#78716C] block mb-0.5">Purchaser / Allottee:</label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full bg-white border border-[#E7E5DF] rounded-lg px-2.5 py-1.5 text-[#1C1917] focus:outline-none focus:border-[#14532D] text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#78716C] block mb-0.5">Developer Entity:</label>
                <input
                  type="text"
                  value={developerName}
                  onChange={(e) => setDeveloperName(e.target.value)}
                  className="w-full bg-white border border-[#E7E5DF] rounded-lg px-2.5 py-1.5 text-[#1C1917] focus:outline-none focus:border-[#14532D] text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#78716C] block mb-0.5">Unit Reference:</label>
                <input
                  type="text"
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(e.target.value)}
                  className="w-full bg-white border border-[#E7E5DF] rounded-lg px-2.5 py-1.5 text-[#1C1917] focus:outline-none focus:border-[#14532D] text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-[#14532D]" />
                <span>Included Statutory Grounds ({activeFindings.length})</span>
              </h4>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {findingsList.map((finding) => {
                const isChecked = selectedFindingIds.includes(finding.id);
                return (
                  <div
                    key={finding.id}
                    onClick={() => toggleFinding(finding.id)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isChecked
                        ? "bg-white border-[#BBF7D0] text-[#1C1917] shadow-sm"
                        : "bg-[#F4F2EC]/60 border-[#E7E5DF] text-[#78716C] opacity-65"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-[#14532D] flex-shrink-0">
                        {isChecked ? (
                          <CheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-[#A8A29E]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#1C1917] truncate">
                          {finding.clauseTitle}
                        </div>
                        <div className="text-[10px] text-[#57534E] font-mono mt-0.5">
                          {finding.clauseNumber} • Page {finding.pageNumber}
                        </div>
                        <div className="text-[10px] text-[#15803D] font-mono mt-0.5 font-medium">
                          {finding.statutoryCitation.split("(")[0]}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Formatted Legal Paper Preview Canvas */}
        <div className="lg:col-span-2 p-5 bg-[#F4F2EC]/55">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-[#57534E] flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-[#14532D]" />
              <span>Live Generated Legal Document Preview</span>
            </span>
            <span className="text-[11px] font-mono text-[#78716C]">
              {generatedNoticeText.length} characters • {generatedNoticeText.split(/\s+/).length} words
            </span>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#E7E5DF] font-mono text-xs text-[#1C1917] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto select-all shadow-paper border-l-4 border-l-[#14532D]">
            {activeTab === "rider"
              ? script ||
                activeFindings
                  .map(
                    (f, idx) =>
                      `RIDER ${idx + 1} (${f.clauseNumber} - ${f.clauseTitle}):\n"${f.proposedRider}"`
                  )
                  .join("\n\n")
              : generatedNoticeText}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-[#57534E]">
            <span className="flex items-center gap-1.5 text-[#15803D] font-mono font-medium">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Grounded in Supreme Court Precedents &amp; RERA 2016</span>
            </span>
            <span>Click canvas to select all • Ready to email or serve</span>
          </div>
        </div>
      </div>
    </div>
  );
};

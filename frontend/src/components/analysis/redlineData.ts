import { ClauseItem } from "@/types/transaction";

export type RedlinePosture =
  | "Strict RERA Statutory"
  | "Balanced Compromise"
  | "Buyer-Protective";

export interface RedlineOption {
  posture: RedlinePosture;
  title: string;
  statutoryGrounding: string;
  keyChanges: string[];
  counterDraft: string;
  diffOriginal: string;
  diffReplacement: string;
}

export interface ClauseRedlineData {
  clauseId: string;
  clauseNumber: string;
  originalWording: string;
  options: Record<RedlinePosture, RedlineOption>;
}

export interface CrossDocumentDiscrepancy {
  id: "carpet-area" | "possession-date" | "earnest-money";
  title: string;
  category: string;
  severity: "HIGH" | "CRITICAL" | "MEDIUM";
  metric: string;
  docA: {
    name: string;
    page: number;
    type: string;
    excerpt: string;
    highlight: string;
  };
  docB: {
    name: string;
    page: number;
    clauseNumber?: string;
    type: string;
    excerpt: string;
    highlight: string;
  };
  conflictAnalysis: string;
  reraRemedy: string;
  relatedClauseId: string;
}

export const CROSS_DOCUMENT_DISCREPANCIES: CrossDocumentDiscrepancy[] = [
  {
    id: "carpet-area",
    title: "Carpet Area Variance & Measurement Deficit",
    category: "Property Dimensions",
    severity: "HIGH",
    metric: "-70 sq.ft (-4.8%) Deficit",
    docA: {
      name: "SkyView_Premium_Brochure_Phase2.pdf",
      page: 4,
      type: "Marketing Brochure / Sales Collateral",
      excerpt:
        "Type 3BHK Elite Residence: Carpet Area: 1450 sq.ft (134.7 sq.m) | Super Built-up: 1820 sq.ft. Includes expansive 80 sq.ft double-height sundeck balcony with unobstructed golf course views.",
      highlight: "1450 sq.ft (134.7 sq.m)",
    },
    docB: {
      name: "Builder_Buyer_Agreement_SkyView_A1204.pdf",
      page: 12,
      clauseNumber: "Clause 4.1",
      type: "Binding Agreement for Sale",
      excerpt:
        "The Allottee agrees that the Apartment has a RERA Carpet Area of 1,380 sq. ft. (128.20 sq. m.). The Promoter reserves the right to make architectural adjustments resulting in up to ±3% variation in carpet area without alteration to the agreed Total Consideration.",
      highlight: "1,380 sq. ft. (128.20 sq. m.) [with ±3% unilateral variance]",
    },
    conflictAnalysis:
      "Net shortfall of 70 sq.ft (-4.8%) between marketing representation and binding contract. With the ±3% unilateral adjustment clause, actual handover carpet area could legally drop to 1,338.6 sq.ft (a 111.4 sq.ft net shortfall vs brochure).",
    reraRemedy:
      "Under RERA Section 12, allottees are entitled to compensation or full refund with interest if aggrieved by false or misleading marketing representations. Section 14(2) bars alterations without 2/3 allottee consent.",
    relatedClauseId: "cls-03",
  },
  {
    id: "possession-date",
    title: "Promised Possession Date Postponement",
    category: "Possession Handover",
    severity: "HIGH",
    metric: "+6 Months Delay + 180-Day Grace",
    docA: {
      name: "Allotment_Letter_Signed_A1204.pdf",
      page: 2,
      type: "Signed Allotment Letter",
      excerpt:
        "Target possession and handover of Unit A-1204 is projected for 30th June 2027 upon completion of architectural finishes and MEP installations.",
      highlight: "30th June 2027",
    },
    docB: {
      name: "Builder_Buyer_Agreement_SkyView_A1204.pdf",
      page: 19,
      clauseNumber: "Clause 11.2",
      type: "Binding Agreement for Sale",
      excerpt:
        "The Promoter proposes to complete construction of the Apartment by 31st December 2027. The Promoter shall be entitled to an unconditional grace period of one hundred eighty (180) days thereafter.",
      highlight: "31st December 2027 + 180-day grace period (Effective 30th June 2028)",
    },
    conflictAnalysis:
      "Contractual handover date was unilaterally postponed by 6 months in the agreement, plus an added 180-day grace period, shifting developer liability by a full 12 months (30 June 2027 ➔ 30 June 2028).",
    reraRemedy:
      "Under RERA Section 18(1) and Supreme Court ruling in Pioneer Urban v. Govindan Raghavan, unilateral extension clauses without reciprocal interest compensation are declared unfair trade practices.",
    relatedClauseId: "cls-01",
  },
  {
    id: "earnest-money",
    title: "Earnest Money Forfeiture Excess",
    category: "Cancellation & Forfeiture",
    severity: "CRITICAL",
    metric: "2x Statutory Cap (₹28.5L vs ₹14.25L)",
    docA: {
      name: "Standard_RERA_Model_Agreement.pdf",
      page: 14,
      type: "Statutory Model Agreement & Supreme Court Benchmark",
      excerpt:
        "In case of default or cancellation by the Allottee, the Promoter may forfeit earnest money not exceeding ten percent (10%) of the Total Consideration, and shall refund the remaining sums within 45 days.",
      highlight: "Capped at 10% maximum (₹14.25 Lakhs) with 45-day refund guarantee",
    },
    docB: {
      name: "Builder_Buyer_Agreement_SkyView_A1204.pdf",
      page: 22,
      clauseNumber: "Clause 14.1",
      type: "Binding Agreement for Sale",
      excerpt:
        "In case of cancellation or termination of this Agreement by the Allottee, the Promoter shall forfeit twenty percent (20%) of the Total Consideration along with brokerage and taxes as liquidated damages.",
      highlight: "Forfeiture of 20% (₹28.50 Lakhs) + brokerage + non-refundable tax retention",
    },
    conflictAnalysis:
      "Developer's forfeiture penalty is double the statutory standard (₹28.5 Lakhs vs ₹14.25 Lakhs), exposing buyer to substantial capital destruction if personal financing or health emergencies occur.",
    reraRemedy:
      "Supreme Court in Kailash Nath Associates v. DDA and Haryana RERA Rules Rule 11 hold that forfeiture beyond genuine pre-estimated loss is penal and unlawful. Maximum permissible earnest money is 10%.",
    relatedClauseId: "cls-04",
  },
];

export const REDLINE_CATALOG: Record<string, ClauseRedlineData> = {
  "cls-01": {
    clauseId: "cls-01",
    clauseNumber: "Clause 8.2",
    originalWording:
      "In the event of delay in offering possession of the Apartment beyond the agreed date and grace period of 180 days, the Promoter shall pay compensation at the rate of Rs. 5/- (Rupees Five only) per sq. ft. of super area per month for the period of delay. Such compensation shall be adjusted against dues payable at possession.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "Statutory Reciprocal Delay Interest (RERA §18)",
        statutoryGrounding:
          "Section 18(1) of the Real Estate (Regulation and Development) Act, 2016 and Rule 15 of Haryana Real Estate Rules, 2017.",
        keyChanges: [
          "Replaces nominal ₹5/sq.ft (~2.4% p.a.) with statutory reciprocal interest equal to SBI highest MCLR + 2% per annum.",
          "Eliminates 180-day grace period; interest accrues monthly from scheduled completion date.",
          "Mandates monthly cash disbursement rather than post-dated possession adjustment.",
        ],
        counterDraft:
          "8.2. In the event of delay in offering possession of the Apartment beyond 31st December 2027, the Promoter shall be liable, pursuant to Section 18(1) of RERA, 2016 and Rule 15 of HRERA Rules, 2017, to pay interest to the Allottee at the statutory rate equal to the State Bank of India highest Marginal Cost of Funds Based Lending Rate (SBI MCLR) plus two percent (+2%) per annum for every month of delay until the handing over of lawful possession with Occupancy Certificate, payable on the 10th of each calendar month without grace period deductions.",
        diffOriginal:
          "pay compensation at the rate of Rs. 5/- (Rupees Five only) per sq. ft. of super area per month for the period of delay beyond the grace period of 180 days. Such compensation shall be adjusted against dues payable at possession.",
        diffReplacement:
          "pay interest to the Allottee at the statutory rate of SBI MCLR + 2% per annum (matching the rate charged under Clause 5.3) for every month of delay from 31st December 2027 until lawful possession, payable monthly in cash.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "Mutual Parity with 60-Day Cure Period",
        statutoryGrounding:
          "Haryana RERA Conciliation Standard Terms & Reciprocal Fairness Principles.",
        keyChanges: [
          "Caps grace period to a reasonable 60 calendar days.",
          "Fixes delay compensation at 10.5% per annum on total capital paid.",
          "Requires monthly bank transfer directly to Allottee escrow.",
        ],
        counterDraft:
          "8.2. If possession is delayed beyond 31st December 2027, a mutually agreed cure period of 60 days shall apply. Thereafter, the Promoter shall pay delay interest at 10.5% per annum on the total amounts received from the Allottee, disbursed on the 5th day of every calendar month until physical possession with Occupancy Certificate is tendered.",
        diffOriginal:
          "grace period of 180 days, the Promoter shall pay compensation at the rate of Rs. 5/- per sq. ft. per month... adjusted against dues payable at possession.",
        diffReplacement:
          "cure period of 60 days, the Promoter shall pay delay interest at 10.5% per annum on all amounts paid, disbursed on the 5th day of each month.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Liquidated Damages & Unconditional Exit Option",
        statutoryGrounding:
          "Consumer Protection Act 2019 & Supreme Court ruling in Pioneer Urban (2019).",
        keyChanges: [
          "Zero grace period: 31st December 2027 is strict contractual drop-dead date.",
          "12% per annum liquidated damages on total sale consideration.",
          "Unconditional right to cancel with 100% principal refund + 18% p.a. interest within 45 days.",
        ],
        counterDraft:
          "8.2. Handover by 31st December 2027 is strictly of the essence without grace period. For any delay, Promoter shall pay liquidated damages at 12% per annum on Total Consideration. If delay exceeds 90 days, Allottee reserves the absolute right to terminate and receive full refund with 18% p.a. interest within 45 days.",
        diffOriginal:
          "grace period of 180 days, the Promoter shall pay compensation at the rate of Rs. 5/- per sq. ft. ... adjusted against dues",
        diffReplacement:
          "without grace period, the Promoter shall pay liquidated damages at 12% p.a. on Total Consideration, with Allottee exit option at full refund + 18% interest.",
      },
    },
  },
  "cls-02": {
    clauseId: "cls-02",
    clauseNumber: "Clause 5.3",
    originalWording:
      "Time is of the essence. If the Allottee fails to pay any installment on or before the due date, the Allottee shall be liable to pay interest on delayed payment at the rate of 18% per annum compounded monthly from the due date until realization.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "Statutory Reciprocal Interest Cap (RERA §19(6))",
        statutoryGrounding:
          "Section 19(6) of RERA, 2016 and Rule 15 of Haryana Real Estate Rules, 2017.",
        keyChanges: [
          "Replaces 18% p.a. compounded monthly with SBI MCLR + 2% simple interest.",
          "Mandates strict 15-day formal written cure notice before interest accrues.",
          "Prohibits compounding of interest.",
        ],
        counterDraft:
          "5.3. If the Allottee fails to pay any installment by the due date, the Allottee shall pay interest on delayed payment at the statutory reciprocal rate prescribed under Section 19(6) of RERA, 2016 (SBI MCLR + 2% per annum simple interest, non-compounded), provided a 15-day formal written notice has been served by registered post.",
        diffOriginal:
          "interest on delayed payment at the rate of 18% per annum compounded monthly from the due date until realization.",
        diffReplacement:
          "interest at the statutory rate of SBI MCLR + 2% per annum simple interest (non-compounded), subject to a 15-day written cure notice.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "Reciprocal 10.25% Simple Interest with 10-Day Grace",
        statutoryGrounding:
          "Principles of Reciprocal Contractual Terms under Indian Contract Act §73.",
        keyChanges: [
          "10-day interest-free grace window for banking/remittance processing.",
          "Fixed simple interest of 10.25% p.a. exactly matching developer delay penalty.",
          "60-day maximum cure timeline prior to any adverse termination action.",
        ],
        counterDraft:
          "5.3. For installment delays exceeding a 10-day banking grace period, the Allottee shall pay simple interest at 10.25% per annum strictly matching the rate payable by Promoter under Clause 8.2, capped at a maximum of 60 days before any forfeiture notice.",
        diffOriginal:
          "18% per annum compounded monthly from the due date until realization.",
        diffReplacement:
          "simple interest at 10.25% per annum (matching developer delay interest) following a 10-day grace period, non-compounded.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Milestone-Contingent Payment & Base Rate Cap",
        statutoryGrounding:
          "Standard Banking & Construction-Linked Protocol.",
        keyChanges: [
          "Installments strictly contingent on certified architect milestone completion report.",
          "Interest capped at prevailing SBI Base Rate (max 8.5% p.a.).",
          "No penal interest if delay is due to developer's delay in providing NOC or bank tripartite.",
        ],
        counterDraft:
          "5.3. Installments are payable only upon receipt of independent architect milestone certification with site photos. Verified delays shall attract simple interest at prevailing SBI Base Rate (not exceeding 8.5% p.a.), with a mandatory 30-day cure period.",
        diffOriginal:
          "Allottee fails to pay any installment... 18% per annum compounded monthly from the due date until realization.",
        diffReplacement:
          "Installments contingent on architect certification; verified late payments attract simple interest at SBI Base Rate (max 8.5% p.a.) with 30-day cure window.",
      },
    },
  },
  "cls-03": {
    clauseId: "cls-03",
    clauseNumber: "Clause 4.1",
    originalWording:
      "The Allottee agrees that the Apartment has a RERA Carpet Area of 1,380 sq. ft. (128.20 sq. m.). The Promoter reserves the right to make architectural adjustments resulting in up to ±3% variation in carpet area without alteration to the agreed Total Consideration.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "Pro-Rata Carpet Area Price Adjustment (RERA §14(2))",
        statutoryGrounding:
          "Section 14(2) of RERA, 2016: Alteration in Sanctioned Plans and Carpet Area.",
        keyChanges: [
          "Mandates pro-rata refund if carpet area decreases upon joint measurement.",
          "Bars architectural variations without prior 2/3 allottee written consent.",
          "Requires joint architect survey prior to issuance of demand notice.",
        ],
        counterDraft:
          "4.1. The Apartment shall have a certified RERA Carpet Area of 1,380 sq. ft. Pursuant to Section 14(2) of RERA, 2016, no alteration shall be made without prior written consent. If final measurement shows any reduction in carpet area, the Total Consideration shall be refunded pro-rata at ₹10,326/- per sq.ft within 30 days of joint measurement.",
        diffOriginal:
          "reserves the right to make architectural adjustments resulting in up to ±3% variation in carpet area without alteration to the agreed Total Consideration.",
        diffReplacement:
          "shall not alter carpet area without Allottee consent. Any reduction in carpet area shall result in an immediate pro-rata refund at the agreed base rate per sq.ft.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "Tight ±1% Tolerance with Bilateral Adjustment",
        statutoryGrounding:
          "HARERA Standard Construction Tolerance Guidelines.",
        keyChanges: [
          "Tolerates minor construction variance capped at ±1% (max 13.8 sq.ft).",
          "Bilateral adjustment: reduction credited, increase billed only if within 1%.",
          "Joint physical measurement at time of pre-possession inspection.",
        ],
        counterDraft:
          "4.1. Construction variance is capped at ±1% maximum. In the event of any downward variance beyond 0.5%, Promoter shall credit Allottee pro-rata at ₹10,326/- per sq.ft. Any upward variance shall not exceed 1% and requires certified as-built drawings.",
        diffOriginal:
          "up to ±3% variation in carpet area without alteration to the agreed Total Consideration.",
        diffReplacement:
          "capped at ±1% maximum variance. Any downward variance shall be credited to Allottee pro-rata; upward variance capped at 1%.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Warranty of 1,450 sq.ft Brochure Area with Downward Penalty",
        statutoryGrounding:
          "RERA Section 12 (Truth in Advertising) & Consumer Forum Precedents.",
        keyChanges: [
          "Warrants minimum carpet area of 1,450 sq.ft as represented in official brochure.",
          "Any downward deficit attracts 1.5x pro-rata refund penalty.",
          "Developer bears 100% of costs if area is larger; zero upward surcharge to buyer.",
        ],
        counterDraft:
          "4.1. Promoter warrants minimum carpet area of 1,450 sq. ft. as promised in project brochure. Any downward variation shall entitle Allottee to 1.5x pro-rata compensation per sq.ft. The Promoter covenants that no additional charges shall ever be demanded for upward variations.",
        diffOriginal:
          "Apartment has a RERA Carpet Area of 1,380 sq. ft. ... Promoter reserves the right to make architectural adjustments resulting in up to ±3% variation ... without alteration to Total Consideration.",
        diffReplacement:
          "Promoter warrants 1,450 sq. ft. brochure carpet area. Any downward variance incurs 1.5x pro-rata compensation; zero surcharge for upward variance.",
      },
    },
  },
  "cls-04": {
    clauseId: "cls-04",
    clauseNumber: "Clause 14.1",
    originalWording:
      "In case of cancellation or termination of this Agreement by the Allottee, the Promoter shall forfeit twenty percent (20%) of the Total Consideration along with brokerage and taxes as liquidated damages.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "Statutory 10% Earnest Money Ceiling",
        statutoryGrounding:
          "Supreme Court in Kailash Nath Associates v. DDA and Haryana RERA Rules Rule 11.",
        keyChanges: [
          "Cuts forfeiture penalty in half: from 20% down to the statutory maximum of 10%.",
          "Mandates full refund of balance (90%+) within 45 days of termination notice.",
          "Prohibits deduction of brokerage or unvouched administrative fees.",
        ],
        counterDraft:
          "14.1. In accordance with Supreme Court precedents and RERA guidelines, the earnest money subject to forfeiture upon Allottee cancellation shall not exceed ten percent (10%) of Total Consideration. The entire remaining balance shall be refunded within forty-five (45) days without deductions for brokerage or unvouched charges.",
        diffOriginal:
          "forfeit twenty percent (20%) of the Total Consideration along with brokerage and taxes as liquidated damages.",
        diffReplacement:
          "forfeit earnest money not exceeding ten percent (10%) of Total Consideration, and shall refund the balance within 45 days with zero brokerage deductions.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "Staged Forfeiture (5% Early / 10% Later)",
        statutoryGrounding:
          "Commercial Equity & Staged Construction Risk Allocation.",
        keyChanges: [
          "5% forfeiture if cancelled prior to 10th floor slab completion.",
          "10% maximum forfeiture if cancelled at later stages.",
          "30-day refund remittance timeline.",
        ],
        counterDraft:
          "14.1. In the event of cancellation prior to casting of the 10th floor slab, forfeiture is limited to 5% of Total Consideration. Post-10th floor, forfeiture is capped at 10% maximum, with balance refund disbursed within 30 days of notice.",
        diffOriginal:
          "forfeit twenty percent (20%) of the Total Consideration along with brokerage and taxes as liquidated damages.",
        diffReplacement:
          "forfeit 5% of Total Consideration prior to 10th floor slab (10% maximum thereafter), with balance refund within 30 days.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Zero Forfeiture for Cause & ₹50K Administrative Cap",
        statutoryGrounding:
          "Consumer Protection Act 2019 Unfair Terms Doctrine.",
        keyChanges: [
          "Zero forfeiture if cancellation is due to developer delay, specification downgrade, or bank loan denial.",
          "Voluntary cancellation fee capped at nominal ₹50,000 administrative charge.",
          "Full refund within 21 days with 9% interest if developer in default.",
        ],
        counterDraft:
          "14.1. If cancellation occurs due to developer milestone delay, specification downgrade, or bank loan rejection, Promoter shall refund 100% of monies paid with 9% interest and zero forfeiture. For voluntary cancellation, forfeiture is capped at ₹50,000 only.",
        diffOriginal:
          "forfeit twenty percent (20%) of the Total Consideration along with brokerage and taxes as liquidated damages.",
        diffReplacement:
          "refund 100% with zero forfeiture if cancelled for developer delay or loan denial; voluntary cancellation capped at ₹50,000 administrative fee.",
      },
    },
  },
  "cls-05": {
    clauseId: "cls-05",
    clauseNumber: "Clause 18.4",
    originalWording:
      "Any dispute arising out of this Agreement shall be referred to sole arbitration appointed by the Promoter. Courts at New Delhi alone shall have exclusive jurisdiction.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "Preservation of RERA Statutory Jurisdiction",
        statutoryGrounding:
          "Sections 31, 71, and 79 of RERA, 2016 & Supreme Court in Imperia Structures (2020).",
        keyChanges: [
          "Expressly preserves allottee statutory right to approach HARERA or Consumer Forum.",
          "Invalidates unilateral appointment of sole arbitrator by developer.",
          "Arbitration must be before mutually agreed independent arbitrator.",
        ],
        counterDraft:
          "18.4. Nothing herein shall bar or prejudice the right of the Allottee to seek remedies before the Real Estate Regulatory Authority (HARERA) or Adjudicating Officer under Sections 31 and 71 of RERA, 2016. Any alternate dispute resolution shall be before an independent arbitrator jointly appointed by mutual consent with seat at Gurgaon, Haryana.",
        diffOriginal:
          "sole arbitration appointed by the Promoter. Courts at New Delhi alone shall have exclusive jurisdiction.",
        diffReplacement:
          "jointly appointed independent arbitration, without prejudice to Allottee's right to approach HARERA or Consumer Commission in Gurgaon, Haryana.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "RERA Conciliation First & Local Jurisdiction",
        statutoryGrounding:
          "HARERA Conciliation Forum Procedure 2021.",
        keyChanges: [
          "Mandatory submission to RERA Conciliation Forum as step 1.",
          "Jurisdiction vested in competent courts in Gurgaon, Haryana (where property is located).",
          "Independent arbitrator from ICA or High Court panel.",
        ],
        counterDraft:
          "18.4. Disputes shall first be submitted to the HARERA Conciliation Forum. If unresolved within 45 days, arbitration shall be held under ICA Rules with an independent arbitrator seated at Gurgaon, Haryana.",
        diffOriginal:
          "sole arbitration appointed by the Promoter. Courts at New Delhi alone shall have exclusive jurisdiction.",
        diffReplacement:
          "HARERA Conciliation Forum first, followed by independent arbitration seated in Gurgaon, Haryana.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Full Consumer & Civil Jurisdiction Liberty",
        statutoryGrounding:
          "Consumer Protection Act 2019 & Supreme Court in Emaar MGF Land v. Aftab Singh.",
        keyChanges: [
          "Unilateral arbitration clause declared void ab initio.",
          "Allottee retains full liberty to file in Consumer Court, RERA, or NCLT.",
          "Promoter pays legal costs if found in willful statutory breach.",
        ],
        counterDraft:
          "18.4. The Allottee reserves full liberty to approach Consumer Disputes Redressal Commissions, HARERA, or Civil Courts having jurisdiction over Gurgaon, Haryana. Unilateral arbitration clauses are expressly declared void and non-binding.",
        diffOriginal:
          "sole arbitration appointed by the Promoter. Courts at New Delhi alone shall have exclusive jurisdiction.",
        diffReplacement:
          "full liberty to approach Consumer Commissions or HARERA in Gurgaon; unilateral developer arbitration is void and unenforceable.",
      },
    },
  },
  "cls-06": {
    clauseId: "cls-06",
    clauseNumber: "Clause 2.1",
    originalWording:
      "The Project is duly registered under Haryana Real Estate Regulatory Authority (HARERA) vide Registration No. HRERA-PKL-GGM-1248-2023 dated 14/03/2023, valid up to 31/12/2028.",
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: "RERA Escrow Account & Audit Covenant",
        statutoryGrounding:
          "Section 4(2)(l)(D) of RERA, 2016: 70% Dedicated Bank Escrow.",
        keyChanges: [
          "Confirms valid HARERA registration (valid to 31/12/2028).",
          "Promoter covenants to deposit 70% of realisations into dedicated RERA escrow bank account.",
          "Requires quarterly provision of chartered accountant withdrawal certificates.",
        ],
        counterDraft:
          "2.1. The Project is duly registered under HARERA (Reg No: HRERA-PKL-GGM-1248-2023). The Promoter covenants to deposit 70% of all amounts realized into the designated RERA Escrow Account as required by Section 4(2)(l)(D) of RERA, and shall provide quarterly CA compliance certificates upon written request.",
        diffOriginal:
          "The Project is duly registered under Haryana Real Estate Regulatory Authority (HARERA) vide Registration No. HRERA-PKL-GGM-1248-2023 dated 14/03/2023, valid up to 31/12/2028.",
        diffReplacement:
          "Project registered under HARERA (HRERA-PKL-GGM-1248-2023). Promoter covenants to maintain 70% in statutory RERA escrow with quarterly CA certification.",
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: "Quarterly Milestone Transparency Covenant",
        statutoryGrounding:
          "RERA Section 11 Promoter Disclosures.",
        keyChanges: [
          "Promoter must upload quarterly construction milestone photos to buyer portal.",
          "Prompt disclosure of any changes to sanctioned building plans.",
        ],
        counterDraft:
          "2.1. Valid HARERA registration confirmed. Promoter shall upload quarterly compliance reports and verified milestone progress photographs to the buyer online portal on or before the 15th day following each calendar quarter.",
        diffOriginal:
          "duly registered under Haryana Real Estate Regulatory Authority... valid up to 31/12/2028.",
        diffReplacement:
          "registered under HARERA; Promoter covenants to publish quarterly construction milestone photographs and compliance disclosures.",
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: "Title Warranty & Payment Freeze Right on Lapse",
        statutoryGrounding:
          "RERA Section 16 Title Insurance & Section 7 De-registration Protection.",
        keyChanges: [
          "Warranty of unencumbered title and active insurance.",
          "Right to freeze milestone installments without penalty if RERA registration expires or is suspended.",
        ],
        counterDraft:
          "2.1. Promoter warrants clear title and active RERA registration. If registration expires or is suspended by Authority, Allottee shall have the immediate right to freeze milestone payments without interest or default consequence until compliance is restored.",
        diffOriginal:
          "The Project is duly registered under Haryana Real Estate Regulatory Authority... valid up to 31/12/2028.",
        diffReplacement:
          "Promoter warrants unencumbered title; Allottee has right to freeze milestone payments if RERA registration lapses or is suspended.",
      },
    },
  },
};

export function getRedlineForClause(clause: ClauseItem): ClauseRedlineData {
  if (REDLINE_CATALOG[clause.id]) {
    return REDLINE_CATALOG[clause.id];
  }

  // Dynamic fallback generator for any custom or newly added clause
  const excerpt = clause.fullExcerpt || clause.previewText || "Provision excerpt";
  const num = clause.clauseNumber || "Clause";
  const cat = clause.category || "General Terms";

  return {
    clauseId: clause.id,
    clauseNumber: num,
    originalWording: excerpt,
    options: {
      "Strict RERA Statutory": {
        posture: "Strict RERA Statutory",
        title: `Statutory Harmonization for ${cat}`,
        statutoryGrounding:
          "Real Estate (Regulation and Development) Act, 2016 statutory compliance guidelines.",
        keyChanges: [
          "Harmonizes phrasing to adhere to standard state RERA model agreement format.",
          "Establishes reciprocal obligations between Promoter and Allottee.",
          "Mandates statutory cure periods and written notice requirements.",
        ],
        counterDraft: `${num}. This provision shall be construed and executed in strict conformity with the Real Estate (Regulation and Development) Act, 2016 and applicable state rules. Any conflicting developer covenants are superseded by statutory reciprocal remedies and fair market interest benchmarks.`,
        diffOriginal: excerpt,
        diffReplacement: `${num}. In accordance with statutory RERA principles, obligations herein are reciprocal, bilateral, and subject to statutory consumer protection benchmarks.`,
      },
      "Balanced Compromise": {
        posture: "Balanced Compromise",
        title: `Balanced Mutual Compromise for ${cat}`,
        statutoryGrounding:
          "Commercially reasonable real estate drafting standards.",
        keyChanges: [
          "Provides a bilateral 30-day notice and cure window.",
          "Cuts asymmetric developer penalties and caps buyer exposure.",
          "Submits unresolved issues to conciliation.",
        ],
        counterDraft: `${num}. The parties agree that obligations under this clause shall be reciprocal. Neither party shall levy unilateral penalties without providing a 30-day written cure notice, and any financial remedies shall be calculated on identical mutual percentage rates.`,
        diffOriginal: excerpt,
        diffReplacement: `${num}. Mutual parity and reciprocal rights: 30-day written cure window and identical bilateral percentage rates.`,
      },
      "Buyer-Protective": {
        posture: "Buyer-Protective",
        title: `Buyer-Protective Covenant for ${cat}`,
        statutoryGrounding:
          "Supreme Court consumer protection rulings and allottee indemnity protections.",
        keyChanges: [
          "Full indemnification of Allottee against developer operational risks.",
          "Zero forfeiture or penalty for delays caused by external factors.",
          "Unconditional termination right if developer breaches core covenants.",
        ],
        counterDraft: `${num}. The Promoter shall indemnify and hold the Allottee harmless against any losses, penalties, or damages arising from this provision. The Allottee reserves the right to withhold disputed payments or terminate with full refund if developer fails to cure verified defects.`,
        diffOriginal: excerpt,
        diffReplacement: `${num}. Complete Allottee indemnity and right to withhold payments or terminate with 100% refund upon uncured breach.`,
      },
    },
  };
}

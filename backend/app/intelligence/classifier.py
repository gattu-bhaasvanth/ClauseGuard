import re
from dataclasses import dataclass
from typing import Optional, Tuple, List, Dict, Any
from app.intelligence.taxonomy import ClauseCategory, TAXONOMY_KEYWORDS

_WORD_PERCENT_MAP: Dict[str, float] = {
    "five percent": 5.0,
    "ten percent": 10.0,
    "twelve percent": 12.0,
    "fifteen percent": 15.0,
    "eighteen percent": 18.0,
    "twenty percent": 20.0,
    "twenty-four percent": 24.0,
    "twenty four percent": 24.0,
    "twenty-five percent": 25.0,
    "twenty five percent": 25.0,
    "thirty percent": 30.0,
}

_PROTECTIVE_ALTERATION_PHRASES: Tuple[str, ...] = (
    "shall not make any additions",
    "shall not make any alterations",
    "not make any additions and alterations",
    "not make any additions or alterations",
    "without the previous written consent",
    "without the prior written consent",
    "previous written consent of the allottee",
    "prior written consent of at least two-thirds",
    "two-thirds of the allottees",
    "2/3rd of the allottees",
)

_UNILATERAL_ALTERATION_TRIGGERS: Tuple[str, ...] = (
    "liberty",
    "unrestricted discretion",
    "unilateral",
    "without consent",
    "without prior consent",
    "without seeking prior consent",
    "sole discretion",
    "10%",
    "±5%",
    "± 5%",
    "add additional floors",
)


def format_pct(rate: float) -> str:
    """Format a percentage cleanly (e.g. 20.0 -> '20%', 10.75 -> '10.75%')."""
    if float(rate).is_integer():
        return f"{int(rate)}%"
    return f"{rate:g}%"


def extract_percentages(text: str, *, exclude_per_annum: bool = False) -> List[float]:
    """Extract numeric and spelled-out percentage values from clause text."""
    if not text:
        return []
    lower = text.lower()
    rates: List[float] = []

    for match in re.finditer(r"(\d+(?:\.\d+)?)\s*(?:%|percent|per\s*cent)", lower):
        if exclude_per_annum:
            tail = lower[match.end(): match.end() + 20]
            if re.match(r"\s*(?:p\.?\s*a\.?|per\s*annum|interest)", tail):
                continue
        try:
            rates.append(float(match.group(1)))
        except ValueError:
            continue

    for phrase, val in _WORD_PERCENT_MAP.items():
        if phrase in lower:
            rates.append(val)

    return rates


def extract_forfeiture_rate(text: str) -> Optional[float]:
    """
    Extract an explicit forfeiture percentage rate (excluding p.a. interest rates).
    Returns None if the clause only mentions 'forfeit' / 'booking amount' without an explicit %.
    """
    if not text:
        return None
    lower = text.lower()
    candidates: List[float] = []

    # Targeted patterns near forfeiture/consideration wording
    targeted_patterns = [
        r"(?:forfeit(?:ure)?|earnest\s*money|retains?)[^.\n;]{0,80}?(\d+(?:\.\d+)?)\s*(?:%|percent|per\s*cent)",
        r"(\d+(?:\.\d+)?)\s*(?:%|percent|per\s*cent)[^.\n;]{0,60}?(?:of\s+(?:the\s+)?(?:total\s+)?(?:sale\s+)?consideration|earnest|forfeit)",
    ]
    for pat in targeted_patterns:
        for m in re.finditer(pat, lower):
            tail = lower[m.end(): m.end() + 18]
            if re.match(r"\s*(?:p\.?\s*a\.?|per\s*annum)", tail):
                continue
            try:
                candidates.append(float(m.group(1)))
            except ValueError:
                continue

    for pct in extract_percentages(lower, exclude_per_annum=True):
        candidates.append(pct)

    return max(candidates) if candidates else None


def extract_interest_rate(text: str) -> Optional[float]:
    """Extract the highest annual/late-payment interest percentage from clause text."""
    if not text:
        return None
    rates = extract_percentages(text, exclude_per_annum=False)
    return max(rates) if rates else None


def has_protective_alteration_guard(text: str) -> bool:
    """Detect standard RERA Section 14 restrictions prohibiting unilateral promoter alterations."""
    if not text:
        return False
    lower = re.sub(r"\s+", " ", text.lower())
    return any(phrase in lower for phrase in _PROTECTIVE_ALTERATION_PHRASES)


@dataclass
class ClassificationResult:
    category: ClauseCategory
    confidence: float
    status: str  # "RISK", "INCONSISTENCY", "REVIEW_REQUIRED", "VERIFIED"
    severity: Optional[str]  # "LOW", "MEDIUM", "HIGH", "CRITICAL"
    analysis_summary: str
    risk_details: Optional[str] = None
    classification_source: str = "DETERMINISTIC_HEURISTIC"
    model_version: Optional[str] = "heuristic-v1"
    dataset_version: Optional[str] = "taxonomy-v1"
    top_alternatives: Optional[List[Dict[str, Any]]] = None
    explanation_notes: Optional[str] = None


class ClauseClassifier:
    """
    Real-estate clause classifier and risk heuristic analyzer.
    Maps clause headings and text to the real-estate legal taxonomy and flags
    unfair or asymmetric conditions based on statutory benchmark rules.
    """

    def classify_clause(self, title: str, text: str) -> ClassificationResult:
        combined = f"{title}\n{text}".lower()

        # 1. Score each taxonomy category
        scores = {}
        for category, keywords in TAXONOMY_KEYWORDS.items():
            score = 0
            for kw in keywords:
                if kw in combined:
                    if kw in title.lower():
                        score += 3
                    else:
                        score += 1
            scores[category] = score

        best_category = max(scores, key=scores.get)
        max_score = scores[best_category]

        confidence = min(0.98, max_score * 0.18 + 0.3) if max_score > 0 else 0.4
        if max_score == 0:
            best_category = ClauseCategory.GENERAL_TERMS

        # 2. Risk Heuristic Evaluations
        return self._evaluate_risk(best_category, confidence, text, title=title)

    def _evaluate_risk(
        self,
        category: ClauseCategory,
        confidence: float,
        text: str,
        title: str = "",
    ) -> ClassificationResult:
        combined_text = f"{title}\n{text}" if title else text
        lower = combined_text.lower()

        # Heuristic 1: Asymmetrical Developer Delay Compensation
        token_dev_comp = any(
            k in lower for k in ("rs. 5", "rupees five", "rs 5", "₹5", "₹ 5")
        )
        if (
            category == ClauseCategory.POSSESSION_TERMS
            and (token_dev_comp or "delay beyond" in lower)
        ) or (
            token_dev_comp
            and any(k in lower for k in ("compensat", "month of delay", "delay rent", "every month"))
        ):
            return ClassificationResult(
                category=ClauseCategory.POSSESSION_TERMS,
                confidence=max(confidence, 0.92),
                status="RISK",
                severity="CRITICAL",
                analysis_summary="Nominal developer delay compensation (~2.4% p.a.). Substantially lower than statutory reciprocal MCLR rates.",
                risk_details="Violates reciprocal interest principles under RERA Section 18.",
            )

        # Heuristic 2: Excessive Late Payment Interest Rate (> 12% or compounded monthly penalty)
        if category == ClauseCategory.PAYMENT_TERMS:
            rates = extract_percentages(lower)
            excess_rates = [r for r in rates if r > 12.0]
            if excess_rates or ("compounded monthly" in lower and not any(r <= 12.0 for r in rates)):
                rate_val = max(excess_rates) if excess_rates else 18.0
                rate_str = format_pct(rate_val)
                comp_note = " compounded monthly" if "compounded monthly" in lower else ""
                return ClassificationResult(
                    category=category,
                    confidence=max(confidence, 0.95),
                    status="RISK",
                    severity="HIGH",
                    analysis_summary=(
                        f"High delayed payment penalty rate ({rate_str} p.a.{comp_note}). "
                        "Exceeds customary 12% statutory benchmark."
                    ),
                    risk_details="Review required against state regulatory authority default benchmark rate.",
                )

        # Heuristic 3: Unilateral Layout Alteration Rights (with RERA Sec 14 negation check)
        if category == ClauseCategory.ALTERATION_VARIATION or (
            "alteration" in lower and any(t in lower for t in _UNILATERAL_ALTERATION_TRIGGERS)
        ):
            if has_protective_alteration_guard(lower):
                return ClassificationResult(
                    category=ClauseCategory.ALTERATION_VARIATION,
                    confidence=max(confidence, 0.90),
                    status="VERIFIED",
                    severity="LOW",
                    analysis_summary="Standard RERA Section 14 provision restricting promoter plan/layout alterations without prior allottee consent.",
                    risk_details=None,
                )

            if any(t in lower for t in _UNILATERAL_ALTERATION_TRIGGERS):
                return ClassificationResult(
                    category=ClauseCategory.ALTERATION_VARIATION,
                    confidence=max(confidence, 0.90),
                    status="RISK",
                    severity="HIGH",
                    analysis_summary="Unilateral discretion reserved by developer to alter floor plans or building layout without prior allottee consent.",
                    risk_details="Standard RERA provisions mandate two-thirds allottee consent for major structural modifications.",
                )

            return ClassificationResult(
                category=ClauseCategory.ALTERATION_VARIATION,
                confidence=confidence,
                status="VERIFIED",
                severity="LOW",
                analysis_summary="Standard specification and alteration provision without unilateral override flags.",
                risk_details=None,
            )

        # Heuristic 4: Aggressive Earnest Money Forfeiture (> 10% threshold verified via regex)
        if category == ClauseCategory.CANCELLATION_FORFEITURE:
            forfeit_rate = extract_forfeiture_rate(lower)
            if forfeit_rate is not None and forfeit_rate > 10.0:
                pct_str = format_pct(forfeit_rate)
                return ClassificationResult(
                    category=category,
                    confidence=max(confidence, 0.94),
                    status="RISK",
                    severity="HIGH",
                    analysis_summary=(
                        f"High earnest money forfeiture rate ({pct_str} of total consideration). "
                        "Exceeds customary 10% consumer benchmark."
                    ),
                    risk_details="Risk of severe capital forfeiture upon contract termination or disputed cancellation.",
                )
            return ClassificationResult(
                category=category,
                confidence=max(confidence, 0.85),
                status="VERIFIED",
                severity="LOW",
                analysis_summary="Standard cancellation provision permitting forfeiture up to the booking amount / 10% statutory benchmark.",
                risk_details=None,
            )

        # Heuristic 5: Measurement & Carpet Area Variances
        if category == ClauseCategory.AREA_SPECIFICATIONS and ("carpet area" in lower or "variation" in lower):
            return ClassificationResult(
                category=category,
                confidence=max(confidence, 0.90),
                status="INCONSISTENCY",
                severity="HIGH",
                analysis_summary="Defines binding carpet area specifications and allowable variation tolerances without price adjustment.",
                risk_details="Requires cross-document verification against brochure and allotment letter representations.",
            )

        # Heuristic 6: Exclusive Inconvenient Jurisdiction
        if category == ClauseCategory.DISPUTE_JURISDICTION and ("exclusive jurisdiction" in lower or "sole arbitrator" in lower):
            return ClassificationResult(
                category=category,
                confidence=max(confidence, 0.88),
                status="REVIEW_REQUIRED",
                severity="MEDIUM",
                analysis_summary="Sole arbitrator appointed by promoter and exclusive court jurisdiction stipulated.",
                risk_details="Unilateral arbitrator appointment terms have faced constitutional judicial scrutiny.",
            )

        # Heuristic 7: Statutory Registration
        if category == ClauseCategory.STATUTORY_COMPLIANCE and ("rera" in lower or "registration no" in lower):
            return ClassificationResult(
                category=category,
                confidence=max(confidence, 0.95),
                status="VERIFIED",
                severity="LOW",
                analysis_summary="Valid statutory project registration cited under state Real Estate Regulatory Authority.",
                risk_details=None,
            )

        # Default classification
        return ClassificationResult(
            category=category,
            confidence=confidence,
            status="VERIFIED",
            severity="LOW",
            analysis_summary=f"Standard contractual provision categorized under {category.value}.",
            risk_details=None,
        )

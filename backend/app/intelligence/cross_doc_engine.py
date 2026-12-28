from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete

from app.models.transaction import TransactionBundle
from app.models.document import Document
from app.models.clause import Clause
from app.models.attribute import ExtractedAttribute
from app.models.finding import Finding
from app.intelligence.classifier import build_buyer_action_request
from app.intelligence.evaluators import (
    BaseDiscrepancyEvaluator,
    AreaDiscrepancyEvaluator,
    PossessionDiscrepancyEvaluator,
    PricingDiscrepancyEvaluator,
    UnitDiscrepancyEvaluator,
)
from app.schemas.finding import InconsistencyResponseSchema, RiskResponseSchema
from app.schemas.matrix import TransactionAnalysisResponseSchema


class CrossDocumentIntelligenceEngine:
    """
    Coordinates cross-document inconsistency detection, evidence assembly,
    database persistence, and transaction health scoring.
    """

    SEVERITY_PENALTIES = {
        "CRITICAL": 20,
        "HIGH": 10,
        "MEDIUM": 5,
        "LOW": 2,
    }

    def __init__(self, evaluators: Optional[List[BaseDiscrepancyEvaluator]] = None):
        self.evaluators = evaluators or [
            AreaDiscrepancyEvaluator(),
            PossessionDiscrepancyEvaluator(),
            PricingDiscrepancyEvaluator(),
            UnitDiscrepancyEvaluator(),
        ]

    async def analyze_transaction(
        self, session: AsyncSession, bundle_id: str
    ) -> TransactionAnalysisResponseSchema:
        # 1. Fetch bundle
        res_bundle = await session.execute(
            select(TransactionBundle).filter_by(id=bundle_id)
        )
        bundle = res_bundle.scalar_one_or_none()
        if not bundle:
            raise ValueError(f"Transaction bundle '{bundle_id}' not found.")

        # 2. Fetch all documents for this bundle
        res_docs = await session.execute(
            select(Document).filter_by(bundle_id=bundle_id)
        )
        documents = res_docs.scalars().all()

        # 3. Fetch all extracted attributes for this bundle
        res_attrs = await session.execute(
            select(ExtractedAttribute).filter_by(bundle_id=bundle_id)
        )
        attributes = res_attrs.scalars().all()

        # 4. Run discrepancy evaluators
        detected_inconsistencies: List[Finding] = []
        for evaluator in self.evaluators:
            findings = evaluator.evaluate(
                bundle_id=bundle_id,
                documents=documents,
                attributes=attributes,
            )
            detected_inconsistencies.extend(findings)

        # 5. Clean old INCONSISTENCY findings & auto-generated RISK findings to prevent duplication
        await session.execute(
            delete(Finding)
            .filter_by(bundle_id=bundle_id, finding_type="INCONSISTENCY")
        )
        await session.execute(
            delete(Finding)
            .where(
                Finding.bundle_id == bundle_id,
                Finding.finding_type == "RISK",
                Finding.id.like("risk-cls-%"),
            )
        )

        # 6. Synthesize clause-level RISK findings from uploaded clauses if no seeded risks exist
        existing_risk_res = await session.execute(
            select(Finding).filter_by(bundle_id=bundle_id, finding_type="RISK")
        )
        existing_risks = existing_risk_res.scalars().all()
        if not existing_risks:
            res_clauses = await session.execute(
                select(Clause).filter_by(bundle_id=bundle_id, status="RISK")
            )
            risk_clauses = res_clauses.scalars().all()
            doc_map = {d.id: d for d in documents}
            for idx, cl in enumerate(risk_clauses, start=1):
                cat_upper = (cl.category or "").upper()
                if "PAYMENT" in cat_upper or "POSSESSION" in cat_upper or "PENALTY" in cat_upper:
                    finding_cat = "PENALTY"
                elif "FORFEITURE" in cat_upper or "CANCELLATION" in cat_upper:
                    finding_cat = "FORFEITURE"
                elif "ALTERATION" in cat_upper or "SPECIFICATION" in cat_upper:
                    finding_cat = "SPECIFICATION"
                elif "AREA" in cat_upper:
                    finding_cat = "AREA"
                elif "DISPUTE" in cat_upper or "JURISDICTION" in cat_upper:
                    finding_cat = "DISPUTE"
                else:
                    finding_cat = "COMPLIANCE"

                doc = doc_map.get(cl.document_id)
                action_request = build_buyer_action_request(
                    category=finding_cat,
                    title=cl.title or "",
                    summary_or_excerpt=f"{cl.analysis_summary or ''} {cl.full_excerpt or ''}",
                )
                session.add(
                    Finding(
                        id=f"risk-cls-{cl.id[-6:]}-{idx}",
                        bundle_id=bundle_id,
                        finding_type="RISK",
                        category=finding_cat,
                        severity=cl.severity or "HIGH",
                        title=cl.title or f"{cl.clause_number} Risk",
                        impact=cl.risk_details or cl.analysis_summary or "Asymmetric contractual risk identified.",
                        description=cl.analysis_summary or cl.preview_text,
                        recommendation_note=action_request,
                        primary_evidence={
                            "documentId": cl.document_id,
                            "documentName": doc.file_name if doc else "Uploaded Agreement",
                            "documentType": doc.document_type if doc else "DOCUMENT",
                            "pageNumber": cl.page_number or 1,
                            "clauseNumber": cl.clause_number,
                            "excerpt": cl.full_excerpt or cl.preview_text,
                        },
                    )
                )

        # 7. Add new detected inconsistencies to session
        for f in detected_inconsistencies:
            session.add(f)

        await session.flush()

        # 7. Fetch all active findings (new inconsistencies + existing risks)
        all_findings_res = await session.execute(
            select(Finding).filter_by(bundle_id=bundle_id)
        )
        all_findings = all_findings_res.scalars().all()

        inconsistencies = [f for f in all_findings if f.finding_type == "INCONSISTENCY"]
        risks = [f for f in all_findings if f.finding_type == "RISK"]

        # 8. Compute dynamic health score
        penalty = 0
        for f in all_findings:
            sev = (f.severity or "MEDIUM").upper()
            penalty += self.SEVERITY_PENALTIES.get(sev, 5)

        computed_score = max(10, 100 - penalty)
        new_status = "ANALYSIS_COMPLETE" if computed_score >= 75 else "NEEDS_ATTENTION"

        bundle.health_score = computed_score
        bundle.status = new_status

        # Synchronize verified factual attributes from document extraction to bundle record
        from app.intelligence.metadata_engine import metadata_engine
        unified_meta = await metadata_engine.get_unified_transaction_metadata(session, bundle_id)
        if unified_meta.carpetAreaSqft:
            bundle.carpet_area_sqft = unified_meta.carpetAreaSqft
        if unified_meta.superAreaSqft:
            bundle.super_area_sqft = unified_meta.superAreaSqft
        if unified_meta.advertisedCarpetAreaSqft:
            bundle.advertised_carpet_area_sqft = unified_meta.advertisedCarpetAreaSqft
        if unified_meta.salePrice:
            bundle.sale_price = unified_meta.salePrice
        if unified_meta.possessionDate:
            bundle.possession_date = unified_meta.possessionDate
        if unified_meta.gracePeriodMonths is not None and unified_meta.gracePeriodMonths > 0:
            bundle.grace_period_months = unified_meta.gracePeriodMonths
        if unified_meta.unitNumber and (
            not bundle.unit
            or bundle.unit in ("Unit", "Flat", "Unit 101", "Pending Unit", "Pending Extraction")
        ):
            raw_unit = unified_meta.unitNumber.strip()
            if (
                raw_unit
                and not raw_unit.lower().startswith(("flat ", "unit ", "villa ", "apartment "))
                and (bundle.property_type or "").lower().startswith("residential")
            ):
                bundle.unit = f"Flat {raw_unit}"
            else:
                bundle.unit = raw_unit
            if bundle.project:
                bundle.title = f"{bundle.project} — {bundle.unit}"
        if unified_meta.tower and (not bundle.tower or bundle.tower == "Tower A"):
            bundle.tower = unified_meta.tower
        if unified_meta.developer and (not bundle.developer or bundle.developer == "Developer"):
            bundle.developer = unified_meta.developer

        await session.commit()

        # 9. Format response
        summary_msg = (
            f"Cross-document analysis complete. Detected {len(inconsistencies)} inconsistency findings "
            f"and {len(risks)} contractual risk alerts. Health score computed at {computed_score}/100."
        )

        return TransactionAnalysisResponseSchema(
            bundleId=bundle_id,
            healthScore=computed_score,
            status=new_status,
            totalIssues=len(all_findings),
            inconsistenciesCount=len(inconsistencies),
            risksCount=len(risks),
            inconsistencies=[
                InconsistencyResponseSchema(
                    id=inc.id,
                    title=inc.title,
                    field=inc.category or "GENERAL",
                    category=inc.category or "GENERAL",
                    severity=inc.severity or "HIGH",
                    description=inc.description or "",
                    primaryEvidence=inc.primary_evidence,
                    secondaryEvidence=inc.secondary_evidence or inc.primary_evidence,
                    detectedAt=inc.detected_at.isoformat() if inc.detected_at else "",
                )
                for inc in inconsistencies
            ],
            risks=[
                RiskResponseSchema(
                    id=r.id,
                    title=r.title,
                    clauseType=r.category or "GENERAL",
                    severity=r.severity or "HIGH",
                    impact=r.impact or "",
                    explanation=r.description or "",
                    citation=r.primary_evidence,
                    recommendationNote=r.recommendation_note or "",
                )
                for r in risks
            ],
            summary=summary_msg,
        )


cross_document_engine = CrossDocumentIntelligenceEngine()

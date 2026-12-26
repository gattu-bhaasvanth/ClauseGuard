"use client";

import React from "react";
import { BriefSection } from "@/types/copilot";
import { CheckCircle2 } from "lucide-react";

interface BriefSectionPreviewProps {
  section: BriefSection;
}

export const BriefSectionPreview: React.FC<BriefSectionPreviewProps> = ({
  section,
}) => {
  return (
    <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper space-y-3">
      <div className="flex items-center gap-2 border-b border-[#E7E5DF] pb-2">
        <span className="font-mono text-xs font-semibold text-[#14532D]">
          Section {section.sectionNumber}
        </span>
        <h4 className="text-sm font-semibold text-[#1C1917]">
          {section.title}
        </h4>
      </div>

      <p className="text-xs text-[#57534E] leading-relaxed">
        {section.summary}
      </p>

      {section.bulletPoints && section.bulletPoints.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {section.bulletPoints.map((bp, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-[#1C1917]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
              <span>{bp}</span>
            </div>
          ))}
        </div>
      )}

      {section.evidenceLineage && section.evidenceLineage.length > 0 && (
        <div className="pt-2 border-t border-[#E7E5DF]">
          <span className="text-[10px] font-mono uppercase text-[#78716C] block mb-1">
            Evidence Lineage:
          </span>
          <div className="space-y-1">
            {section.evidenceLineage.map((ev, eIdx) => (
              <div
                key={eIdx}
                className="text-[11px] font-mono text-[#57534E] bg-[#F9F8F5] px-2.5 py-1.5 rounded border border-[#E7E5DF]"
              >
                <span className="text-[#14532D] font-semibold">{ev.document}</span>
                {ev.clause && <span> • {ev.clause}</span>}
                <div className="text-[#57534E] truncate mt-0.5">&ldquo;{ev.excerpt}&rdquo;</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

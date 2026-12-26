"use client";

import React, { useState } from "react";
import { TimelineData } from "@/types/copilot";
import { MilestoneCard } from "./MilestoneCard";
import { TimelineConflictAlert } from "./TimelineConflictAlert";
import { Clock } from "lucide-react";

interface IntelligentTimelineProps {
  timelineData: TimelineData;
  onInspectDocument?: (docName: string, pageNumber?: number) => void;
}

export const IntelligentTimeline: React.FC<IntelligentTimelineProps> = ({
  timelineData,
  onInspectDocument,
}) => {
  const [filter, setFilter] = useState<"ALL" | "CONTRACTUAL" | "CONFLICTS" | "UNCERTAIN">("ALL");

  const events = timelineData?.events || [];
  const totalEvents = timelineData?.totalEvents ?? events.length;
  const contractualCount =
    timelineData?.contractualEventsCount ??
    events.filter((e) => e.dateType === "CONTRACTUAL").length;
  const conflictingCount =
    timelineData?.conflictingEventsCount ??
    events.filter((e) => Boolean(e.conflictingDate)).length;
  const uncertainCount =
    timelineData?.uncertainEventsCount ??
    events.filter((e) => e.dateType === "UNCERTAIN").length;

  const filteredEvents = events.filter((ev) => {
    if (filter === "CONTRACTUAL") return ev.dateType === "CONTRACTUAL";
    if (filter === "CONFLICTS") return Boolean(ev.conflictingDate);
    if (filter === "UNCERTAIN") return ev.dateType === "UNCERTAIN";
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-5 h-5 text-[#B45309]" />
            <h3 className="text-base font-semibold text-[#1C1917]">
              Reconciled Transaction Timeline &amp; Obligation Track
            </h3>
          </div>
          <p className="text-xs text-[#57534E]">
            Harmonized chronological sequence of contractual dates, marketing promises, and construction-linked payment calls
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          <button
            onClick={() => setFilter("ALL")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              filter === "ALL"
                ? "bg-[#14532D] text-white border-[#14532D] font-medium"
                : "bg-[#F9F8F5] text-[#57534E] border-[#E7E5DF] hover:text-[#1C1917]"
            }`}
          >
            All ({totalEvents})
          </button>
          <button
            onClick={() => setFilter("CONTRACTUAL")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              filter === "CONTRACTUAL"
                ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] font-medium"
                : "bg-[#F9F8F5] text-[#57534E] border-[#E7E5DF] hover:text-[#1C1917]"
            }`}
          >
            Contractual ({contractualCount})
          </button>
          <button
            onClick={() => setFilter("CONFLICTS")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              filter === "CONFLICTS"
                ? "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] font-medium"
                : "bg-[#F9F8F5] text-[#57534E] border-[#E7E5DF] hover:text-[#1C1917]"
            }`}
          >
            Conflicts ({conflictingCount})
          </button>
          <button
            onClick={() => setFilter("UNCERTAIN")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              filter === "UNCERTAIN"
                ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] font-medium"
                : "bg-[#F9F8F5] text-[#57534E] border-[#E7E5DF] hover:text-[#1C1917]"
            }`}
          >
            Milestone Calls ({uncertainCount})
          </button>
        </div>
      </div>

      {/* Conflict Alert Banner */}
      <TimelineConflictAlert
        conflictingEventsCount={conflictingCount}
        conflictSummary={timelineData?.conflictSummary}
        conflictingEvents={events.filter((e) => Boolean(e.conflictingDate))}
        onExploreConflicts={() => setFilter("CONFLICTS")}
      />

      {/* Events List */}
      <div className="space-y-3">
        {filteredEvents.map((event) => (
          <MilestoneCard
            key={event.id}
            event={event}
            onInspectDocument={onInspectDocument}
          />
        ))}

        {filteredEvents.length === 0 && (
          <div className="text-center py-12 rounded-xl bg-white border border-[#E7E5DF] text-[#57534E] text-xs">
            No events match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
};

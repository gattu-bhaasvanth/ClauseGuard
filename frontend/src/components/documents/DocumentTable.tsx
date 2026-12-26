import React from "react";
import Link from "next/link";
import { FileText, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { TransactionDocument } from "@/types/transaction";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface DocumentTableProps {
  documents: TransactionDocument[];
  transactionId?: string;
}

export function DocumentTable({
  documents = [],
  transactionId = "skyview-a1204",
}: DocumentTableProps) {
  const docs = documents || [];

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-[#E7E5DF] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#1C1917]">
            Uploaded Transaction Documents ({docs.length})
          </h3>
          <p className="text-xs text-[#57534E]">
            All files parsed together for cross-document consistency checks
          </p>
        </div>
      </div>

      {docs.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#78716C]">
          No documents uploaded yet for this transaction.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F2EC]/80 text-[#57534E] uppercase tracking-wider text-[10px] border-b border-[#E7E5DF]">
              <tr>
                <th className="py-3 px-4">Document File</th>
                <th className="py-3 px-4">Document Type</th>
                <th className="py-3 px-4">Pages / Size</th>
                <th className="py-3 px-4">Clauses Parsed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DF]/70 text-[#57534E]">
              {docs.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-[#F4F2EC]/60 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-[#14532D] flex-shrink-0" />
                      <span className="font-medium text-[#1C1917] truncate max-w-xs">
                        {doc.fileName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#57534E] font-mono text-[11px]">
                    {(doc.documentType || "OTHER").replace(/_/g, " ")}
                  </td>
                  <td className="py-3 px-4 text-[#78716C]">
                    {doc.pageCount} pages • {doc.fileSize}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#1C1917]">
                    {doc.clauseCount} clauses
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0] font-medium">
                      <CheckCircle2 className="w-3 h-3 text-[#15803D]" />
                      Indexed
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/dashboard/transactions/${transactionId}/analysis?doc=${doc.id}`}
                    >
                      <Button variant="secondary" size="sm" className="h-7 text-xs gap-1">
                        <span>Open</span>
                        <ArrowUpRight className="w-3 h-3 text-[#57534E]" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

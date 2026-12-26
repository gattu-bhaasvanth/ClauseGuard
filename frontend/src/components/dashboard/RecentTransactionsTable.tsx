import React from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, AlertTriangle } from "lucide-react";
import { Transaction } from "@/types/transaction";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";

interface RecentTransactionsTableProps {
  transactions: Transaction[];
  maxRows?: number;
  totalCount?: number;
  onToggleShowAll?: () => void;
  showingAll?: boolean;
}

export function RecentTransactionsTable({
  transactions,
  maxRows,
  totalCount,
  onToggleShowAll,
  showingAll = false,
}: RecentTransactionsTableProps) {
  const visibleTransactions =
    typeof maxRows === "number" && maxRows > 0
      ? transactions.slice(0, maxRows)
      : transactions;
  const resolvedTotal = totalCount ?? transactions.length;

  return (
    <Card className="overflow-hidden">
      <div className="p-5 border-b border-[#E7E5DF] flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#1C1917]">
            Recent Property Transactions
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5">
            Active multi-document analysis workspaces
          </p>
        </div>
        {onToggleShowAll ? (
          resolvedTotal > 5 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onToggleShowAll}
              className="text-xs text-[#57534E] hover:text-[#1C1917]"
            >
              {showingAll ? "Show Top 5" : `View All (${resolvedTotal})`}
            </Button>
          )
        ) : (
          <Link href="/dashboard/transactions">
            <Button variant="ghost" size="sm" className="text-xs text-[#57534E]">
              View All ({resolvedTotal})
            </Button>
          </Link>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4F2EC]/80 text-[#57534E] font-medium border-b border-[#E7E5DF] uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-5">Property / Unit</th>
              <th className="py-3 px-5">Developer</th>
              <th className="py-3 px-5">Health Score</th>
              <th className="py-3 px-5">Documents</th>
              <th className="py-3 px-5">Issues</th>
              <th className="py-3 px-5">Sale Price</th>
              <th className="py-3 px-5">Updated</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E5DF]/70 text-[#57534E]">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#78716C]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-medium text-[#1C1917]">
                      No property transactions found
                    </p>
                    <p className="text-xs text-[#57534E]">
                      No transactions match your search criteria or none have been created yet.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              visibleTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-[#F4F2EC]/60 transition-colors group"
                >
                  <td className="py-4 px-5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                        {tx.property.project}
                      </span>
                      <span className="text-[11px] text-[#78716C]">
                        {tx.property.unit} • Floor {tx.property.floor}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-[#57534E] max-w-[180px] truncate">
                    {tx.property.developer}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono font-bold ${
                          tx.healthScore >= 80
                            ? "text-[#15803D]"
                            : tx.healthScore >= 60
                            ? "text-[#B45309]"
                            : "text-[#B91C1C]"
                        }`}
                      >
                        {tx.healthScore}
                      </span>
                      <span className="text-[10px] text-[#78716C]">/100</span>
                    </div>
                  </td>
                  <td className="py-4 px-5">
                    <span className="inline-flex items-center gap-1 text-[#57534E] font-mono">
                      <FileText className="w-3.5 h-3.5 text-[#78716C]" />
                      {tx.documentsCount}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    {tx.issuesCount > 0 ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded text-[11px] border border-[#FDE68A]">
                        <AlertTriangle className="w-3 h-3 text-[#B45309]" />
                        {tx.issuesCount} {tx.issuesCount === 1 ? "issue" : "issues"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-medium">
                        Clean
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-5 font-mono text-[#1C1917] font-medium">
                    {formatCurrency(tx.property.salePrice)}
                  </td>
                  <td className="py-4 px-5 text-[#78716C] text-[11px]">
                    {formatDate(tx.updatedAt)}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <Link href={`/dashboard/transactions/${tx.id}`}>
                      <Button variant="secondary" size="sm" className="h-7 text-xs gap-1">
                        <span>View</span>
                        <ArrowUpRight className="w-3 h-3 text-[#57534E]" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

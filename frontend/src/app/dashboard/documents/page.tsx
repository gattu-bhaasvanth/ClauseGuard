"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { FileText, ArrowUpRight, CheckCircle2, UploadCloud, Search, Loader2 } from "lucide-react";
import { MOCK_SKYVIEW_TRANSACTION } from "@/mock/demoData";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetchTransactions } from "@/lib/api";

interface ExtendedDoc {
  id: string;
  fileName: string;
  documentType: string;
  pageCount: number;
  fileSize: string;
  ocrStatus: string;
  transactionId: string;
  transactionTitle: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<ExtendedDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchTransactions()
      .then((txs) => {
        if (Array.isArray(txs) && txs.length > 0) {
          const allDocs: ExtendedDoc[] = txs.flatMap((tx) =>
            (tx.documents || []).map((doc: any) => ({
              id: doc.id,
              fileName: doc.fileName || doc.file_name || "Document.pdf",
              documentType: doc.documentType || doc.document_type || "OTHER",
              pageCount: doc.pageCount || doc.page_count || 1,
              fileSize: doc.fileSize || doc.file_size || "1.2 MB",
              ocrStatus: doc.ocrStatus || doc.ocr_status || "VERIFIED",
              transactionId: tx.id,
              transactionTitle:
                tx.title ||
                (tx.property?.project
                  ? `${tx.property.project} (${tx.property.unit || ""})`
                  : "Transaction"),
            }))
          );
          if (allDocs.length > 0) {
            setDocuments(allDocs);
            return;
          }
        }
        // Graceful fallback to demo documents
        setDocuments(
          MOCK_SKYVIEW_TRANSACTION.documents.map((d) => ({
            ...d,
            transactionId: "skyview-a1204",
            transactionTitle: "SkyView Residency (A-1204)",
          }))
        );
      })
      .catch(() => {
        setDocuments(
          MOCK_SKYVIEW_TRANSACTION.documents.map((d) => ({
            ...d,
            transactionId: "skyview-a1204",
            transactionTitle: "SkyView Residency (A-1204)",
          }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredDocs = useMemo(() => {
    if (!searchTerm.trim()) return documents;
    const q = searchTerm.trim().toLowerCase();
    return documents.filter(
      (d) =>
        d.fileName.toLowerCase().includes(q) ||
        d.transactionTitle.toLowerCase().includes(q) ||
        d.documentType.toLowerCase().includes(q)
    );
  }, [documents, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Document Repository
            </h1>
            {!loading && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {documents.length} files indexed
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            All agreements, brochures, and schedules across your active transactions
          </p>
        </div>

        <Link href="/dashboard/transactions/new">
          <Button variant="emerald" size="sm" className="gap-1.5 text-xs">
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Documents</span>
          </Button>
        </Link>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter documents by file name, agreement type, or project..."
          className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface border border-surface-border text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-2">
            <Loader2 className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
            <p className="text-xs text-zinc-400">Loading document inventory from backend...</p>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <p className="text-xs text-zinc-300 font-medium">No documents found matching &ldquo;{searchTerm}&rdquo;</p>
            <p className="text-[11px] text-zinc-500">Try clearing the search query or upload new files.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-subtle/50 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-surface-border">
                <tr>
                  <th className="py-3 px-5">Document Name</th>
                  <th className="py-3 px-5">Associated Transaction</th>
                  <th className="py-3 px-5">Document Type</th>
                  <th className="py-3 px-5">Pages / Size</th>
                  <th className="py-3 px-5">OCR Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border/60 text-zinc-300">
                {filteredDocs.map((doc) => (
                  <tr key={`${doc.transactionId}-${doc.id}`} className="hover:bg-surface-hover/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span className="font-medium text-zinc-100">{doc.fileName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-zinc-400">
                      {doc.transactionTitle}
                    </td>
                    <td className="py-4 px-5 font-mono text-[11px] text-zinc-400">
                      {doc.documentType.replace(/_/g, " ")}
                    </td>
                    <td className="py-4 px-5 text-zinc-400 font-mono">
                      {doc.pageCount} pgs • {doc.fileSize}
                    </td>
                    <td className="py-4 px-5">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {doc.ocrStatus}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Link href={`/dashboard/transactions/${doc.transactionId}/analysis?doc=${doc.id}`}>
                        <Button variant="secondary" size="sm" className="h-7 text-xs gap-1">
                          <span>Open Viewer</span>
                          <ArrowUpRight className="w-3 h-3 text-zinc-400" />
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
    </div>
  );
}

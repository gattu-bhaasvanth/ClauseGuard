"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  ArrowUpRight,
  CheckCircle2,
  UploadCloud,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fetchAllDocuments } from "@/lib/api";

interface RepositoryDoc {
  id: string;
  fileName: string;
  documentType: string;
  pageCount: number;
  fileSize: string;
  ocrStatus: string;
  uploadedAt?: string;
  transactionId: string;
  transactionTitle: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<RepositoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    fetchAllDocuments()
      .then((docs) => {
        if (!active) return;
        const normalized: RepositoryDoc[] = (docs || []).map((doc: any) => ({
          id: doc.id,
          fileName: doc.fileName || doc.file_name || "Document.pdf",
          documentType: doc.documentType || doc.document_type || "OTHER",
          pageCount: doc.pageCount || doc.page_count || 1,
          fileSize: doc.fileSize || doc.file_size || "0 KB",
          ocrStatus: doc.ocrStatus || doc.ocr_status || "COMPLETED",
          uploadedAt: doc.uploadedAt || doc.uploaded_at || "",
          transactionId: doc.transactionId,
          transactionTitle: doc.transactionTitle || "Transaction",
        }));
        setDocuments(normalized);
      })
      .catch(() => {
        if (!active) return;
        setDocuments([]);
        setLoadError("Unable to load documents from the backend right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E5DF]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1917]">
              Document Repository
            </h1>
            {!loading && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                {documents.length} {documents.length === 1 ? "file" : "files"} indexed
              </span>
            )}
          </div>
          <p className="text-xs text-[#57534E] mt-1">
            All agreements, brochures, and schedules uploaded across your transactions
          </p>
        </div>

        <Link href="/dashboard/transactions/new">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <UploadCloud className="w-3.5 h-3.5 text-[#57534E]" />
            <span>Upload Documents</span>
          </Button>
        </Link>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter documents by file name, agreement type, or project..."
          className="w-full pl-9 pr-4 py-2 rounded-lg bg-white border border-[#E7E5DF] text-xs text-[#1C1917] placeholder:text-[#78716C] shadow-sm focus:outline-none focus:border-[#14532D] transition-colors"
        />
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-2">
            <Loader2 className="w-6 h-6 text-[#14532D] animate-spin mx-auto" />
            <p className="text-xs text-[#57534E]">Loading document inventory from backend...</p>
          </div>
        ) : loadError ? (
          <div className="py-16 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-[#B91C1C] mx-auto" />
            <p className="text-xs text-[#1C1917] font-medium">{loadError}</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="py-16 text-center space-y-3 px-4">
            <div className="w-10 h-10 rounded-full bg-[#F4F2EC] border border-[#E7E5DF] flex items-center justify-center mx-auto">
              <FileText className="w-5 h-5 text-[#78716C]" />
            </div>
            <div className="space-y-1">
              <p className="text-sm text-[#1C1917] font-medium">No documents uploaded yet</p>
              <p className="text-xs text-[#57534E]">
                Start a transaction to upload your property agreements, allotment letters, or brochures.
              </p>
            </div>
            <Link href="/dashboard/transactions/new" className="inline-block pt-1">
              <Button variant="emerald" size="sm" className="gap-1.5 text-xs">
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload Documents</span>
              </Button>
            </Link>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <p className="text-xs text-[#1C1917] font-medium">
              No documents found matching &ldquo;{searchTerm}&rdquo;
            </p>
            <p className="text-[11px] text-[#57534E]">
              Try clearing the search query or upload new files.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F2EC]/80 text-[#57534E] uppercase tracking-wider text-[10px] border-b border-[#E7E5DF]">
                <tr>
                  <th className="py-3 px-5">Document Name</th>
                  <th className="py-3 px-5">Associated Transaction</th>
                  <th className="py-3 px-5">Document Type</th>
                  <th className="py-3 px-5 whitespace-nowrap">Pages / Size</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]/70 text-[#57534E]">
                {filteredDocs.map((doc) => {
                  const statusUpper = (doc.ocrStatus || "").toUpperCase();
                  const isFailed = statusUpper === "FAILED";
                  const isProcessing = statusUpper === "PROCESSING";

                  return (
                    <tr
                      key={`${doc.transactionId}-${doc.id}`}
                      className="hover:bg-[#F4F2EC]/60 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-[#14532D] flex-shrink-0" />
                          <span className="font-medium text-[#1C1917]">{doc.fileName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <Link
                          href={`/dashboard/transactions/${doc.transactionId}`}
                          className="text-[#57534E] hover:text-[#14532D] font-medium transition-colors"
                        >
                          {doc.transactionTitle}
                        </Link>
                      </td>
                      <td className="py-4 px-5 font-mono text-[11px] text-[#57534E]">
                        {doc.documentType.replace(/_/g, " ")}
                      </td>
                      <td className="py-4 px-5 text-[#78716C] font-mono whitespace-nowrap">
                        {doc.pageCount} {doc.pageCount === 1 ? "pg" : "pgs"} • {doc.fileSize}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          title={doc.ocrStatus}
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border font-medium ${
                            isFailed
                              ? "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]"
                              : isProcessing
                              ? "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]"
                              : "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {isFailed ? "Failed" : isProcessing ? "Processing" : "Ready"}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <Link
                          href={`/dashboard/transactions/${doc.transactionId}/analysis?doc=${doc.id}`}
                        >
                          <Button variant="secondary" size="sm" className="h-7 text-xs gap-1 whitespace-nowrap">
                            <span>Open Viewer</span>
                            <ArrowUpRight className="w-3 h-3 text-[#57534E]" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FilePlus2,
  Building2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  DocumentDropzone,
  SelectedFileItem,
  DOCUMENT_TYPE_LABELS,
} from "@/components/documents/DocumentDropzone";
import { LegalDisclaimerNotice } from "@/components/shared/LegalDisclaimerNotice";
import {
  ProcessingStatusPipeline,
  ProcessingStage,
} from "@/components/shared/ProcessingStatusPipeline";
import {
  createTransaction,
  uploadTransactionDocument,
  registerTransactionDocument,
  analyzeTransaction,
} from "@/lib/api";

export default function NewTransactionPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step1Error, setStep1Error] = useState("");
  const [pipelineStage, setPipelineStage] = useState<ProcessingStage>("INGESTING");

  const [formData, setFormData] = useState({
    projectName: "",
    unit: "",
    developer: "",
    city: "",
    propertyType: "Residential Apartment",
    approxPrice: "",
  });

  const [files, setFiles] = useState<SelectedFileItem[]>([]);

  const handleLaunchAnalysis = async () => {
    setIsSubmitting(true);
    setPipelineStage("INGESTING");
    try {
      const cleanPrice = formData.approxPrice.replace(/[^0-9.]/g, "");
      const numericPrice = cleanPrice ? parseFloat(cleanPrice) : 7500000;

      const created = await createTransaction({
        projectName: formData.projectName.trim() || "Custom Property Transaction",
        unit: formData.unit.trim() || "Pending Extraction",
        developer: formData.developer.trim() || "Independent Developer",
        city: formData.city.trim() || "Hyderabad, Telangana",
        propertyType: formData.propertyType || "Residential Apartment",
        approxPrice: numericPrice,
        carpetAreaSqFt: 1200.0,
        superAreaSqFt: 1600.0,
      });

      const txId = created.id;
      setPipelineStage("EXTRACTING");

      for (const item of files) {
        if (item.file && item.file.size > 0) {
          try {
            await uploadTransactionDocument(txId, item.file, item.documentType);
          } catch (uploadErr) {
            console.warn("Upload failed, registering metadata:", uploadErr);
            await registerTransactionDocument(txId, {
              file_name: item.name,
              document_type: item.documentType,
              file_size: item.sizeFormatted,
              page_count: 5,
            });
          }
        } else {
          await registerTransactionDocument(txId, {
            file_name: item.name,
            document_type: item.documentType,
            file_size: item.sizeFormatted || "1.5 MB",
            page_count: 5,
          });
        }
      }

      setPipelineStage("CLASSIFYING");

      if (files.length > 0) {
        try {
          setPipelineStage("VERIFYING");
          await analyzeTransaction(txId);
        } catch (e) {
          console.warn("Analysis trigger notification:", e);
        }
      }

      setPipelineStage("READY");
      await new Promise((resolve) => setTimeout(resolve, 400));
      router.push(`/dashboard/transactions/${txId}`);
    } catch (err) {
      console.error("Failed to launch custom transaction analysis:", err);
      setIsSubmitting(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!formData.projectName.trim()) {
        setStep1Error("Please enter a Project / Building Name to continue.");
        return;
      }
      setStep1Error("");
    }
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3);
    } else {
      handleLaunchAnalysis();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E7E5DF]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-[#14532D] font-mono">
              Step {currentStep} of 3
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1917]">
            Start a Property Transaction
          </h1>
          <p className="text-xs text-[#57534E] mt-1 max-w-xl">
            Upload the documents associated with a property transaction and let ClauseGuard analyze them together.
          </p>
        </div>

        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="text-xs">
            Cancel
          </Button>
        </Link>
      </div>

      {/* Stepper Progress Indicator */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: "1. Property Information" },
          { num: 2, label: "2. Upload Documents" },
          { num: 3, label: "3. Review & Analyze" },
        ].map((step) => {
          const isActive = currentStep === step.num;
          const isDone = currentStep > step.num;

          return (
            <div
              key={step.num}
              onClick={() => {
                if (isDone) setCurrentStep(step.num as 1 | 2 | 3);
              }}
              className={`p-3 rounded-lg border text-xs font-medium transition-all ${
                isActive
                  ? "border-[#14532D] bg-[#F0FDF4] text-[#14532D] font-semibold shadow-sm"
                  : isDone
                  ? "border-[#E7E5DF] bg-white text-[#1C1917] cursor-pointer hover:bg-[#F4F2EC]"
                  : "border-[#E7E5DF] bg-[#F4F2EC]/60 text-[#78716C] cursor-not-allowed"
              }`}
            >
              <span>{step.label}</span>
            </div>
          );
        })}
      </div>

      {/* STEP 1: Property Metadata */}
      {currentStep === 1 && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
            <Building2 className="w-4 h-4 text-[#14532D]" />
            <h2 className="text-sm font-semibold text-[#1C1917]">
              Basic Property &amp; Transaction Identification
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                Project / Building Name{" "}
                <span className="text-[#14532D]" aria-hidden="true">*</span>
                <span className="text-[10px] font-normal text-[#14532D] ml-1.5 font-semibold">
                  Required
                </span>
              </label>
              <input
                type="text"
                required
                value={formData.projectName}
                onChange={(e) => {
                  setFormData({ ...formData, projectName: e.target.value });
                  if (step1Error && e.target.value.trim()) setStep1Error("");
                }}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] placeholder:text-[#78716C] text-xs focus:outline-none focus:border-[#14532D]"
                placeholder="e.g. Emerald Heights"
              />
              {step1Error && (
                <p className="text-[11px] text-[#B91C1C] font-medium">{step1Error}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                Unit / Flat / Plot Identifier{" "}
                <span className="text-[#78716C] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] placeholder:text-[#78716C] text-xs focus:outline-none focus:border-[#14532D]"
                placeholder="e.g. Flat C-804"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                Promoter / Developer Name{" "}
                <span className="text-[#78716C] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.developer}
                onChange={(e) =>
                  setFormData({ ...formData, developer: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] placeholder:text-[#78716C] text-xs focus:outline-none focus:border-[#14532D]"
                placeholder="e.g. Skyline Urban Developers Pvt. Ltd."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                City / Jurisdiction{" "}
                <span className="text-[#78716C] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] placeholder:text-[#78716C] text-xs focus:outline-none focus:border-[#14532D]"
                placeholder="e.g. Hyderabad, Telangana"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                Approximate Agreed Consideration{" "}
                <span className="text-[#78716C] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={formData.approxPrice}
                onChange={(e) =>
                  setFormData({ ...formData, approxPrice: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] placeholder:text-[#78716C] text-xs focus:outline-none focus:border-[#14532D]"
                placeholder="e.g. ₹ 1,35,00,000"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#1C1917] font-medium block">
                Property Category{" "}
                <span className="text-[#78716C] font-normal">(Optional)</span>
              </label>
              <select
                value={formData.propertyType}
                onChange={(e) =>
                  setFormData({ ...formData, propertyType: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DF] text-[#1C1917] text-xs focus:outline-none focus:border-[#14532D]"
              >
                <option value="Residential Apartment">Residential Apartment</option>
                <option value="Independent Villa">Independent Villa</option>
                <option value="Plotted Development">Plotted Development</option>
                <option value="Commercial Office / Retail">Commercial Office / Retail</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {/* STEP 2: Document Dropzone */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <DocumentDropzone onFilesChanged={(f) => setFiles(f)} initialFiles={files} />
        </div>
      )}

      {/* STEP 3: Review & Initiate Analysis */}
      {currentStep === 3 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-[#E7E5DF] pb-3">
            <h2 className="text-sm font-semibold text-[#1C1917]">
              Ready to Initiate Multi-Document Verification
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              ClauseGuard will process the documents together to generate your cross-document intelligence report.
            </p>
          </div>

          {/* Review Summary */}
          <div className="grid grid-cols-2 gap-4 text-xs p-4 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
            <div>
              <span className="text-[10px] text-[#78716C] uppercase font-semibold block">
                Property
              </span>
              <p className="font-semibold text-[#1C1917]">
                {formData.projectName || "Custom Property"} ({formData.unit || "Unit"})
              </p>
              <p className="text-[#57534E] text-[11px]">{formData.developer || "Developer"}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#78716C] uppercase font-semibold block">
                Documents in Bundle
              </span>
              <p className="font-semibold text-[#14532D] font-mono">
                {files.length === 1
                  ? "1 Document Configured"
                  : `${files.length} Documents Configured`}
              </p>
              {files.length === 0 ? (
                <p className="text-[#78716C] text-[11px]">No documents uploaded</p>
              ) : files.length === 1 ? (
                <p className="text-[#57534E] text-[11px] truncate">
                  {files[0].name} (
                  {DOCUMENT_TYPE_LABELS.find((l) => l.value === files[0].documentType)?.shortLabel ||
                    files[0].documentType}
                  )
                </p>
              ) : (
                <p className="text-[#57534E] text-[11px] truncate">
                  {files
                    .map(
                      (f) =>
                        DOCUMENT_TYPE_LABELS.find((l) => l.value === f.documentType)?.shortLabel ||
                        f.documentType
                    )
                    .join(", ")}
                </p>
              )}
            </div>
          </div>

          {/* Configured Files Breakdown */}
          {files.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E7E5DF]">
              <span className="text-[10px] text-[#78716C] uppercase font-semibold block">
                Configured Documents ({files.length}):
              </span>
              <div className="space-y-1.5">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FilePlus2 className="w-3.5 h-3.5 text-[#14532D] flex-shrink-0" />
                      <span className="font-medium text-[#1C1917] truncate max-w-sm">
                        {file.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0] flex-shrink-0">
                      {DOCUMENT_TYPE_LABELS.find((l) => l.value === file.documentType)?.label ||
                        file.documentType}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-lg bg-[#F4F2EC]/75 border border-[#E7E5DF] text-xs space-y-2">
            <span className="font-semibold text-[#1C1917] block">
              What will be analyzed:
            </span>
            <ul className="space-y-1 text-[#57534E] text-[11px] list-disc list-inside">
              <li>Document text extraction and structural clause parsing</li>
              <li>Statutory compliance and RERA alignment benchmarking</li>
              {files.length > 1 ? (
                <>
                  <li>Cross-document consistency across {files.length} configured documents</li>
                  <li>Discrepancies in area, possession timelines, and consideration amounts</li>
                </>
              ) : files.length === 1 ? (
                <>
                  <li>Single-document clause risk analysis for {files[0].name}</li>
                  <li>Unilateral forfeiture and penalty clause detection</li>
                </>
              ) : (
                <li>Cross-document consistency and contractual risk analysis</li>
              )}
            </ul>
          </div>

          <LegalDisclaimerNotice variant="banner" />
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-[#E7E5DF]">
        {currentStep > 1 ? (
          <Button
            variant="outline"
            size="md"
            onClick={() => setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3)}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>
        ) : (
          <div />
        )}

        <Button
          variant="emerald"
          size="md"
          isLoading={isSubmitting}
          onClick={handleNextStep}
          className="gap-2"
        >
          {currentStep === 3 ? (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Launch Transaction Intelligence</span>
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>

      {/* AI Processing Status Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <ProcessingStatusPipeline
            currentStage={pipelineStage}
            title={`Analyzing ${formData.projectName.trim() || "Transaction"}`}
            subtitle="Ingesting, classifying statutory clauses, and running cross-document verification"
            className="w-full max-w-2xl border-[#BBF7D0]"
          />
        </div>
      )}
    </div>
  );
}

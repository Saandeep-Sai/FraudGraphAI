"use client";

import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Download,
  Database,
  ArrowRight,
} from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { useInvestigation } from "../../context/InvestigationContext";

export function ImportModal({ open, onClose }) {
  const { handleImport, handleLoadDemo } = useInvestigation();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [clientError, setClientError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetState = () => {
    setSelectedFile(null);
    setFilePreview(null);
    setClientError(null);
    setSubmitting(false);
    setImportResult(null);
  };

  const handleModalClose = () => {
    resetState();
    onClose();
  };

  const processFile = (file) => {
    if (!file) return;
    setClientError(null);
    setImportResult(null);

    if (!file.name.endsWith(".json")) {
      setClientError("Invalid file type: Dataset must be a .json file.");
      setSelectedFile(null);
      setFilePreview(null);
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const parsed = JSON.parse(text);
        const records = Array.isArray(parsed) ? parsed : parsed?.reports;
        if (!Array.isArray(records)) {
          setClientError("Expected a JSON array of reports, or an object with a \"reports\" array.");
          setFilePreview(null);
          return;
        }

        const validCount = records.filter((r) => r.report_id).length;
        setFilePreview({
          recordCount: records.length,
          validReportIdCount: validCount,
          fileSizeKb: (file.size / 1024).toFixed(1),
        });
      } catch (err) {
        setClientError(`Malformed JSON syntax: ${err.message}`);
        setFilePreview(null);
      }
    };
    reader.onerror = () => {
      setClientError("Failed to read file from disk.");
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    setSubmitting(true);
    setClientError(null);
    try {
      const result = await handleImport(selectedFile);
      setImportResult(result);
    } catch (err) {
      setClientError(err.message || "Import request failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLoad = () => {
    handleLoadDemo();
    setImportResult({
      message: "Benchmark synthetic dataset loaded successfully",
      summary: {
        received_reports: 9,
        accepted_reports: 9,
        input_indicators: 14,
        unique_indicators: 14,
      },
      validation_issues: [],
    });
  };

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title="Import Investigation Dataset"
      subtitle="Upload a structured scam report JSON dataset to extract and normalize relationship indicators."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Quick Benchmark Helper Banner */}
        <div className="p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Database className="w-4 h-4 text-[#7cb4d8] shrink-0" />
            <div className="text-xs truncate">
              <span className="font-semibold text-white">Sample Dataset:</span>{" "}
              <span className="text-[#9aa1ad]">2 campaigns, format variations & singletons.</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/synthetic_scam_reports_demo.json"
              download="synthetic_scam_reports_demo.json"
              className="text-[11px] font-mono-code text-[#eceef2] hover:text-white inline-flex items-center gap-1 px-2.5 py-1 bg-white/[0.04] border border-white/[0.06] rounded-md hover:bg-white/[0.08] transition-colors"
            >
              <Download className="w-3 h-3" />
              Download JSON
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleQuickDemoLoad}
              icon={Database}
            >
              Load Demo
            </Button>
          </div>
        </div>

        {/* Dropzone */}
        {!importResult ? (
          <>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 border border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging
                  ? "border-[#7cb4d8] bg-[#7cb4d8]/5"
                  : selectedFile
                  ? "border-white/[0.2] bg-white/[0.03]"
                  : "border-white/[0.08] hover:border-white/[0.18] bg-white/[0.02]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
              <UploadCloud
                className={`w-8 h-8 mb-2 ${
                  selectedFile ? "text-[#6fbf98]" : "text-[#9aa1ad]"
                }`}
              />
              <div className="text-xs font-semibold text-white">
                {selectedFile ? selectedFile.name : "Choose JSON file or drag and drop here"}
              </div>
              <p className="text-[11px] text-[#6b7280] mt-1 font-mono-code">
                Accepts JSON array of reports or dataset object
              </p>
            </div>

            {/* Client-side File Pre-check Info */}
            {filePreview && (
              <div className="p-3 bg-white/[0.02] border border-white/[0.06] rounded-xl text-xs space-y-1.5 font-mono-code">
                <div className="flex items-center justify-between text-white">
                  <span className="flex items-center gap-1.5 text-[#9ed4b8]">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    File syntax verified
                  </span>
                  <span className="text-[#6b7280]">{filePreview.fileSizeKb} KB</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[#9aa1ad] text-[11px]">
                  <div>Total records: <strong className="text-white">{filePreview.recordCount}</strong></div>
                  <div>Valid report IDs: <strong className="text-white">{filePreview.validReportIdCount}</strong></div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {clientError && (
              <div className="p-3 bg-[#e2727f]/10 border border-[#e2727f]/20 rounded-xl text-xs text-[#f0a3ab] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-semibold">Import Issue</div>
                  <div>{clientError}</div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
              <Button variant="ghost" onClick={handleModalClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!selectedFile || Boolean(clientError)}
                loading={submitting}
                onClick={handleSubmit}
                icon={UploadCloud}
              >
                Ingest & Process
              </Button>
            </div>
          </>
        ) : (
          /* Success Screen */
          <div className="space-y-4">
            <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-[#9ed4b8] font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Dataset Successfully Ingested</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center font-mono-code">
                <div className="p-2.5 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                  <div className="text-[10px] text-[#6b7280]">Accepted</div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {importResult.summary?.accepted_reports ?? importResult.reports_imported ?? 0}
                  </div>
                </div>
                <div className="p-2.5 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                  <div className="text-[10px] text-[#6b7280]">Indicators</div>
                  <div className="text-lg font-bold text-[#9ed4b8] tabular-nums">
                    {importResult.summary?.unique_indicators ?? importResult.indicators_normalized ?? 0}
                  </div>
                </div>
                <div className="p-2.5 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                  <div className="text-[10px] text-[#6b7280]">Duplicates</div>
                  <div className="text-lg font-bold text-[#a9cde6] tabular-nums">
                    {importResult.summary?.duplicate_indicator_observations ?? importResult.duplicates_merged ?? 0}
                  </div>
                </div>
                <div className="p-2.5 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                  <div className="text-[10px] text-[#6b7280]">Issues</div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {importResult.validation_issues?.length ?? 0}
                  </div>
                </div>
              </div>

              {/* Validation Warnings */}
              {importResult.validation_issues && importResult.validation_issues.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-white/[0.04]">
                  <div className="text-[11px] font-mono-code text-[#6b7280] uppercase">
                    Validation Warnings ({importResult.validation_issues.length})
                  </div>
                  <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                    {importResult.validation_issues.map((issue, idx) => (
                      <div
                        key={idx}
                        className="text-[11px] p-2 bg-white/[0.02] rounded border border-white/[0.04] text-[#9aa1ad] font-mono-code flex items-center justify-between"
                      >
                        <span>{issue.message}</span>
                        {issue.report_id && (
                          <span className="text-[#a9cde6]">{issue.report_id}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.06]">
              <Button variant="secondary" onClick={resetState}>
                Import Another
              </Button>
              <Button variant="primary" onClick={handleModalClose} icon={ArrowRight}>
                View Investigation
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

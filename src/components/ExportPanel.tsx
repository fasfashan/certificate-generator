import { useState } from "react";
import JSZip from "jszip";
import { jsPDF } from "jspdf";
import { Download, FileText, Loader2, Eye, Archive } from "lucide-react";
import type { TextLayer, CsvRow } from "../types";
import { renderCertificate, loadImage } from "../renderCertificate";

interface Props {
  templateUrl: string | null;
  layers: TextLayer[];
  csvData: CsvRow[];
  previewRow: number;
  onPreviewRowChange: (row: number) => void;
}

export default function ExportPanel({
  templateUrl,
  layers,
  csvData,
  previewRow,
  onPreviewRowChange,
}: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const hasCsvFields = layers.some((l) => l.isCsvField && l.csvColumn);
  const canGenerate = !!templateUrl && (csvData.length > 0 || !hasCsvFields);

  const generatePreview = async () => {
    if (!templateUrl) return;
    const img = await loadImage(templateUrl);
    const row = csvData.length > 0 ? csvData[previewRow] ?? csvData[0] : null;
    const canvas = await renderCertificate(img, layers, row);
    setPreviewUrl(canvas.toDataURL("image/png"));
  };

  const exportZip = async () => {
    if (!templateUrl) return;
    setExporting(true);
    setProgress(0);

    try {
      const img = await loadImage(templateUrl);
      const zip = new JSZip();
      const rows = csvData.length > 0 ? csvData : [{}];
      const total = rows.length;

      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const orientation = w >= h ? "landscape" : "portrait";

      for (let i = 0; i < total; i++) {
        const row = rows[i] as CsvRow;
        const canvas = await renderCertificate(img, layers, row);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

        // Create individual PDF
        const pdf = new jsPDF({ orientation, unit: "px", format: [w, h] });
        pdf.addImage(dataUrl, "JPEG", 0, 0, w, h);
        const pdfBlob = pdf.output("blob");

        // Use name column for filename if available
        const nameCol = layers.find((l) => l.isCsvField && l.csvColumn)?.csvColumn;
        const fileName = nameCol && row[nameCol]
          ? `${row[nameCol].replace(/[^a-zA-Z0-9 ]/g, "").trim()}.pdf`
          : `certificate_${i + 1}.pdf`;

        zip.file(fileName, pdfBlob);
        setProgress(Math.round(((i + 1) / total) * 100));

        // Yield to browser between renders
        if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0));
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "certificates.zip");
    } finally {
      setExporting(false);
      setProgress(0);
    }
  };

  const exportPdf = async () => {
    if (!templateUrl) return;
    setExporting(true);
    setProgress(0);

    try {
      const img = await loadImage(templateUrl);
      const rows = csvData.length > 0 ? csvData : [{}];
      const total = rows.length;

      // Determine orientation from template
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const orientation = w >= h ? "landscape" : "portrait";
      const pdf = new jsPDF({ orientation, unit: "px", format: [w, h] });

      for (let i = 0; i < total; i++) {
        if (i > 0) pdf.addPage([w, h], orientation);
        const row = rows[i] as CsvRow;
        const canvas = await renderCertificate(img, layers, row);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        pdf.addImage(dataUrl, "JPEG", 0, 0, w, h);
        setProgress(Math.round(((i + 1) / total) * 100));

        if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0));
      }

      pdf.save("certificates.pdf");
    } finally {
      setExporting(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        <Download className="inline-block w-4 h-4 mr-1 -mt-0.5" />
        Export
      </h2>

      {/* Preview row selector */}
      {csvData.length > 0 && (
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Preview Row</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={csvData.length - 1}
              value={previewRow}
              onChange={(e) => onPreviewRowChange(Number(e.target.value))}
              className="flex-1"
            />
            <span className="text-xs text-gray-600 w-8 text-center">{previewRow + 1}</span>
          </div>
        </div>
      )}

      {/* Preview button */}
      <button
        disabled={!templateUrl}
        onClick={generatePreview}
        className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 text-sm font-medium rounded-xl px-4 py-2.5 cursor-pointer transition-colors"
      >
        <Eye className="w-4 h-4" />
        Generate Preview
      </button>

      {/* Preview image */}
      {previewUrl && (
        <img
          src={previewUrl}
          alt="Certificate preview"
          className="rounded-lg border border-gray-200 w-full object-contain"
        />
      )}

      {/* Export buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          disabled={!canGenerate || exporting}
          onClick={exportZip}
          className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl px-3 py-2.5 cursor-pointer transition-colors"
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
          ZIP PDF
        </button>
        <button
          disabled={!canGenerate || exporting}
          onClick={exportPdf}
          className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl px-3 py-2.5 cursor-pointer transition-colors"
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          Single PDF
        </button>
      </div>

      {/* Progress bar */}
      {exporting && (
        <div className="space-y-1">
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 text-center">{progress}% complete</p>
        </div>
      )}
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

import { useRef } from "react";
import Papa from "papaparse";
import { FileSpreadsheet, Upload, Table, X } from "lucide-react";
import type { CsvRow } from "../types";

interface Props {
  csvData: CsvRow[];
  csvColumns: string[];
  onCsvLoad: (data: CsvRow[], columns: string[]) => void;
  onCsvClear: () => void;
}

export default function CsvUploader({ csvData, csvColumns, onCsvLoad, onCsvClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const cols = results.meta.fields ?? [];
        onCsvLoad(results.data, cols);
      },
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        <FileSpreadsheet className="inline-block w-4 h-4 mr-1 -mt-0.5" />
        CSV Data
      </h2>

      {csvData.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors"
        >
          <Upload className="mx-auto w-8 h-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">
            Upload a <strong>.csv</strong> file
          </p>
          <p className="text-xs text-gray-400 mt-1">Drag & drop or click to browse</p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-600">
              <Table className="inline w-3 h-3 mr-0.5 -mt-px" />
              <strong>{csvData.length}</strong> rows &middot;{" "}
              <strong>{csvColumns.length}</strong> columns
            </p>
            <button
              onClick={onCsvClear}
              className="text-xs text-red-500 hover:text-red-700 cursor-pointer flex items-center gap-0.5"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          </div>

          {/* Mini preview table */}
          <div className="max-h-48 overflow-auto rounded-lg border border-gray-200 text-xs">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-2 py-1 text-left font-medium text-gray-500">#</th>
                  {csvColumns.map((c) => (
                    <th key={c} className="px-2 py-1 text-left font-medium text-gray-500 whitespace-nowrap">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {csvData.slice(0, 10).map((row, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    <td className="px-2 py-1 text-gray-400">{i + 1}</td>
                    {csvColumns.map((c) => (
                      <td key={c} className="px-2 py-1 whitespace-nowrap">{row[c]}</td>
                    ))}
                  </tr>
                ))}
                {csvData.length > 10 && (
                  <tr className="border-t border-gray-100">
                    <td colSpan={csvColumns.length + 1} className="px-2 py-1 text-center text-gray-400">
                      … {csvData.length - 10} more rows
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

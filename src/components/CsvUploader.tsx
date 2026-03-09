import { useRef } from "react";
import Papa from "papaparse";
import { FileSpreadsheet, Upload, Table as TableIcon, X } from "lucide-react";
import type { CsvRow } from "../types";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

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
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center">
        <FileSpreadsheet className="w-4 h-4 mr-2" />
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
            <p className="text-xs text-gray-600 flex items-center">
              <TableIcon className="w-3 h-3 mr-1" />
              <strong>{csvData.length}</strong>&nbsp;rows &middot;&nbsp;
              <strong>{csvColumns.length}</strong>&nbsp;columns
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCsvClear}
              className="h-6 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <X className="w-3 h-3 mr-1" />
              Clear
            </Button>
          </div>

          {/* Mini preview table */}
          <div className="max-h-48 overflow-auto rounded-md border text-xs">
            <Table>
              <TableHeader className="bg-gray-50 sticky top-0 shadow-sm">
                <TableRow>
                  <TableHead className="w-[40px] px-2 py-1 h-8">#</TableHead>
                  {csvColumns.map((c) => (
                    <TableHead key={c} className="px-2 py-1 h-8 whitespace-nowrap">{c}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {csvData.slice(0, 10).map((row, i) => (
                  <TableRow key={i}>
                    <TableCell className="px-2 py-1 text-gray-400 border-r">{i + 1}</TableCell>
                    {csvColumns.map((c) => (
                      <TableCell key={c} className="px-2 py-1 whitespace-nowrap max-w-[150px] truncate">{row[c]}</TableCell>
                    ))}
                  </TableRow>
                ))}
                {csvData.length > 10 && (
                  <TableRow>
                    <TableCell colSpan={csvColumns.length + 1} className="px-2 py-2 text-center text-gray-400 bg-gray-50/50">
                      … {csvData.length - 10} more rows
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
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

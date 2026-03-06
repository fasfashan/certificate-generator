import { type TextLayer, FONT_FAMILIES } from "../types";
import { Trash2, GripVertical, Type, Bold } from "lucide-react";

interface Props {
  layer: TextLayer;
  csvColumns: string[];
  onChange: (updated: TextLayer) => void;
  onRemove: () => void;
}

export default function LayerControls({ layer, csvColumns, onChange, onRemove }: Props) {
  const set = <K extends keyof TextLayer>(key: K, value: TextLayer[K]) =>
    onChange({ ...layer, [key]: value });

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 space-y-3 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <GripVertical className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-semibold text-gray-700 truncate max-w-[140px]">
            {layer.label}
          </span>
        </div>
        <button
          onClick={onRemove}
          className="text-red-400 hover:text-red-600 transition-colors cursor-pointer"
          title="Remove layer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Text content */}
      <div>
        <label className="text-xs text-gray-500 mb-0.5 block">
          <Type className="inline w-3 h-3 mr-0.5 -mt-px" />
          Default Text
        </label>
        <input
          type="text"
          value={layer.text}
          onChange={(e) => set("text", e.target.value)}
          className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      {/* CSV mapping */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1 text-xs text-gray-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={layer.isCsvField}
            onChange={(e) => set("isCsvField", e.target.checked)}
            className="rounded"
          />
          Map to CSV column
        </label>
        {layer.isCsvField && (
          <select
            value={layer.csvColumn}
            onChange={(e) => set("csvColumn", e.target.value)}
            className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">— Select column —</option>
            {csvColumns.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        )}
      </div>

      {/* Font family & size */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Font</label>
          <select
            value={layer.fontFamily}
            onChange={(e) => set("fontFamily", e.target.value)}
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Size (px)</label>
          <input
            type="number"
            min={8}
            max={200}
            value={layer.fontSize}
            onChange={(e) => set("fontSize", Number(e.target.value))}
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
      </div>

      {/* Color, bold, alignment, maxWidth */}
      <div className="grid grid-cols-4 gap-2 items-end">
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Color</label>
          <input
            type="color"
            value={layer.color}
            onChange={(e) => set("color", e.target.value)}
            className="w-full h-8 rounded-lg border border-gray-200 cursor-pointer"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Bold</label>
          <button
            onClick={() => set("bold", !layer.bold)}
            className={`w-full h-8 flex items-center justify-center rounded-lg border text-xs cursor-pointer transition-colors ${
              layer.bold
                ? "bg-indigo-100 border-indigo-400 text-indigo-700"
                : "border-gray-200 text-gray-500 hover:bg-gray-50"
            }`}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Align</label>
          <select
            value={layer.align}
            onChange={(e) => set("align", e.target.value as TextLayer["align"])}
            className="w-full text-xs border border-gray-200 rounded-lg px-1 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-0.5 block">Max W</label>
          <input
            type="number"
            min={50}
            max={2000}
            step={10}
            value={layer.maxWidth}
            onChange={(e) => set("maxWidth", Number(e.target.value))}
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
      </div>
    </div>
  );
}

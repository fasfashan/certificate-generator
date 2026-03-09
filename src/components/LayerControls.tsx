import { type TextLayer, FONT_FAMILIES } from "../types";
import { Trash2, GripVertical, Type, Bold } from "lucide-react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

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
    <div className="bg-white border rounded-xl p-3 space-y-3 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground truncate max-w-[140px]">
            {layer.label}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50"
          title="Remove layer"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Text content */}
      <div>
        <Label className="text-xs text-muted-foreground mb-1 flex items-center font-normal">
          <Type className="w-3 h-3 mr-1" />
          Default Text
        </Label>
        <Input
          type="text"
          value={layer.text}
          onChange={(e) => set("text", e.target.value)}
          className="h-8 text-xs"
        />
      </div>

      {/* CSV mapping */}
      <div className="flex flex-col gap-2">
        <Label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer font-normal select-none">
          <input
            type="checkbox"
            checked={layer.isCsvField}
            onChange={(e) => set("isCsvField", e.target.checked)}
            className="rounded border-gray-300 w-3.5 h-3.5 accent-primary"
          />
          Map to CSV column
        </Label>
        {layer.isCsvField && (
          <Select
            value={layer.csvColumn || ""}
            onValueChange={(value) => onChange({ ...layer, csvColumn: value as string })}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="— Select column —" />
            </SelectTrigger>
            <SelectContent>
              {csvColumns.map((c) => (
                <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Font family & size */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal">Font</Label>
          <Select
            value={layer.fontFamily || ""}
            onValueChange={(value) => onChange({ ...layer, fontFamily: value as string })}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Font" />
            </SelectTrigger>
            <SelectContent>
              {FONT_FAMILIES.map((f) => (
                <SelectItem key={f} value={f} style={{ fontFamily: f }} className="text-xs">
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal">Size (px)</Label>
          <Input
            type="number"
            min={8}
            max={200}
            value={layer.fontSize}
            onChange={(e) => set("fontSize", Number(e.target.value))}
            className="h-8 text-xs"
          />
        </div>
      </div>

      {/* Color, bold, alignment, maxWidth */}
      <div className="grid grid-cols-4 gap-2 items-end">
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal">Color</Label>
          <Input
            type="color"
            value={layer.color}
            onChange={(e) => set("color", e.target.value)}
            className="h-8 p-1 w-full cursor-pointer"
          />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal text-center">Bold</Label>
          <Button
            variant={layer.bold ? "default" : "outline"}
            size="sm"
            onClick={() => set("bold", !layer.bold)}
            className="h-8 w-full p-0"
          >
            <Bold className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal">Align</Label>
          <Select
            value={layer.align}
            onValueChange={(value) => onChange({ ...layer, align: value as TextLayer["align"] })}
          >
            <SelectTrigger className="h-8 text-xs px-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left" className="text-xs">Left</SelectItem>
              <SelectItem value="center" className="text-xs">Center</SelectItem>
              <SelectItem value="right" className="text-xs">Right</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block font-normal">Max W</Label>
          <Input
            type="number"
            min={50}
            max={2000}
            step={10}
            value={layer.maxWidth}
            onChange={(e) => set("maxWidth", Number(e.target.value))}
            className="h-8 text-xs px-2"
          />
        </div>
      </div>
    </div>
  );
}

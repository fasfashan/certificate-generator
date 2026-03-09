import { useRef } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "./ui/button";

interface Props {
  onTemplateLoad: (dataUrl: string) => void;
  templateUrl: string | null;
}

export default function TemplateUploader({ onTemplateLoad, templateUrl }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      onTemplateLoad(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center">
        <ImageIcon className="w-4 h-4 mr-2" />
        Template
      </h2>

      {!templateUrl ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors"
        >
          <Upload className="mx-auto w-10 h-10 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">
            Drag & drop a <strong>PNG / JPG</strong> template here
          </p>
          <p className="text-xs text-gray-400 mt-1">or click to browse</p>
        </div>
      ) : (
        <div className="relative group">
          <img
            src={templateUrl}
            alt="Template preview"
            className="rounded-lg border border-gray-200 w-full object-contain max-h-40"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              Replace Template
            </Button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

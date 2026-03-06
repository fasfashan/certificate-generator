import { useState, useCallback } from "react";
import { Plus, Award } from "lucide-react";
import TemplateUploader from "./components/TemplateUploader";
import CanvasEditor from "./components/CanvasEditor";
import LayerControls from "./components/LayerControls";
import CsvUploader from "./components/CsvUploader";
import ExportPanel from "./components/ExportPanel";
import { createDefaultLayer } from "./types";
import type { TextLayer, CsvRow } from "./types";

let layerCounter = 0;

function App() {
  // Template
  const [templateUrl, setTemplateUrl] = useState<string | null>(null);

  // Text layers
  const [layers, setLayers] = useState<TextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // CSV data
  const [csvData, setCsvData] = useState<CsvRow[]>([]);
  const [csvColumns, setCsvColumns] = useState<string[]>([]);

  // Preview
  const [previewRow, setPreviewRow] = useState(0);

  // --- Layer helpers ---
  const addLayer = () => {
    layerCounter++;
    const id = `layer-${layerCounter}`;
    const newLayer = createDefaultLayer(id, `Text ${layerCounter}`);
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(id);
  };

  const updateLayer = useCallback((updated: TextLayer) => {
    setLayers((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  }, []);

  const removeLayer = useCallback((id: string) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    setSelectedLayerId((prev) => (prev === id ? null : prev));
  }, []);

  const moveLayer = useCallback((id: string, x: number, y: number) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, x: Math.round(x), y: Math.round(y) } : l)),
    );
  }, []);

  // --- CSV helpers ---
  const handleCsvLoad = (data: CsvRow[], columns: string[]) => {
    setCsvData(data);
    setCsvColumns(columns);
    setPreviewRow(0);
  };

  const handleCsvClear = () => {
    setCsvData([]);
    setCsvColumns([]);
    setPreviewRow(0);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3 shadow-sm">
        <Award className="w-7 h-7 text-indigo-600" />
        <h1 className="text-lg font-bold text-gray-800 tracking-tight">
          Certificate Generator
        </h1>
        <span className="text-xs bg-indigo-100 text-indigo-700 font-medium px-2 py-0.5 rounded-full">
          Client-Side
        </span>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 border-r border-gray-200 bg-white overflow-y-auto p-4 space-y-6 flex-shrink-0">
          <TemplateUploader templateUrl={templateUrl} onTemplateLoad={setTemplateUrl} />

          {/* Layer list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Text Layers
              </h2>
              <button
                onClick={addLayer}
                disabled={!templateUrl}
                className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-lg px-2.5 py-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {layers.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">
                {templateUrl
                  ? 'Click "Add" to create a text layer'
                  : "Upload a template first"}
              </p>
            )}

            <div className="space-y-2">
              {layers.map((layer) => (
                <div
                  key={layer.id}
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`cursor-pointer rounded-xl transition-all ${
                    selectedLayerId === layer.id
                      ? "ring-2 ring-indigo-400"
                      : ""
                  }`}
                >
                  <LayerControls
                    layer={layer}
                    csvColumns={csvColumns}
                    onChange={updateLayer}
                    onRemove={() => removeLayer(layer.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center — Canvas */}
        <main className="flex-1 bg-gray-100 p-6 flex items-start justify-center overflow-auto">
          <CanvasEditor
            templateUrl={templateUrl}
            layers={layers}
            onLayerMove={moveLayer}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
          />
        </main>

        {/* Right Sidebar */}
        <aside className="w-80 border-l border-gray-200 bg-white overflow-y-auto p-4 space-y-6 flex-shrink-0">
          <CsvUploader
            csvData={csvData}
            csvColumns={csvColumns}
            onCsvLoad={handleCsvLoad}
            onCsvClear={handleCsvClear}
          />

          <ExportPanel
            templateUrl={templateUrl}
            layers={layers}
            csvData={csvData}
            previewRow={previewRow}
            onPreviewRowChange={setPreviewRow}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;


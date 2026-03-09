import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import TemplateUploader from "./components/TemplateUploader";
import CanvasEditor from "./components/CanvasEditor";
import LayerControls from "./components/LayerControls";
import CsvUploader from "./components/CsvUploader";
import ExportPanel from "./components/ExportPanel";
import { createDefaultLayer } from "./types";
import type { TextLayer, CsvRow } from "./types";
import { Button } from "./components/ui/button";
import Login from "./components/Login";

let layerCounter = 0;

interface AppProps {
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
}

function App({ setIsAuthenticated }: AppProps) {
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
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header */}
      <header className="bg-background border-b px-6 py-3 flex items-center justify-between shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Murni Logo" className="h-7 w-auto" />
          <h1 className="text-lg font-bold tracking-tight">
            Certificate Generator
          </h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            localStorage.removeItem("auth");
            setIsAuthenticated(false);
          }}
        >
          Log out
        </Button>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 border-r bg-background overflow-y-auto p-5 space-y-6 flex-shrink-0">
          <TemplateUploader templateUrl={templateUrl} onTemplateLoad={setTemplateUrl} />

          {/* Layer list */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                Text Layers
              </h2>
              <Button
                onClick={addLayer}
                disabled={!templateUrl}
                size="sm"
                className="h-7 text-xs px-2.5"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add
              </Button>
            </div>

            {layers.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-6 border border-dashed rounded-xl">
                {templateUrl
                  ? 'Click "Add" to create a text layer'
                  : "Upload a template first"}
              </p>
            )}

            <div className="space-y-3">
              {layers.map((layer) => (
                <div
                  key={layer.id}
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`cursor-pointer rounded-xl transition-all ${selectedLayerId === layer.id
                    ? "ring-2 ring-primary ring-offset-2"
                    : "opacity-80 hover:opacity-100"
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
        <main className="flex-1 bg-muted/30 p-8 flex items-start justify-center overflow-auto relative">
          <CanvasEditor
            templateUrl={templateUrl}
            layers={layers}
            onLayerMove={moveLayer}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
          />
        </main>

        {/* Right Sidebar */}
        <aside className="w-80 border-l bg-background overflow-y-auto p-5 space-y-8 flex-shrink-0">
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

export default function AppWrapper() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => localStorage.getItem("auth") === "true");

  if (!isAuthenticated) {
    return (
      <Login
        onLogin={() => {
          localStorage.setItem("auth", "true");
          setIsAuthenticated(true);
        }}
      />
    );
  }

  return <App setIsAuthenticated={setIsAuthenticated} />;
}


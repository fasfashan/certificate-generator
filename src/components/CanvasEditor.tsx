import { useRef, useEffect, useState, useCallback } from "react";
import type { TextLayer } from "../types";

interface Props {
  templateUrl: string | null;
  layers: TextLayer[];
  onLayerMove: (id: string, x: number, y: number) => void;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
}

export default function CanvasEditor({
  templateUrl,
  layers,
  onLayerMove,
  selectedLayerId,
  onSelectLayer,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState(1);
  const dragRef = useRef<{
    layerId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Load template image
  useEffect(() => {
    if (!templateUrl) {
      setImg(null);
      return;
    }
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = templateUrl;
  }, [templateUrl]);

  // Compute scale to fit container
  useEffect(() => {
    if (!img || !containerRef.current) return;
    const containerW = containerRef.current.clientWidth;
    const s = Math.min(1, containerW / img.naturalWidth);
    setScale(s);
  }, [img]);

  // Redraw canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    for (const layer of layers) {
      const weight = layer.bold ? "bold" : "normal";
      let fontSize = layer.fontSize;

      // Auto-scale
      ctx.font = `${weight} ${fontSize}px "${layer.fontFamily}"`;
      while (fontSize > 8) {
        const m = ctx.measureText(layer.text);
        if (m.width <= layer.maxWidth) break;
        fontSize--;
        ctx.font = `${weight} ${fontSize}px "${layer.fontFamily}"`;
      }

      ctx.fillStyle = layer.color;
      ctx.textBaseline = "top";

      let drawX = layer.x;
      const measured = ctx.measureText(layer.text);
      if (layer.align === "center") {
        drawX = layer.x - measured.width / 2;
      } else if (layer.align === "right") {
        drawX = layer.x - measured.width;
      }

      ctx.fillText(layer.text, drawX, layer.y);

      // Draw selection box
      if (layer.id === selectedLayerId) {
        const textWidth = measured.width;
        const textHeight = fontSize * 1.2;
        const boxX = drawX;
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 3]);
        ctx.strokeRect(boxX - 4, layer.y - 4, textWidth + 8, textHeight + 8);
        ctx.setLineDash([]);
      }
    }
  }, [img, layers, selectedLayerId]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Convert mouse event coordinates to canvas-space
  const toCanvasCoords = (e: React.MouseEvent): { cx: number; cy: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
    return { cx, cy };
  };

  // Hit-test layers (top-most first)
  const hitTest = (cx: number, cy: number): TextLayer | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d")!;

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const weight = layer.bold ? "bold" : "normal";
      ctx.font = `${weight} ${layer.fontSize}px "${layer.fontFamily}"`;
      const m = ctx.measureText(layer.text);
      const textWidth = m.width;
      const textHeight = layer.fontSize * 1.2;

      let left = layer.x;
      if (layer.align === "center") left = layer.x - textWidth / 2;
      else if (layer.align === "right") left = layer.x - textWidth;

      if (
        cx >= left - 8 &&
        cx <= left + textWidth + 8 &&
        cy >= layer.y - 8 &&
        cy <= layer.y + textHeight + 8
      ) {
        return layer;
      }
    }
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const { cx, cy } = toCanvasCoords(e);
    const hit = hitTest(cx, cy);
    if (hit) {
      onSelectLayer(hit.id);
      dragRef.current = {
        layerId: hit.id,
        offsetX: cx - hit.x,
        offsetY: cy - hit.y,
      };
    } else {
      onSelectLayer(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    const { cx, cy } = toCanvasCoords(e);
    onLayerMove(
      dragRef.current.layerId,
      cx - dragRef.current.offsetX,
      cy - dragRef.current.offsetY,
    );
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  if (!templateUrl) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Upload a template to get started
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full overflow-auto">
      <canvas
        ref={canvasRef}
        style={{
          width: img ? img.naturalWidth * scale : "100%",
          height: img ? img.naturalHeight * scale : "auto",
          // eslint-disable-next-line react-hooks/refs
          cursor: dragRef.current ? "grabbing" : "default",
        }}
        className="rounded-xl shadow-lg border border-gray-200 mx-auto block"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}

import type { TextLayer, CsvRow } from "./types";

/**
 * Render a single certificate to an offscreen canvas.
 * Returns a canvas element with the certificate drawn on it.
 */
export async function renderCertificate(
  templateImg: HTMLImageElement,
  layers: TextLayer[],
  rowData: CsvRow | null,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = templateImg.naturalWidth;
  canvas.height = templateImg.naturalHeight;
  const ctx = canvas.getContext("2d")!;

  // Draw the template background
  ctx.drawImage(templateImg, 0, 0);

  // Draw each text layer
  for (const layer of layers) {
    const text = layer.isCsvField && rowData && layer.csvColumn
      ? (rowData[layer.csvColumn] ?? layer.text)
      : layer.text;

    // Calculate auto-scaled font size
    const fontSize = getAutoFontSize(ctx, text, layer);

    const weight = layer.bold ? "bold" : "normal";
    ctx.font = `${weight} ${fontSize}px "${layer.fontFamily}"`;
    ctx.fillStyle = layer.color;
    ctx.textBaseline = "top";

    // Calculate x position based on alignment
    let drawX = layer.x;
    const measured = ctx.measureText(text);
    if (layer.align === "center") {
      drawX = layer.x - measured.width / 2;
    } else if (layer.align === "right") {
      drawX = layer.x - measured.width;
    }

    ctx.fillText(text, drawX, layer.y);
  }

  return canvas;
}

/**
 * Auto-scale font size so the text fits within the layer's maxWidth.
 */
function getAutoFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  layer: TextLayer,
): number {
  let size = layer.fontSize;
  const weight = layer.bold ? "bold" : "normal";

  // Start with specified size and shrink if needed
  while (size > 8) {
    ctx.font = `${weight} ${size}px "${layer.fontFamily}"`;
    const m = ctx.measureText(text);
    if (m.width <= layer.maxWidth) break;
    size -= 1;
  }

  return size;
}

/**
 * Convert a canvas to a Blob (PNG).
 */
export function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png", quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob returned null"));
      },
      type,
      quality,
    );
  });
}

/**
 * Load an image from a data URL / object URL.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

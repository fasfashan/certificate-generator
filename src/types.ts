export interface TextLayer {
  id: string;
  label: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: "left" | "center" | "right";
  isCsvField: boolean;
  csvColumn: string;
  maxWidth: number;
  bold: boolean;
}

export interface CsvRow {
  [key: string]: string;
}

export const FONT_FAMILIES = [
  "Inter",
  "Playfair Display",
  "Roboto",
  "Montserrat",
  "Open Sans",
  "Lato",
  "Poppins",
] as const;

export function createDefaultLayer(id: string, label: string): TextLayer {
  return {
    id,
    label,
    text: label,
    x: 400,
    y: 300,
    fontSize: 32,
    fontFamily: "Inter",
    color: "#000000",
    align: "center",
    isCsvField: false,
    csvColumn: "",
    maxWidth: 600,
    bold: false,
  };
}

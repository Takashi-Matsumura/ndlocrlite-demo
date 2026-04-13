import { XMLParser } from "fast-xml-parser";
import type {
  LineType,
  OcrFigureBlock,
  OcrLine,
  OcrPage,
  OcrPolygon,
  OcrTextBlock,
} from "./ocr-types";

const KNOWN_TYPES: LineType[] = [
  "本文",
  "タイトル本文",
  "キャプション",
  "ノンブル",
  "図版",
  "柱",
];

function coerceType(raw: unknown): LineType {
  const s = typeof raw === "string" ? raw : "";
  return (KNOWN_TYPES as readonly string[]).includes(s)
    ? (s as LineType)
    : "その他";
}

function toNum(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function toNumOrNull(v: unknown): number | null {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function asArray<T>(v: T | T[] | undefined): T[] {
  if (v === undefined) return [];
  return Array.isArray(v) ? v : [v];
}

function parsePoints(raw: unknown): Array<[number, number]> {
  if (typeof raw !== "string") return [];
  const nums = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  const pts: Array<[number, number]> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    pts.push([nums[i], nums[i + 1]]);
  }
  return pts;
}

export function parseOcrXml(xml: string): OcrPage {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    isArray: (name) => ["TEXTBLOCK", "LINE", "BLOCK", "SHAPE", "POLYGON"].includes(name),
  });
  const doc = parser.parse(xml) as {
    OCRDATASET?: { PAGE?: { [k: string]: unknown } };
  };
  const pageNode = doc.OCRDATASET?.PAGE as
    | {
        IMAGENAME?: string;
        WIDTH?: string | number;
        HEIGHT?: string | number;
        TEXTBLOCK?: Array<{
          CONF?: string | number;
          LINE?: Array<Record<string, unknown>>;
          SHAPE?: Array<{ POLYGON?: Array<{ POINTS?: string }> }>;
        }>;
        BLOCK?: Array<{
          TYPE?: string;
          X?: string | number;
          Y?: string | number;
          WIDTH?: string | number;
          HEIGHT?: string | number;
          CONF?: string | number;
        }>;
      }
    | undefined;

  if (!pageNode) {
    throw new Error("Invalid NDLOCR XML: missing OCRDATASET/PAGE");
  }

  const imageName = String(pageNode.IMAGENAME ?? "");
  const pageWidth = toNum(pageNode.WIDTH);
  const pageHeight = toNum(pageNode.HEIGHT);

  const textBlocks: OcrTextBlock[] = [];
  const textBlockNodes = pageNode.TEXTBLOCK ?? [];
  textBlockNodes.forEach((tbNode, tbIndex) => {
    const tbConf = toNum(tbNode.CONF);
    const lineNodes = tbNode.LINE ?? [];

    const lines: OcrLine[] = lineNodes.map((lineNode, i) => {
      const width = toNum(lineNode.WIDTH);
      const height = toNum(lineNode.HEIGHT);
      const isVertical = height > width * 1.5;
      return {
        id: `tb${tbIndex}-ln${i}`,
        type: coerceType(lineNode.TYPE),
        x: toNum(lineNode.X),
        y: toNum(lineNode.Y),
        width,
        height,
        conf: toNumOrNull(lineNode.CONF),
        order: toNumOrNull(lineNode.ORDER) ?? Number.MAX_SAFE_INTEGER,
        string: String(lineNode.STRING ?? ""),
        isVertical,
        textBlockIndex: tbIndex,
      };
    });

    // bbox from lines
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const l of lines) {
      if (l.x < minX) minX = l.x;
      if (l.y < minY) minY = l.y;
      if (l.x + l.width > maxX) maxX = l.x + l.width;
      if (l.y + l.height > maxY) maxY = l.y + l.height;
    }
    const bbox =
      lines.length > 0
        ? { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
        : { x: 0, y: 0, width: 0, height: 0 };

    let polygon: OcrPolygon | null = null;
    const shape = tbNode.SHAPE?.[0];
    const poly = shape?.POLYGON?.[0];
    if (poly?.POINTS) {
      const points = parsePoints(poly.POINTS);
      if (points.length >= 3) polygon = { points };
    }

    textBlocks.push({
      id: `tb${tbIndex}`,
      index: tbIndex,
      conf: tbConf,
      lines,
      polygon,
      bbox,
    });
  });

  const figureBlocks: OcrFigureBlock[] = asArray(pageNode.BLOCK).map((b, i) => ({
    id: `bk${i}`,
    type: coerceType(b.TYPE),
    x: toNum(b.X),
    y: toNum(b.Y),
    width: toNum(b.WIDTH),
    height: toNum(b.HEIGHT),
    conf: toNum(b.CONF),
  }));

  const orderedLines = textBlocks
    .flatMap((tb) => tb.lines)
    .filter((l) => l.order !== Number.MAX_SAFE_INTEGER)
    .sort((a, b) => a.order - b.order);

  return {
    imageName,
    width: pageWidth,
    height: pageHeight,
    textBlocks,
    figureBlocks,
    orderedLines,
  };
}

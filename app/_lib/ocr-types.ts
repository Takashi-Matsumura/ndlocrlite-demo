export type LineType =
  | "本文"
  | "タイトル本文"
  | "キャプション"
  | "ノンブル"
  | "図版"
  | "柱"
  | "その他";

export interface OcrLine {
  id: string;
  type: LineType;
  x: number;
  y: number;
  width: number;
  height: number;
  conf: number | null;
  order: number;
  string: string;
  isVertical: boolean;
  textBlockIndex: number;
}

export interface OcrPolygon {
  points: Array<[number, number]>;
}

export interface OcrTextBlock {
  id: string;
  index: number;
  conf: number;
  lines: OcrLine[];
  polygon: OcrPolygon | null;
  bbox: { x: number; y: number; width: number; height: number };
}

export interface OcrFigureBlock {
  id: string;
  type: LineType;
  x: number;
  y: number;
  width: number;
  height: number;
  conf: number;
}

export interface OcrPage {
  imageName: string;
  width: number;
  height: number;
  textBlocks: OcrTextBlock[];
  figureBlocks: OcrFigureBlock[];
  orderedLines: OcrLine[];
}

export interface SampleMeta {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  viz: string;
  xml: string;
  sourceUrl: string;
  citation: string;
}

export interface SampleData {
  meta: SampleMeta;
  page: OcrPage;
}

export type FeatureKey = "layout" | "order" | "conf" | "text";

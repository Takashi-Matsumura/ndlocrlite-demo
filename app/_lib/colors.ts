import type { LineType } from "./ocr-types";

export const TYPE_COLOR: Record<LineType, { stroke: string; fill: string; label: string }> = {
  本文: { stroke: "#2f5d8a", fill: "rgba(47, 93, 138, 0.12)", label: "本文" },
  タイトル本文: {
    stroke: "#b54a2a",
    fill: "rgba(181, 74, 42, 0.18)",
    label: "タイトル本文",
  },
  キャプション: {
    stroke: "#6a7d3a",
    fill: "rgba(106, 125, 58, 0.16)",
    label: "キャプション",
  },
  ノンブル: { stroke: "#8a6f2f", fill: "rgba(138, 111, 47, 0.18)", label: "ノンブル" },
  図版: { stroke: "#7a3b7a", fill: "rgba(122, 59, 122, 0.14)", label: "図版" },
  柱: { stroke: "#3b6a7a", fill: "rgba(59, 106, 122, 0.16)", label: "柱" },
  その他: { stroke: "#555", fill: "rgba(85, 85, 85, 0.12)", label: "その他" },
};

export const ALL_TYPES: LineType[] = [
  "本文",
  "タイトル本文",
  "キャプション",
  "ノンブル",
  "図版",
  "柱",
  "その他",
];

/**
 * 信頼度(0..1)を赤(0) → 橙 → 緑(1) のHSLで返す。nullは灰色。
 */
export function confToColor(conf: number | null): string {
  if (conf === null || Number.isNaN(conf)) return "#9aa0a6";
  const c = Math.max(0, Math.min(1, conf));
  const hue = Math.round(c * 120);
  return `hsl(${hue}, 65%, 48%)`;
}

export function confToFill(conf: number | null, opacity = 0.35): string {
  if (conf === null || Number.isNaN(conf)) return "rgba(154, 160, 166, 0.25)";
  const c = Math.max(0, Math.min(1, conf));
  const hue = Math.round(c * 120);
  return `hsla(${hue}, 70%, 50%, ${opacity})`;
}

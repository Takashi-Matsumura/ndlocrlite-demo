import type { SampleMeta } from "./ocr-types";

export const SAMPLES: readonly SampleMeta[] = [
  {
    slug: "2531162_0024",
    title: "国立国会図書館スタッフ・マニュアル E-2",
    subtitle: "横書き・縦組み混在 / 本文・キャプション・ノンブル・図版",
    description:
      "館内の気送子送付管を説明するページ。本文ブロックが左右2段に配置され、挿絵と脚注ノンブルを含む。レイアウト認識の多段組検出と、TEXTBLOCKレベルの読み順整序を確認するのに適したサンプル。",
    image: "/samples/digidepo_2531162_0024.jpg",
    viz: "/samples/viz_digidepo_2531162_0024.jpg",
    xml: "/samples/digidepo_2531162_0024.xml",
    sourceUrl: "https://dl.ndl.go.jp/pid/2531162/1/23",
    citation:
      "国立国会図書館総務部 編『国立国会図書館スタッフ・マニュアル』E-2, 国立国会図書館, 1963.8.",
  },
  {
    slug: "geppo1803_00021",
    title: "国立国会図書館月報 2018年 No.683",
    subtitle: "館内スコープ「次世代室の謎に迫れ!」",
    description:
      "現代的な雑誌誌面。カラー写真、見出し・リード文・本文・注記など多様な要素が含まれ、文字列認識 (PARSeq) の汎用性と、TEXTBLOCK / BLOCK の混在配置を確認できる。",
    image: "/samples/digidepo_11048278_po_geppo1803_00021.jpg",
    viz: "/samples/viz_digidepo_11048278_po_geppo1803_00021.jpg",
    xml: "/samples/digidepo_11048278_po_geppo1803_00021.xml",
    sourceUrl: "http://dl.ndl.go.jp/info:ndljp/pid/11048278",
    citation:
      "「館内スコープ 次世代室の謎に迫れ!」国立国会図書館月報, 2018, (683), p.20.",
  },
  {
    slug: "3048008_0025",
    title: "国立国会図書館年報 昭和27年度",
    subtitle: "縦組み本文中心 / 章見出し・節番号",
    description:
      "縦書き主体の本文が密に並ぶ典型的な昭和期の和書。ORDER属性に沿った読み順整序の精度と、縦書き行の抽出テキスト再構成を検証するのに適している。",
    image: "/samples/digidepo_3048008_0025.jpg",
    viz: "/samples/viz_digidepo_3048008_0025.jpg",
    xml: "/samples/digidepo_3048008_0025.xml",
    sourceUrl: "https://dl.ndl.go.jp/pid/3048008/1/25",
    citation:
      "国立国会図書館総務部総務課 編『国立国会図書館年報』昭和27年度, 国立国会図書館, 1954.",
  },
] as const;

export function getAllSamples(): readonly SampleMeta[] {
  return SAMPLES;
}

export function getSampleBySlug(slug: string): SampleMeta | undefined {
  return SAMPLES.find((s) => s.slug === slug);
}

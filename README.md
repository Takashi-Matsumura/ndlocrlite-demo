# NDLOCR-Lite ビューア（非公式デモ）

国立国会図書館 NDLラボが2026年2月24日に公開した軽量OCR「[NDLOCR-Lite](https://github.com/ndl-lab/ndlocr-lite)」の出力XMLを、4つの視点で可視化する **非公式** のデモサイト。

Next.js 16 + React 19 + Tailwind v4 で構成され、サーバ側でのOCR推論は行わず、公式サンプルのXMLを読んで可視化するだけの静的サイトです。

> ⚠️ **本リポジトリは国立国会図書館（NDL）の公式プロジェクトではありません。**
> NDLによる監修・推奨・承認は受けていません。OCR機能そのものはNDLラボが公開している
> [公式リポジトリ](https://github.com/ndl-lab/ndlocr-lite) をご参照ください。
>
> 画像・XMLの再配布、および帰属の詳細は [`NOTICE.md`](./NOTICE.md) を参照してください。

## 謝辞

本デモは、国立国会図書館NDLラボが長年にわたり積み重ねてきたデジタルアーカイブと
OCR技術の研究成果の上にはじめて成り立っています。
軽量かつCPUのみで動作するOCRをオープンソースとして公開されたNDLラボの皆さまに、
心からの敬意と感謝を表します。

## 可視化する4機能

| 機能 | 内容 |
|---|---|
| レイアウト | TEXTBLOCK / LINE / BLOCK を TYPE 別色分けで SVG オーバーレイ。凡例チップで表示ON/OFF |
| 読み順 | ORDER 属性に沿って LINE を順次ハイライト。再生/停止/速度切替/シーク、キーボード操作対応 |
| 信頼度 | CONF 値を赤(低)→緑(高) で塗り分け。しきい値スライダで低信頼行を非表示 |
| 抽出テキスト | TEXTBLOCK 単位で行をリスト化。縦書き自動判定、画像との双方向ハイライト、全文コピー・TXT DL |

## 起動

```bash
npm install
npm run dev
```

`http://localhost:3000` を開く。

## ビルド

```bash
npm run build
npm start
```

3サンプル全てが SSG（`generateStaticParams` 済み）でプレレンダされる。Vercel にそのままデプロイ可能。

## ディレクトリ構成

```
app/
├── _components/        # UI（ヘッダ/フッタ/カード/ビューア本体）
├── _lib/               # 型・XMLパーサ・サンプルメタデータ・色
├── samples/[slug]/     # サンプル詳細ページ（SSG）
├── layout.tsx
├── page.tsx            # サンプル一覧
└── globals.css
public/samples/         # 画像・XML・LICENSE.txt（CC BY 4.0）
```

## 技術メモ

- XMLは `fast-xml-parser` でビルド時にサーバ側パースし、プレーンJSONを Client Component に渡す
- SVGの `viewBox` を元画像のWIDTH×HEIGHTに合わせ、XMLの (X,Y,W,H) 座標をそのまま使う
- `aspect-ratio` コンテナで画像と SVG を重ね、CLS=0
- 読み順再生は `requestAnimationFrame` ベース

## ライセンスと帰属

| 対象 | ライセンス | 著作者 |
|---|---|---|
| 本リポジトリのソースコード | [MIT](./LICENSE) | Takashi Matsumura |
| `public/samples/` の画像・XML（無改変再配布） | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) | 国立国会図書館（NDLラボ） |

完全な帰属情報・出典・改変の有無は [`NOTICE.md`](./NOTICE.md) および
[`public/samples/LICENSE.txt`](./public/samples/LICENSE.txt) に記載しています。
二次利用・派生作を検討される方は、必ず両方をお読みください。

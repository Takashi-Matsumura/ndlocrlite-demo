"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type {
  FeatureKey,
  LineType,
  OcrLine,
  SampleData,
} from "../_lib/ocr-types";
import { ALL_TYPES, TYPE_COLOR, confToColor, confToFill } from "../_lib/colors";
import { FeatureTabs } from "./FeatureTabs";
import { LegendChips } from "./LegendChips";
import { ReadingOrderPlayer } from "./ReadingOrderPlayer";
import { ExtractedText } from "./ExtractedText";

type State = {
  feature: FeatureKey;
  enabledTypes: Record<LineType, boolean>;
  step: number;
  playing: boolean;
  speed: number;
  confThreshold: number;
  selectedLineId: string | null;
};

type Action =
  | { type: "SET_FEATURE"; feature: FeatureKey }
  | { type: "TOGGLE_TYPE"; target: LineType }
  | { type: "PLAY" }
  | { type: "PAUSE" }
  | { type: "TOGGLE_PLAY" }
  | { type: "TICK" }
  | { type: "RESET" }
  | { type: "SEEK"; step: number }
  | { type: "SET_SPEED"; speed: number }
  | { type: "SET_CONF_THRESHOLD"; value: number }
  | { type: "SELECT_LINE"; id: string | null };

function makeInitialState(total: number, feature: FeatureKey): State {
  const enabled = {} as Record<LineType, boolean>;
  for (const t of ALL_TYPES) enabled[t] = true;
  return {
    feature,
    enabledTypes: enabled,
    step: 0,
    playing: false,
    speed: 1,
    confThreshold: 0,
    selectedLineId: null,
  };
}

function makeReducer(total: number) {
  return function reducer(s: State, a: Action): State {
    switch (a.type) {
      case "SET_FEATURE":
        return { ...s, feature: a.feature };
      case "TOGGLE_TYPE":
        return {
          ...s,
          enabledTypes: {
            ...s.enabledTypes,
            [a.target]: !s.enabledTypes[a.target],
          },
        };
      case "PLAY":
        return { ...s, playing: true };
      case "PAUSE":
        return { ...s, playing: false };
      case "TOGGLE_PLAY":
        if (!s.playing && s.step >= total) {
          return { ...s, playing: true, step: 0 };
        }
        return { ...s, playing: !s.playing };
      case "TICK": {
        const next = s.step + 1;
        if (next > total) return { ...s, step: total, playing: false };
        return { ...s, step: next };
      }
      case "RESET":
        return { ...s, step: 0, playing: false };
      case "SEEK":
        return { ...s, step: Math.max(0, Math.min(total, a.step)) };
      case "SET_SPEED":
        return { ...s, speed: a.speed };
      case "SET_CONF_THRESHOLD":
        return { ...s, confThreshold: a.value };
      case "SELECT_LINE":
        return { ...s, selectedLineId: a.id };
      default:
        return s;
    }
  };
}

const BASE_INTERVAL_MS = 600;

function isValidFeature(v: string | null): v is FeatureKey {
  return v === "layout" || v === "order" || v === "conf" || v === "text";
}

export function SampleViewer({ data }: { data: SampleData }) {
  const { meta, page } = data;
  const total = page.orderedLines.length;

  const router = useRouter();
  const search = useSearchParams();
  const urlFeature = search.get("feature");
  const initialFeature: FeatureKey = isValidFeature(urlFeature)
    ? urlFeature
    : "layout";

  const reducer = useMemo(() => makeReducer(total), [total]);
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    makeInitialState(total, initialFeature),
  );

  // URL sync (feature のみ)
  useEffect(() => {
    const cur = search.get("feature");
    if (cur !== state.feature) {
      const params = new URLSearchParams(search.toString());
      params.set("feature", state.feature);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [state.feature, router, search]);

  // rAF ベースの再生ループ
  useEffect(() => {
    if (!state.playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const needed = BASE_INTERVAL_MS / state.speed;
      if (now - last >= needed) {
        dispatch({ type: "TICK" });
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state.playing, state.speed]);

  // 機能ごとの LINE フィルタ
  const lineCounts = useMemo(() => {
    const c: Partial<Record<LineType, number>> = {};
    for (const tb of page.textBlocks) {
      for (const l of tb.lines) {
        c[l.type] = (c[l.type] ?? 0) + 1;
      }
    }
    for (const b of page.figureBlocks) {
      c[b.type] = (c[b.type] ?? 0) + 1;
    }
    return c;
  }, [page]);

  const selectedLine: OcrLine | null = useMemo(() => {
    if (!state.selectedLineId) return null;
    for (const tb of page.textBlocks) {
      const found = tb.lines.find((l) => l.id === state.selectedLineId);
      if (found) return found;
    }
    return null;
  }, [state.selectedLineId, page]);

  // 現在アクティブな LINE 集合（ORDER <= step）
  const activeLineIds = useMemo(() => {
    if (state.feature !== "order") return null;
    const sorted = page.orderedLines;
    const set = new Set<string>();
    for (let i = 0; i < state.step && i < sorted.length; i++) {
      set.add(sorted[i].id);
    }
    return set;
  }, [state.feature, state.step, page.orderedLines]);

  const currentStepLineId =
    state.feature === "order" && state.step > 0 && state.step <= total
      ? page.orderedLines[state.step - 1].id
      : null;

  const handleSelect = useCallback((id: string | null) => {
    dispatch({ type: "SELECT_LINE", id });
  }, []);

  // LINE の塗り色を機能別に決定
  const lineStyle = (line: OcrLine) => {
    const isSelected =
      state.selectedLineId === line.id || currentStepLineId === line.id;
    const typeOn = state.enabledTypes[line.type];
    const visible = typeOn;

    if (!visible) return { visible: false, stroke: "", fill: "", strokeWidth: 0 };

    if (state.feature === "layout") {
      const c = TYPE_COLOR[line.type];
      return {
        visible: true,
        stroke: c.stroke,
        fill: isSelected ? c.fill.replace(/0\.\d+\)/, "0.32)") : c.fill,
        strokeWidth: isSelected ? 2.5 : 1.2,
      };
    }
    if (state.feature === "order") {
      if (line.id === currentStepLineId) {
        return {
          visible: true,
          stroke: "#d4a017",
          fill: "rgba(212, 160, 23, 0.42)",
          strokeWidth: 3,
        };
      }
      if (activeLineIds?.has(line.id)) {
        return {
          visible: true,
          stroke: "#6a9a6a",
          fill: "rgba(106, 154, 106, 0.22)",
          strokeWidth: 1.2,
        };
      }
      return {
        visible: true,
        stroke: "#888",
        fill: "rgba(0,0,0,0.02)",
        strokeWidth: 0.6,
      };
    }
    if (state.feature === "conf") {
      const conf = line.conf;
      const pass = conf === null ? true : conf >= state.confThreshold;
      if (!pass) return { visible: false, stroke: "", fill: "", strokeWidth: 0 };
      return {
        visible: true,
        stroke: confToColor(conf),
        fill: confToFill(conf, 0.32),
        strokeWidth: isSelected ? 2.5 : 1.2,
      };
    }
    // text モード: 選択行だけ目立たせる薄枠
    return {
      visible: true,
      stroke: isSelected ? TYPE_COLOR[line.type].stroke : "#999",
      fill: isSelected ? TYPE_COLOR[line.type].fill : "rgba(0,0,0,0.02)",
      strokeWidth: isSelected ? 2.5 : 0.6,
    };
  };

  return (
    <div className="flex-1 paper-texture">
      <div className="mx-auto max-w-6xl px-5 pt-8 pb-14">
        <Link
          href="/"
          className="inline-block text-sm text-ink-soft hover:text-ink mb-3"
        >
          ← サンプル一覧へ
        </Link>
        <h1 className="font-serif text-3xl font-bold leading-tight">
          {meta.title}
        </h1>
        <p className="text-sm text-ink-soft mt-1">{meta.subtitle}</p>
        <p className="text-sm text-ink-soft mt-3 leading-relaxed max-w-3xl">
          {meta.description}
        </p>

        <div className="mt-6">
          <FeatureTabs
            active={state.feature}
            onChange={(f) => dispatch({ type: "SET_FEATURE", feature: f })}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
          {/* 画像 + SVG オーバーレイ */}
          <div
            className="relative w-full bg-paper border border-divider rounded-sm overflow-hidden"
            style={{ aspectRatio: `${page.width} / ${page.height}` }}
          >
            <Image
              src={meta.image}
              alt={meta.title}
              fill
              sizes="(max-width: 1024px) 100vw, 700px"
              className="object-contain"
              priority
            />
            <svg
              viewBox={`0 0 ${page.width} ${page.height}`}
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 w-full h-full"
              aria-label="OCRオーバーレイ"
            >
              {/* TEXTBLOCK 外枠（layoutモードのみ） */}
              {state.feature === "layout" &&
                page.textBlocks.map((tb) => {
                  if (tb.bbox.width === 0) return null;
                  return (
                    <rect
                      key={`tb-${tb.id}`}
                      x={tb.bbox.x}
                      y={tb.bbox.y}
                      width={tb.bbox.width}
                      height={tb.bbox.height}
                      fill="none"
                      stroke="#5a544a"
                      strokeWidth={0.8}
                      strokeDasharray="6,4"
                      opacity={0.55}
                    />
                  );
                })}

              {/* LINE 群 */}
              {page.textBlocks.flatMap((tb) =>
                tb.lines.map((line) => {
                  const st = lineStyle(line);
                  if (!st.visible) return null;
                  return (
                    <g key={line.id}>
                      <rect
                        x={line.x}
                        y={line.y}
                        width={line.width}
                        height={line.height}
                        fill={st.fill}
                        stroke={st.stroke}
                        strokeWidth={st.strokeWidth}
                        onMouseEnter={() => handleSelect(line.id)}
                        onMouseLeave={() => handleSelect(null)}
                        onClick={() =>
                          handleSelect(
                            state.selectedLineId === line.id ? null : line.id,
                          )
                        }
                        style={{ cursor: "pointer" }}
                      />
                      {state.feature === "order" &&
                        line.id === currentStepLineId && (
                          <text
                            x={line.x + 4}
                            y={line.y + 16}
                            fontSize={18}
                            fontWeight={700}
                            fill="#8b1e1e"
                            stroke="#fff"
                            strokeWidth={3}
                            paintOrder="stroke"
                          >
                            {line.order}
                          </text>
                        )}
                    </g>
                  );
                }),
              )}

              {/* BLOCK (図版・ノンブル) */}
              {page.figureBlocks.map((b) => {
                if (!state.enabledTypes[b.type]) return null;
                if (state.feature === "conf" && b.conf < state.confThreshold)
                  return null;
                const c = TYPE_COLOR[b.type];
                const stroke = state.feature === "conf" ? confToColor(b.conf) : c.stroke;
                const fill =
                  state.feature === "conf"
                    ? confToFill(b.conf, 0.22)
                    : c.fill;
                return (
                  <rect
                    key={b.id}
                    x={b.x}
                    y={b.y}
                    width={b.width}
                    height={b.height}
                    stroke={stroke}
                    strokeWidth={1.5}
                    fill={fill}
                    strokeDasharray="4,3"
                  />
                );
              })}
            </svg>
          </div>

          {/* コントロールパネル */}
          <aside className="flex flex-col gap-4">
            <div className="rounded-sm border border-divider bg-paper-2/40 p-4">
              <h3 className="font-serif font-bold text-ink mb-2">表示TYPE</h3>
              <LegendChips
                counts={lineCounts}
                enabled={state.enabledTypes}
                onToggle={(t) => dispatch({ type: "TOGGLE_TYPE", target: t })}
              />
            </div>

            {state.feature === "order" && (
              <div className="rounded-sm border border-divider bg-paper-2/40 p-4">
                <h3 className="font-serif font-bold text-ink mb-2">
                  読み順プレーヤー
                </h3>
                <ReadingOrderPlayer
                  step={state.step}
                  total={total}
                  playing={state.playing}
                  speed={state.speed}
                  onPlayPause={() => dispatch({ type: "TOGGLE_PLAY" })}
                  onReset={() => dispatch({ type: "RESET" })}
                  onSeek={(n) => dispatch({ type: "SEEK", step: n })}
                  onSpeed={(n) => dispatch({ type: "SET_SPEED", speed: n })}
                />
                {currentStepLineId && (
                  <p className="mt-3 text-sm text-ink font-serif leading-relaxed border-t border-divider pt-3">
                    {page.orderedLines[state.step - 1]?.string}
                  </p>
                )}
              </div>
            )}

            {state.feature === "conf" && (
              <div className="rounded-sm border border-divider bg-paper-2/40 p-4 space-y-3">
                <h3 className="font-serif font-bold text-ink">
                  信頼度しきい値
                </h3>
                <div className="flex items-center gap-3 text-sm">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={state.confThreshold}
                    onChange={(e) =>
                      dispatch({
                        type: "SET_CONF_THRESHOLD",
                        value: Number(e.target.value),
                      })
                    }
                    className="flex-1 accent-[var(--color-accent)]"
                    aria-label="信頼度しきい値"
                  />
                  <span className="tabular-nums w-12 text-right">
                    {state.confThreshold.toFixed(2)}
                  </span>
                </div>
                <div
                  aria-hidden
                  className="h-2 rounded-sm"
                  style={{
                    background:
                      "linear-gradient(to right, hsl(0,65%,48%), hsl(60,65%,48%), hsl(120,65%,48%))",
                  }}
                />
                <p className="text-xs text-ink-soft">
                  左が低信頼（赤）・右が高信頼（緑）。しきい値未満のLINE/BLOCKは非表示。
                </p>
              </div>
            )}

            {state.feature === "text" && (
              <div className="rounded-sm border border-divider bg-paper-2/40 p-4 h-[70vh]">
                <ExtractedText
                  page={page}
                  selectedLineId={state.selectedLineId}
                  onSelect={handleSelect}
                  imageName={page.imageName}
                />
              </div>
            )}

            {state.feature === "layout" && selectedLine && (
              <div className="rounded-sm border border-divider bg-paper-2/40 p-4">
                <h3 className="font-serif font-bold text-ink mb-2">選択中の行</h3>
                <dl className="grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1 text-xs text-ink">
                  <dt className="text-ink-soft">TYPE</dt>
                  <dd>{selectedLine.type}</dd>
                  <dt className="text-ink-soft">ORDER</dt>
                  <dd>{selectedLine.order}</dd>
                  <dt className="text-ink-soft">CONF</dt>
                  <dd>
                    {selectedLine.conf !== null
                      ? selectedLine.conf.toFixed(3)
                      : "—"}
                  </dd>
                  <dt className="text-ink-soft">座標</dt>
                  <dd className="tabular-nums">
                    ({selectedLine.x},{selectedLine.y}) {selectedLine.width}×
                    {selectedLine.height}
                  </dd>
                </dl>
                <p className="mt-2 text-sm font-serif leading-relaxed">
                  {selectedLine.string}
                </p>
              </div>
            )}

            <div className="rounded-sm border border-divider bg-paper-2/40 p-4 text-xs text-ink-soft space-y-2">
              <p className="font-bold text-ink">出典（CC BY 4.0）</p>
              <p className="leading-relaxed">{meta.citation}</p>
              <p>
                <a
                  href={meta.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-ink"
                >
                  国立国会図書館デジタルコレクション ↗
                </a>
              </p>
              <p>
                <a
                  href={meta.xml}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-ink"
                >
                  XMLを表示 ↗
                </a>
              </p>
            </div>
          </aside>
        </div>

        {/* 統計フッタ */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <Stat label="TEXTBLOCK" value={page.textBlocks.length} />
          <Stat label="LINE（全体）" value={total} />
          <Stat label="BLOCK（図版等）" value={page.figureBlocks.length} />
          <Stat
            label="平均CONF"
            value={avgConf(page.orderedLines).toFixed(3)}
          />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="border border-divider bg-paper-2/40 rounded-sm px-3 py-2">
      <div className="text-xs text-ink-soft">{label}</div>
      <div className="font-serif text-xl font-bold">{value}</div>
    </div>
  );
}

function avgConf(lines: OcrLine[]): number {
  const vals = lines.map((l) => l.conf).filter((v): v is number => v !== null);
  if (vals.length === 0) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

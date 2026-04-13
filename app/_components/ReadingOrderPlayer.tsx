"use client";

import { useEffect } from "react";

export function ReadingOrderPlayer({
  step,
  total,
  playing,
  speed,
  onPlayPause,
  onReset,
  onSeek,
  onSpeed,
}: {
  step: number;
  total: number;
  playing: boolean;
  speed: number;
  onPlayPause: () => void;
  onReset: () => void;
  onSeek: (n: number) => void;
  onSpeed: (n: number) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        onPlayPause();
      } else if (e.key === "ArrowRight") {
        onSeek(Math.min(total, step + 1));
      } else if (e.key === "ArrowLeft") {
        onSeek(Math.max(0, step - 1));
      } else if (e.key === "r" || e.key === "R") {
        onReset();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, total, onPlayPause, onSeek, onReset]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPlayPause}
          className="px-3 py-1.5 text-sm rounded-sm border border-divider bg-paper hover:bg-paper-2 transition-colors min-w-[80px] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60"
          aria-label={playing ? "一時停止" : "再生"}
        >
          {playing ? "⏸ 停止" : "▶ 再生"}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="px-3 py-1.5 text-sm rounded-sm border border-divider bg-paper hover:bg-paper-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60"
          aria-label="リセット"
        >
          ⟲ リセット
        </button>
        <label className="ml-auto text-xs text-ink-soft flex items-center gap-1">
          速度
          <select
            value={speed}
            onChange={(e) => onSpeed(Number(e.target.value))}
            className="bg-paper border border-divider rounded-sm px-1 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60"
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={4}>4×</option>
          </select>
        </label>
      </div>
      <div>
        <input
          type="range"
          min={0}
          max={total}
          value={step}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="w-full accent-[var(--color-accent)]"
          aria-label="読み順シーク"
        />
        <div className="flex justify-between text-xs text-ink-soft mt-1 tabular-nums">
          <span>
            {step} / {total}
          </span>
          <span className="opacity-70">Space: 再生/停止 · ←/→: ±1 · R: リセット</span>
        </div>
      </div>
    </div>
  );
}

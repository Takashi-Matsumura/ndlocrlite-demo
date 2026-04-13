"use client";

import { ALL_TYPES, TYPE_COLOR } from "../_lib/colors";
import type { LineType } from "../_lib/ocr-types";

export function LegendChips({
  counts,
  enabled,
  onToggle,
}: {
  counts: Partial<Record<LineType, number>>;
  enabled: Record<LineType, boolean>;
  onToggle: (t: LineType) => void;
}) {
  const types = ALL_TYPES.filter((t) => (counts[t] ?? 0) > 0);
  return (
    <div className="flex flex-wrap gap-2">
      {types.map((t) => {
        const on = enabled[t];
        const c = TYPE_COLOR[t];
        return (
          <button
            key={t}
            type="button"
            onClick={() => onToggle(t)}
            aria-pressed={on}
            className={[
              "flex items-center gap-2 px-3 py-1 rounded-full border text-xs transition-opacity",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60",
              on ? "opacity-100" : "opacity-40 line-through",
            ].join(" ")}
            style={{
              borderColor: c.stroke,
              backgroundColor: on ? c.fill : "transparent",
              color: "var(--color-ink)",
            }}
          >
            <span
              aria-hidden
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: c.stroke }}
            />
            <span>{c.label}</span>
            <span className="text-ink-soft">({counts[t] ?? 0})</span>
          </button>
        );
      })}
    </div>
  );
}

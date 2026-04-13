"use client";

import type { FeatureKey } from "../_lib/ocr-types";

const TABS: Array<{ key: FeatureKey; label: string; hint: string }> = [
  { key: "layout", label: "レイアウト", hint: "TYPE別の枠表示" },
  { key: "order", label: "読み順", hint: "ORDER属性で再生" },
  { key: "conf", label: "信頼度", hint: "CONF値を色で" },
  { key: "text", label: "抽出テキスト", hint: "縦書き対応" },
];

export function FeatureTabs({
  active,
  onChange,
}: {
  active: FeatureKey;
  onChange: (k: FeatureKey) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="可視化機能"
      className="flex flex-wrap gap-1 border-b border-divider"
    >
      {TABS.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(t.key)}
            className={[
              "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60",
              isActive
                ? "border-accent text-accent"
                : "border-transparent text-ink-soft hover:text-ink",
            ].join(" ")}
          >
            <span>{t.label}</span>
            <span className="ml-2 hidden sm:inline text-xs opacity-70">
              {t.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}

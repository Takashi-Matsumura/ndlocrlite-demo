"use client";

import { useMemo, useState } from "react";
import type { OcrLine, OcrPage } from "../_lib/ocr-types";

function buildPlainText(page: OcrPage): string {
  let currentBlock = -1;
  const chunks: string[] = [];
  for (const line of page.orderedLines) {
    if (line.textBlockIndex !== currentBlock) {
      if (currentBlock !== -1) chunks.push("");
      currentBlock = line.textBlockIndex;
    }
    chunks.push(line.string);
  }
  return chunks.join("\n");
}

export function ExtractedText({
  page,
  selectedLineId,
  onSelect,
  imageName,
}: {
  page: OcrPage;
  selectedLineId: string | null;
  onSelect: (id: string | null) => void;
  imageName: string;
}) {
  const [copied, setCopied] = useState(false);

  const plain = useMemo(() => buildPlainText(page), [page]);

  // グループ化: TEXTBLOCK単位
  const groups = useMemo(() => {
    const map = new Map<number, OcrLine[]>();
    for (const l of page.orderedLines) {
      const arr = map.get(l.textBlockIndex) ?? [];
      arr.push(l);
      map.set(l.textBlockIndex, arr);
    }
    return Array.from(map.entries()).sort((a, b) => {
      const minA = Math.min(...a[1].map((l) => l.order));
      const minB = Math.min(...b[1].map((l) => l.order));
      return minA - minB;
    });
  }, [page]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // noop
    }
  };

  const handleDownload = () => {
    const blob = new Blob([plain], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${imageName.replace(/\.[^.]+$/, "")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1.5 text-sm rounded-sm border border-divider bg-paper hover:bg-paper-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60"
        >
          {copied ? "✓ コピー完了" : "全文コピー"}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="px-3 py-1.5 text-sm rounded-sm border border-divider bg-paper hover:bg-paper-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink/60"
        >
          TXTダウンロード
        </button>
        <span className="ml-auto text-xs text-ink-soft">
          {page.orderedLines.length} 行
        </span>
      </div>
      <div className="flex-1 overflow-auto thin-scroll border border-divider rounded-sm bg-paper p-4 font-serif leading-relaxed">
        {groups.map(([tbIndex, lines]) => (
          <div
            key={tbIndex}
            className="mb-4 pb-4 border-b border-dashed border-divider last:border-b-0"
          >
            {lines.map((line) => {
              const isSelected = selectedLineId === line.id;
              const low =
                typeof line.conf === "number" && line.conf < 0.7;
              return (
                <button
                  key={line.id}
                  type="button"
                  onMouseEnter={() => onSelect(line.id)}
                  onMouseLeave={() => onSelect(null)}
                  onFocus={() => onSelect(line.id)}
                  onClick={() => onSelect(isSelected ? null : line.id)}
                  title={
                    line.conf !== null
                      ? `CONF=${line.conf.toFixed(3)} · ORDER=${line.order} · TYPE=${line.type}`
                      : `ORDER=${line.order} · TYPE=${line.type}`
                  }
                  className={[
                    "block w-full text-left px-1 py-0.5 rounded-sm transition-colors",
                    isSelected
                      ? "bg-[color:var(--color-paper-2)] outline outline-2 outline-accent"
                      : "hover:bg-[color:var(--color-paper-2)]",
                    low ? "text-ink-soft" : "text-ink",
                    line.isVertical ? "vertical-rl" : "",
                  ].join(" ")}
                >
                  {line.string || <span className="opacity-30">（空）</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

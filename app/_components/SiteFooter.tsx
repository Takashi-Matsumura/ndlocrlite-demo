export function SiteFooter() {
  return (
    <footer className="border-t border-divider bg-paper-2/60 text-sm text-ink-soft">
      <div className="mx-auto max-w-6xl px-5 py-8 space-y-3">
        <p className="font-serif text-ink">
          本サイトは「NDLOCR-Lite」の公式サンプル出力を可視化する<strong>非公式デモ</strong>です。
          サーバ側でOCR推論は行っていません。
        </p>
        <p>
          画像・XMLの出典：国立国会図書館 NDLラボ「NDLOCR-Lite」{" "}
          <a
            className="underline hover:text-ink"
            href="https://github.com/ndl-lab/ndlocr-lite"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/ndl-lab/ndlocr-lite
          </a>
          （
          <a
            className="underline hover:text-ink"
            href="https://creativecommons.org/licenses/by/4.0/deed.ja"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC BY 4.0
          </a>
          ）
        </p>
        <p>
          関連告知：{" "}
          <a
            className="underline hover:text-ink"
            href="https://lab.ndl.go.jp/news/2025/2026-02-24/"
            target="_blank"
            rel="noopener noreferrer"
          >
            lab.ndl.go.jp – 2026-02-24
          </a>
        </p>
      </div>
    </footer>
  );
}

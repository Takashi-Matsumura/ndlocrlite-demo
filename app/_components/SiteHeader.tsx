import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-divider bg-paper-2/80 backdrop-blur">
      <div className="mx-auto max-w-6xl px-5 py-4 flex items-baseline justify-between gap-4">
        <Link href="/" className="group flex items-baseline gap-3">
          <span className="font-serif text-xl font-bold tracking-wider text-ink">
            NDLOCR-Lite ビューア
          </span>
          <span className="text-xs text-ink-soft">非公式デモ</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-ink-soft hover:text-ink transition-colors">
            サンプル一覧
          </Link>
          <a
            href="https://github.com/ndl-lab/ndlocr-lite"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-soft hover:text-ink transition-colors"
          >
            公式リポジトリ ↗
          </a>
        </nav>
      </div>
    </header>
  );
}

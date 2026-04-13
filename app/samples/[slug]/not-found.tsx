import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center paper-texture">
      <div className="text-center space-y-4 p-10">
        <p className="text-xs tracking-widest text-ink-soft">404</p>
        <h1 className="font-serif text-3xl font-bold">
          サンプルが見つかりません
        </h1>
        <p className="text-ink-soft">
          指定されたslugに対応するサンプルは存在しません。
        </p>
        <Link
          href="/"
          className="inline-block mt-4 px-4 py-2 border border-divider rounded-sm hover:bg-paper-2 transition-colors"
        >
          サンプル一覧へ戻る
        </Link>
      </div>
    </div>
  );
}

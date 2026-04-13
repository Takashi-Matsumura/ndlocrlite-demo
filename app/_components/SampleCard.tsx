import Image from "next/image";
import Link from "next/link";
import type { SampleMeta } from "../_lib/ocr-types";

export function SampleCard({ meta }: { meta: SampleMeta }) {
  return (
    <Link
      href={`/samples/${meta.slug}`}
      className="group flex flex-col rounded-sm border border-divider bg-paper-2/40 hover:bg-paper-2 transition-colors overflow-hidden"
    >
      <div className="relative aspect-[4/3] bg-paper overflow-hidden">
        <Image
          src={meta.viz}
          alt={`${meta.title}のレイアウト認識結果`}
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          className="object-contain transition-transform group-hover:scale-[1.02]"
        />
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-serif text-lg font-bold text-ink leading-snug">
          {meta.title}
        </h3>
        <p className="text-xs text-ink-soft leading-relaxed">{meta.subtitle}</p>
        <p className="text-sm text-ink-soft leading-relaxed line-clamp-3">
          {meta.description}
        </p>
        <div className="pt-2 text-xs text-accent font-medium">
          ビューアを開く →
        </div>
      </div>
    </Link>
  );
}

import { SampleCard } from "./_components/SampleCard";
import { getAllSamples } from "./_lib/samples";

export default function Home() {
  const samples = getAllSamples();
  return (
    <div className="flex-1 paper-texture">
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-10 space-y-6">
        <p className="text-xs tracking-widest text-ink-soft">
          NDL LAB · OCR VIEWER · UNOFFICIAL
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink leading-tight">
          NDLOCR-Liteの出力を<br className="sm:hidden" />
          「読み解く」ためのビューア
        </h1>
        <div className="max-w-3xl space-y-4 text-ink leading-relaxed">
          <p>
            <strong>NDLOCR-Lite</strong>{" "}
            は、国立国会図書館NDLラボが2026年2月に公開した軽量OCR。
            GPU不要で家庭用PC上でも動作し、内部では
            <strong> レイアウト認識（DEIMv2）</strong>、
            <strong> 文字列認識（PARSeq）</strong>、
            <strong> 読み順整序 </strong>
            の3モジュールをONNX形式で繋いで出力XMLを生成します。
          </p>
          <p className="text-ink-soft text-sm">
            本サイトは公式リポジトリ同梱の3サンプルを使い、その出力XMLを4つの視点で可視化します。
            サーバ側で推論は行わず、静的生成のみで構成されています。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="mb-6 flex items-baseline gap-3 border-b border-divider pb-2">
          <h2 className="font-serif text-2xl font-bold">サンプル</h2>
          <span className="text-sm text-ink-soft">全 {samples.length} 件</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {samples.map((s) => (
            <SampleCard key={s.slug} meta={s} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-sm border border-divider bg-paper-2/50 p-6 text-sm text-ink-soft leading-relaxed">
          <h3 className="font-serif text-lg font-bold text-ink mb-3">
            このビューアで確認できること
          </h3>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 list-disc pl-5">
            <li>
              <strong>レイアウト認識の可視化：</strong>
              TEXTBLOCK / LINE / BLOCK をTYPE別に色分けしたSVGオーバーレイ
            </li>
            <li>
              <strong>読み順整序アニメーション：</strong>
              ORDER属性に沿って行を順次ハイライト
            </li>
            <li>
              <strong>信頼度ヒートマップ：</strong>
              CONF値を赤→緑で塗り分け、閾値フィルタ対応
            </li>
            <li>
              <strong>抽出テキスト：</strong>
              縦書き自動判定・クリック連動・コピー・TXTダウンロード
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { loadSample } from "../../_lib/load-sample";
import { getAllSamples, getSampleBySlug } from "../../_lib/samples";
import { SampleViewer } from "../../_components/SampleViewer";

export function generateStaticParams() {
  return getAllSamples().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = getSampleBySlug(slug);
  if (!meta) return { title: "Not Found" };
  return {
    title: meta.title,
    description: meta.description,
  };
}

export default async function SamplePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadSample(slug);
  if (!data) notFound();
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <SampleViewer data={data} />
    </Suspense>
  );
}

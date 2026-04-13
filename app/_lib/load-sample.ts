import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { parseOcrXml } from "./parse-xml";
import { getSampleBySlug } from "./samples";
import type { SampleData } from "./ocr-types";

export async function loadSample(slug: string): Promise<SampleData | null> {
  const meta = getSampleBySlug(slug);
  if (!meta) return null;
  const filePath = path.join(process.cwd(), "public", meta.xml.replace(/^\//, ""));
  const xml = await fs.readFile(filePath, "utf8");
  const page = parseOcrXml(xml);
  return { meta, page };
}

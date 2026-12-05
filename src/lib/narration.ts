import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import manifest from "@content/narration/manifest.json";

export type Narration = {
  url: string;
  filename: string;
  duration: number;
  chapters: {
    title: string;
    paragraphs: string[];
    start: number;
    end: number;
  }[];
};

const folder = "/audio/narration/";
const chapterTitles = ["Observe", "Explain", "Worked examples", "Lab guide"];
const root = join(process.cwd(), "content", "narration");
const hash = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");

export function loadNarration(id: string, verifyAudio = false): Narration {
  const entry = manifest[id as keyof typeof manifest];
  const file = `atoms-matter-${id}-Underdog-Woof.mp3`;
  if (!entry || entry.file !== file) throw Error(`Missing narration for ${id}`);
  const source = readFileSync(join(root, `${id}.txt`));
  const blocks = source.toString("utf8").trim().split(/^## /m).slice(1);
  if (
    blocks.length !== chapterTitles.length ||
    entry.chapters.length !== chapterTitles.length ||
    !Number.isFinite(entry.duration) ||
    hash(source) !== entry.sourceSha256
  )
    throw Error(`Out-of-date transcript or chapter manifest for ${id}`);
  const chapters = blocks.map((block, index) => {
    const [heading, ...paragraphs] = block.trim().split(/\r?\n\r?\n/);
    const { start, end } = entry.chapters[index];
    const previous = index ? entry.chapters[index - 1].end : 0;
    if (
      heading !== chapterTitles[index] ||
      paragraphs.length === 0 ||
      !paragraphs.every((paragraph) => paragraph.trim().length > 0) ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start !== previous ||
      end <= start ||
      end > entry.duration
    )
      throw Error(`Invalid narration chapter ${index + 1} for ${id}`);
    return { title: heading, paragraphs, start, end };
  });
  if (verifyAudio) {
    const audio = readFileSync(join(process.cwd(), "public", folder, file));
    if (audio.length < 1024 || hash(audio) !== entry.sha256)
      throw Error(`Missing or mismatched narration audio for ${id}`);
  }
  return {
    url: folder + file,
    filename: file,
    duration: entry.duration,
    chapters,
  };
}

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { units } from "@content/course.meta";
import matter from "gray-matter";
import { type Lesson, lessonSchema } from "./schemas/lesson";

const root = join(process.cwd(), "content", "units");
export function getLessons() {
  return units.flatMap((unit) => {
    const files = readdirSync(join(root, unit.slug))
      .filter((file) => file.endsWith(".mdx"))
      .sort();
    if (files.length !== 2) throw Error(`${unit.slug}: expected two lessons.`);
    return files.map((filename) => {
      const raw = readFileSync(join(root, unit.slug, filename), "utf8");
      const { data, content: source } = matter(raw);
      const lesson = lessonSchema.parse(data);
      const lineOffset =
        raw.slice(0, raw.length - source.length).split("\n").length - 1;
      const stageMinutes = [
        ...source.matchAll(/<KolbStage\s[^>]*?\bminutes=\{(\d+)\}/gs),
      ].map((match) => Number(match[1]));
      if (
        lesson.unitSlug !== unit.slug ||
        lesson.week !== unit.week ||
        stageMinutes.length !== 4 ||
        stageMinutes.reduce((n, value) => n + value, 0) !==
          lesson.durationMinutes
      )
        throw Error(
          `${unit.slug}/${filename}: lesson placement or stage durations do not match the frontmatter.`,
        );
      const checkpointIds = [
        ...source.matchAll(/<MasteryCheck\s[^>]*?\bid="([a-z0-9-]+)"/gs),
      ].map((match) => match[1]);
      const formativeIds = [
        ...source.matchAll(/<FormativeCheck\s[^>]*?\bid="([a-z0-9-]+)"/gs),
      ].map((match) => match[1]);
      return {
        ...lesson,
        stageMinutes,
        checkpointIds,
        formativeIds,
        source,
        filename,
        lineOffset,
      };
    });
  });
}
export function lessonOverview() {
  return getLessons().map(
    ({
      source: _source,
      filename: _filename,
      lineOffset: _lineOffset,
      ...lesson
    }) => lesson satisfies Lesson,
  );
}

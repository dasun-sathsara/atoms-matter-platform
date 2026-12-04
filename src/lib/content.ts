import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { units } from "@content/course.meta";
import matter from "gray-matter";
import { type Lesson, lessonSchema } from "./schemas/lesson";

const root = join(process.cwd(), "content", "units");
export function getLessons() {
  return units.flatMap((unit) =>
    readdirSync(join(root, unit.slug))
      .filter((file) => file.endsWith(".mdx"))
      .sort()
      .map((file) => {
        const { data, content } = matter(
          readFileSync(join(root, unit.slug, file), "utf8"),
        );
        return { ...lessonSchema.parse(data), source: content, filename: file };
      }),
  );
}
export function lessonPath(lesson: Pick<Lesson, "unitSlug" | "lessonSlug">) {
  return `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;
}
export function lessonOverview() {
  return getLessons().map(
    ({ source: _source, filename: _filename, ...lesson }) => lesson,
  );
}

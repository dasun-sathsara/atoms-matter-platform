import "katex/dist/katex.min.css";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/lesson/workspace";
import { getLessons, lessonOverview } from "@/lib/content";
import { loadNarration } from "@/lib/narration";
import { renderLesson } from "@/lib/render-lesson";

type Route = { params: Promise<{ unitSlug: string; lessonSlug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return lessonOverview().map(({ unitSlug, lessonSlug }) => ({
    unitSlug,
    lessonSlug,
  }));
}
export async function generateMetadata({ params }: Route) {
  const { unitSlug, lessonSlug } = await params;
  const lesson = lessonOverview().find(
    (l) => l.unitSlug === unitSlug && l.lessonSlug === lessonSlug,
  );
  return { title: lesson?.title ?? "Lesson" };
}
export default async function Page({ params }: Route) {
  const { unitSlug, lessonSlug } = await params;
  const lesson = getLessons().find(
    (l) => l.unitSlug === unitSlug && l.lessonSlug === lessonSlug,
  );
  const lessons = lessonOverview();
  const index = lessons.findIndex(
    (l) => l.unitSlug === unitSlug && l.lessonSlug === lessonSlug,
  );
  if (!lesson || index < 0) notFound();
  const sibling = lessons.find(
    (l) => l.unitSlug === unitSlug && l.lessonSlug !== lessonSlug,
  );
  return (
    <Workspace
      lesson={lessons[index]}
      previous={lessons[index - 1]}
      next={lessons[index + 1]}
      sibling={sibling}
      narration={loadNarration(lesson.id)}
    >
      {await renderLesson(lesson.source)}
    </Workspace>
  );
}

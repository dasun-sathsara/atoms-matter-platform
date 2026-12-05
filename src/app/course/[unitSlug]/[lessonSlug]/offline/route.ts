import { getLessons, lessonOverview } from "@/lib/content";
import { offlineLesson } from "@/lib/offline-lesson";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return lessonOverview().map(({ unitSlug, lessonSlug }) => ({
    unitSlug,
    lessonSlug,
  }));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ unitSlug: string; lessonSlug: string }> },
) {
  const { unitSlug, lessonSlug } = await params;
  const lesson = getLessons().find(
    (item) => item.unitSlug === unitSlug && item.lessonSlug === lessonSlug,
  );
  if (!lesson) return new Response("Lesson not found", { status: 404 });
  return new Response(await offlineLesson(lesson), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="atoms-matter-${lesson.id}.html"`,
      "Content-Security-Policy":
        "default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'",
    },
  });
}

import { ProgressPage } from "@/components/shell/community";
import { getLessons } from "@/lib/content";
export const metadata = { title: "Mastery and progress" };
export default function Page() {
  const authored = getLessons().flatMap((lesson) =>
    [
      ...lesson.source.matchAll(/<MasteryCheck\b[^>]*?\bid="([a-z\d-]+)"/gs),
    ].map((match) => match[1]),
  );
  return <ProgressPage authored={authored} />;
}

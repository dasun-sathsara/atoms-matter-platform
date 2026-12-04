import { ProgressPage } from "@/components/shell/community";
import { getLessons } from "@/lib/content";
export const metadata = { title: "Mastery and progress" };
export default function Page() {
  const authored = getLessons().flatMap((lesson) => lesson.checkpointIds);
  return <ProgressPage authored={authored} />;
}

import { ProgressPage } from "@/components/shell/community";
import { getLessons } from "@/lib/content";
export const metadata = { title: "Mastery and progress" };
export default function Page() {
  const authored = Object.fromEntries(
    getLessons().flatMap(({ checkpointIds, unitSlug, lessonSlug }) =>
      checkpointIds.map((id) => [
        id,
        `/course/${unitSlug}/${lessonSlug}?stage=active#checkpoint-${id}`,
      ]),
    ),
  );
  return <ProgressPage authored={authored} />;
}

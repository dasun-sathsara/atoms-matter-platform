import { CourseNav } from "@/components/shell/chrome";
import { lessonOverview } from "@/lib/content";

export default function CourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigation = lessonOverview().map(
    ({ id, unitSlug, checkpointIds, formativeIds }) => ({
      id,
      unitSlug,
      checkpointIds,
      formativeIds,
    }),
  );
  return (
    <div className="course-shell">
      <CourseNav lessons={navigation} />
      <div className="course-content">{children}</div>
    </div>
  );
}

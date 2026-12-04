import { Hub } from "@/components/shell/hub";
import { lessonOverview } from "@/lib/content";
export const metadata = { title: "Course curriculum" };
export default function CoursePage() {
  return <Hub lessons={lessonOverview()} />;
}

import { CourseNav } from "@/components/shell/chrome";
export default function CourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <CourseNav />
      {children}
    </>
  );
}

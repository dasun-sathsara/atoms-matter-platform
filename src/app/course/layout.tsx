import { CourseNav } from "@/components/shell/chrome";
import { lessonOverview } from "@/lib/content";
import { loadNarration } from "@/lib/narration";

export default function CourseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lessons = lessonOverview();
  const navigation = lessons.map(
    ({ id, unitSlug, checkpointIds, formativeIds }) => ({
      id,
      unitSlug,
      checkpointIds,
      formativeIds,
    }),
  );
  return (
    <div className="course-shell">
      <noscript>
        <main
          className="wrap app-page course-no-script"
          id="main-content"
          tabIndex={-1}
        >
          <h1>Download a lesson</h1>
          <p>Each HTML lesson includes the full narration transcript.</p>
          <ol>
            {lessons.map(({ id, title, unitSlug, lessonSlug }) => {
              const narration = loadNarration(id);
              return (
                <li key={id}>
                  <strong>{title}</strong>
                  <div className="actions">
                    <a href={`/course/${unitSlug}/${lessonSlug}/offline`}>
                      Download HTML
                    </a>
                    <a href={narration.url} download={narration.filename}>
                      Download MP3
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        </main>
      </noscript>
      <CourseNav lessons={navigation} />
      <div className="course-content">{children}</div>
    </div>
  );
}

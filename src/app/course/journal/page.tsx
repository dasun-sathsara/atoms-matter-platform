import { JournalEditor, PageHeading } from "@/components/shell/community";
export const metadata = { title: "My journal" };
export default function Page() {
  return (
    <main id="main-content" className="wrap app-page">
      <PageHeading title="My reflective journal" />
      <div className="journal-grid">
        {[1, 2, 3, 4].map((week) => (
          <JournalEditor key={week} week={week} />
        ))}
      </div>
    </main>
  );
}

import { JournalEditor, PageHeading } from "@/components/shell/community";
export const metadata = { title: "My Journal" };
export default function Page() {
  return (
    <main id="main-content" className="wrap app-page">
      <PageHeading title="My reflective journal">
        Use three short sentences each week to record what changed in your
        thinking. Your entries stay with this profile in this browser.
      </PageHeading>
      <div className="journal-grid">
        {[1, 2, 3, 4].map((week) => (
          <JournalEditor key={week} week={week} />
        ))}
      </div>
    </main>
  );
}

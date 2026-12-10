import { journalPrompts } from "@content/seed-community";
import { JournalEditor, PageHeading } from "@/components/shell/community";

export const metadata = { title: "My journal" };

export default function Page() {
  return (
    <main id="main-content" tabIndex={-1} className="wrap app-page">
      <PageHeading title="My reflective journal" />
      <section className="journal-guide" aria-label="Reflection prompts">
        <h2>Prompts for each week</h2>
        <ol>
          {journalPrompts.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
      <div className="journal-grid">
        {[1, 2, 3, 4].map((week) => (
          <JournalEditor key={week} week={week} showPrompts={false} />
        ))}
      </div>
    </main>
  );
}

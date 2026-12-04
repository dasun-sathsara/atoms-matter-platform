import { GlossaryPanel, PageHeading } from "@/components/shell/community";
export const metadata = { title: "Glossary Wiki" };
export default function Page() {
  return (
    <main id="main-content" className="wrap app-page">
      <PageHeading title="Class Chemistry Glossary">
        Look up a word, hear it spoken, or add a plain-English example from
        everyday life.
      </PageHeading>
      <GlossaryPanel />
    </main>
  );
}

import { GlossaryArt } from "@/components/art/page-art";
import { GlossaryPanel, PageHeading } from "@/components/shell/community";
export const metadata = { title: "Glossary Wiki" };
export default function Page() {
  return (
    <main id="main-content" tabIndex={-1} className="wrap app-page">
      <PageHeading
        title="Class chemistry glossary"
        tone="glossary"
        art={<GlossaryArt />}
      >
        The words of the course, with an everyday example for each. Add your
        own.
      </PageHeading>
      <GlossaryPanel />
    </main>
  );
}

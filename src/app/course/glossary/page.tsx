import { GlossaryPanel, PageHeading } from "@/components/shell/community";
export const metadata = { title: "Glossary Wiki" };
export default function Page() {
  return (
    <main id="main-content" tabIndex={-1} className="wrap app-page">
      <PageHeading title="Class chemistry glossary" />
      <GlossaryPanel />
    </main>
  );
}

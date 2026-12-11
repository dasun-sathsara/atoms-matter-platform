import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { OrderActivity, SortActivity } from "@/components/lesson/activities";
import {
  AnimatedDiagram,
  DiagnosticProbe,
  EnjoymentCard,
  FormativeCheck,
  ForumPrompt,
  JournalPrompt,
  MasteryCheck,
  Prediction,
  VideoEmbed,
} from "@/components/lesson/blocks";
import { BranchComparison } from "@/components/lesson/branch-comparison";
import { PracticeEvidence, TransferCheck } from "@/components/lesson/evidence";
import { AudioGlossaryStrip, GlossaryTerm } from "@/components/lesson/glossary";
import { Diagram, InteractiveSlot } from "@/components/lesson/interactive";
import { Chem, MathNotation } from "@/components/lesson/notation";
import { ModelSequence } from "@/components/lesson/sequence";
import {
  CompletionBadge,
  PatternBingo,
  RhythmCard,
  WriteResponse,
} from "@/components/lesson/study";
import { KolbStage } from "@/components/lesson/workspace";
import type { BlockName, ObservationStripProps } from "./lesson-blocks";

function LessonReview({ children }: { children: React.ReactNode }) {
  return (
    <section className="lesson-review" aria-labelledby="lesson-review">
      <h3 id="lesson-review" tabIndex={-1}>
        Review questions
      </h3>
      {children}
    </section>
  );
}

function ModelWalkthrough({
  title,
  frames,
}: {
  title: string;
  frames: {
    name: string;
    explanation: string;
    formula?: string;
    label?: string;
  }[];
}) {
  return (
    <ModelSequence
      title={title}
      frames={frames.map(({ formula, label, ...frame }) => ({
        ...frame,
        notation:
          formula && label ? (
            <Chem formula={formula} label={label} display />
          ) : undefined,
      }))}
    />
  );
}

function ObservationStrip({ plates }: ObservationStripProps) {
  return (
    <div className="observation-strip">
      {plates.map(({ src, alt, label }) => (
        <Diagram key={src} src={src} alt={alt} caption={label} />
      ))}
    </div>
  );
}

function LessonTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="lesson-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...values]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {values.map((value, column) => (
              <td key={headers[column + 1]}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const components = {
  Chem,
  MathNotation,
  ModelWalkthrough,
  LessonReview,
  LessonTable,
  Diagram,
  ObservationStrip,
  SortActivity,
  OrderActivity,
  KolbStage,
  DiagnosticProbe,
  InteractiveSlot,
  AnimatedDiagram,
  BranchComparison,
  GlossaryTerm,
  AudioGlossaryStrip,
  FormativeCheck,
  MasteryCheck,
  EnjoymentCard,
  ForumPrompt,
  JournalPrompt,
  VideoEmbed,
  Prediction,
  PracticeEvidence,
  TransferCheck,
  CompletionBadge,
  PatternBingo,
  RhythmCard,
  WriteResponse,
} satisfies Record<BlockName, unknown>;
export async function renderLesson(source: string) {
  const module = await evaluate(source, runtime);
  return <module.default components={components} />;
}

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { glossary } from "@content/glossary";
import { threads } from "@content/seed-community";
import { compile } from "@mdx-js/mdx";
import { getLessons } from "@/lib/content";
import {
  type BlockName,
  blockSchemas,
  checkpoints as requiredCheckpoints,
} from "@/lib/lesson-blocks";
import { type Ast, properties, walk } from "@/lib/mdx-structure";
import { loadNarration } from "@/lib/narration";
import { chemicalExpression, typeset } from "@/lib/notation";
import { stages } from "@/lib/schemas/lesson";
import { getWidgetEntries } from "../../scripts/widgets.mjs";

const reviewBlocks = new Set([
  "DiagnosticProbe",
  "Prediction",
  "WriteResponse",
  "PracticeEvidence",
  "TransferCheck",
  "FormativeCheck",
  "EnjoymentCard",
  "PatternBingo",
]);

function validateReview(tree: Ast) {
  const active = tree.children?.find(
    (node) => node.name === "KolbStage" && properties(node).stage === "active",
  );
  const review =
    tree.children?.flatMap(
      (node) =>
        node.children?.filter((child) => child.name === "LessonReview") ?? [],
    ) ?? [];
  const questionSection = review[0];
  const blocks = active?.children ?? [];
  const labIndex = blocks.findIndex((node) => node.name === "InteractiveSlot");
  const reviewIndex = blocks.indexOf(questionSection);
  if (review.length !== 1 || labIndex < 0 || reviewIndex <= labIndex)
    throw Error("Place one LessonReview after the active lesson lab.");
  const questionNodes = new Set(walk(questionSection));
  for (const node of walk(tree))
    if (node.name && reviewBlocks.has(node.name) && !questionNodes.has(node))
      throw Error(
        "Place written prompts and review questions in LessonReview.",
      );
  for (const checkpoint of [...walk(tree)].filter(
    (node) => node.name === "MasteryCheck",
  ))
    if (blocks.indexOf(checkpoint) <= reviewIndex)
      throw Error("Place mastery checkpoints after LessonReview.");
}

function asset(value: string) {
  if (
    value.includes("..") ||
    !value.startsWith("/") ||
    !existsSync(join(process.cwd(), "public", value))
  )
    throw Error(`Missing local asset ${value}`);
}
async function validate() {
  const entries = getWidgetEntries();
  const lessons = getLessons();
  const ids = new Set<string>(),
    paths = new Set<string>(),
    checkpoints = new Set<string>();
  for (const lesson of lessons) {
    const path = `content/units/${lesson.unitSlug}/${lesson.filename}`;
    const route = `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;
    if (paths.has(route) || ids.has(lesson.id))
      throw Error(`${path}: Duplicate lesson or route.`);
    ids.add(lesson.id);
    paths.add(route);
    loadNarration(lesson.id, true);
  }
  for (const lesson of lessons) {
    const file = `content/units/${lesson.unitSlug}/${lesson.filename}`;
    const foundStages: string[] = [];
    const widgetIds = new Set<string>();
    const idsInLesson = new Set<string>();
    const checkId = (id: string) => {
      if (idsInLesson.has(id)) throw Error(`Duplicate block item ID ${id}.`);
      idsInLesson.add(id);
    };
    const declared = entries.find((entry) => entry.id === lesson.widgetId);
    if (
      !declared?.path ||
      declared.unit !== lesson.week ||
      declared.owner !== lesson.owner.name ||
      lesson.filename !== `${lesson.id}.mdx`
    )
      throw Error(
        `${file}: Lesson widget, contributor or filename does not match the unit manifest.`,
      );
    await compile(lesson.source, {
      remarkPlugins: [
        () => (tree: Ast) => {
          try {
            validateReview(tree);
          } catch (error) {
            throw Error(
              file +
                ": " +
                (error instanceof Error ? error.message : String(error)),
            );
          }
          for (const node of walk(tree)) {
            try {
              if (
                ["mdxjsEsm", "mdxFlowExpression", "mdxTextExpression"].includes(
                  node.type,
                )
              )
                throw Error("Use named JSON-literal component props.");
              if (node.type === "image" && node.url) asset(node.url);
              if (node.type === "link" && node.url?.startsWith("/")) {
                const href = node.url.split("#")[0];
                if (
                  !paths.has(href) &&
                  ![
                    "/",
                    "/login",
                    "/signup",
                    "/course",
                    "/course/forums",
                    "/course/journal",
                    "/course/progress",
                    "/course/glossary",
                  ].includes(href)
                )
                  throw Error(`Unknown route ${href}`);
              }
              if (!node.name) continue;
              if (!Object.hasOwn(blockSchemas, node.name))
                throw Error(`Unknown MDX block ${node.name}.`);
              const props = properties(node);
              blockSchemas[node.name as BlockName].parse(props);
              if (node.name === "MathNotation")
                typeset(props.tex, props.display);
              if (node.name === "Chem")
                typeset(chemicalExpression(props.formula), props.display);
              if (node.name === "ModelWalkthrough")
                for (const frame of props.frames)
                  if (frame.formula)
                    typeset(chemicalExpression(frame.formula), true);
              if (node.name === "KolbStage") foundStages.push(props.stage);
              if (
                node.name === "DiagnosticProbe" ||
                node.name === "FormativeCheck" ||
                node.name === "MasteryCheck" ||
                node.name === "SortActivity" ||
                node.name === "OrderActivity"
              )
                checkId(props.id);
              if (node.name === "MasteryCheck") {
                if (checkpoints.has(props.id))
                  throw Error(`Duplicate mastery checkpoint ${props.id}`);
                checkpoints.add(props.id);
              }
              if (node.name === "InteractiveSlot") {
                if (
                  !entries.some(
                    (entry) =>
                      entry.path &&
                      entry.id === props.widgetId &&
                      entry.unit === lesson.week &&
                      entry.owner === lesson.owner.name,
                  )
                )
                  throw Error(
                    `Unknown widget or owner mismatch: ${props.widgetId}`,
                  );
                asset(props.fallbackImage);
                widgetIds.add(props.widgetId);
              }
              if (node.name === "Diagram") asset(props.src);
              if (node.name === "ObservationStrip")
                for (const { src } of props.plates) asset(src);
              if (node.name === "BranchComparison") {
                asset(props.baseline.image);
                for (const branch of props.branches) {
                  asset(branch.image);
                  for (const step of branch.trace)
                    if ("image" in step) asset(step.image);
                }
              }
              if (node.name === "AnimatedDiagram")
                for (const step of props.steps) asset(step.image);
              if (
                node.name === "GlossaryTerm" ||
                node.name === "AudioGlossaryStrip"
              )
                for (const term of props.termIds ?? [props.termId]) {
                  if (!glossary.some((item) => item.id === term))
                    throw Error(`Unknown glossary term ${term}`);
                }
              if (node.name === "JournalPrompt" && props.week !== lesson.week)
                throw Error("Journal week must match this lesson.");
              if (
                node.name === "ForumPrompt" &&
                !threads.some(
                  (thread) =>
                    thread.id === props.threadId &&
                    thread.lesson === lesson.lessonNumber,
                )
              )
                throw Error("Forum thread must belong to this lesson.");
              if (node.name === "VideoEmbed") {
                asset(props.poster);
                if (props.src.startsWith("/")) {
                  asset(props.src);
                  asset(props.captionTrack);
                  if (
                    !/^\uFEFF?WEBVTT|^WEBVTT/.test(
                      readFileSync(
                        join(process.cwd(), "public", props.captionTrack),
                        "utf8",
                      ),
                    )
                  )
                    throw Error("Caption file must be valid WebVTT.");
                }
              }
            } catch (error) {
              throw Error(
                `${file}:${lesson.lineOffset + (node.position?.start.line ?? 1)}: ${error instanceof Error ? error.message : String(error)}`,
              );
            }
          }
        },
      ],
    });
    if (foundStages.join() !== stages.join() || !widgetIds.has(lesson.widgetId))
      throw Error(
        `${file}: Expected four ordered Kolb stages and the lesson widget fallback.`,
      );
  }
  if (requiredCheckpoints.some((id) => !checkpoints.has(id)))
    throw Error("Each of the five weighted checkpoints must be present.");
  console.log(
    `Validated ${lessons.length} lessons with narration and ${entries.length} unit-owned widgets.`,
  );
}
validate().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

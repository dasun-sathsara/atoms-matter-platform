import { existsSync } from "node:fs";
import { join } from "node:path";
import { units } from "@content/course.meta";
import { glossary } from "@content/glossary";
import { threads } from "@content/seed-community";
import { compile } from "@mdx-js/mdx";
import { widgets } from "@/components/widgets/manifest";
import { getLessons } from "@/lib/content";
import {
  diagnosticSchema,
  fallbackSchema,
  questionSchema,
  stages,
} from "@/lib/schemas/lesson";

type Ast = {
  type: string;
  name?: string;
  attributes?: {
    type: string;
    name?: string;
    value?: string | { value: string } | null;
  }[];
  children?: Ast[];
};
function properties(node: Ast) {
  return Object.fromEntries(
    (node.attributes ?? []).map((attribute) => {
      if (attribute.type !== "mdxJsxAttribute" || !attribute.name)
        throw new Error("Use named MDX props.");
      const { value } = attribute;
      if (value === null || typeof value === "string")
        return [attribute.name, value];
      return [attribute.name, value ? JSON.parse(value.value) : undefined];
    }),
  );
}
async function validate() {
  const lessons = getLessons();
  const ids = new Set<string>();
  const routes = new Set<string>();
  for (const unit of units)
    if (lessons.filter((lesson) => lesson.unitSlug === unit.slug).length !== 2)
      throw new Error(`${unit.slug} must have two lessons.`);
  for (const lesson of lessons) {
    try {
      const route = `${lesson.unitSlug}/${lesson.lessonSlug}`;
      if (ids.has(lesson.id) || routes.has(route))
        throw new Error("Duplicate lesson ID or route.");
      ids.add(lesson.id);
      routes.add(route);
      const unit = units.find((unit) => unit.slug === lesson.unitSlug);
      if (
        !unit ||
        lesson.week !== unit.week ||
        lesson.owner.name !== unit.owner ||
        lesson.filename !== `${lesson.id}.mdx`
      )
        throw new Error("Lesson metadata does not match its unit or file.");
      const foundStages: string[] = [];
      const questionIds = new Set<string>();
      let widgetFound = false;
      let duration = 0;
      const uniqueQuestion = (id: string) => {
        if (questionIds.has(id)) throw new Error(`Duplicate question ${id}.`);
        questionIds.add(id);
      };
      function walk(node: Ast) {
        if (
          node.type === "mdxjsEsm" ||
          node.type === "mdxFlowExpression" ||
          node.type === "mdxTextExpression"
        )
          throw new Error("Use MDX prose and named JSON-literal block props.");
        if (node.name === "KolbStage") {
          const props = properties(node);
          if (
            !Number.isInteger(props.minutes) ||
            Number(props.minutes) < 1 ||
            typeof props.title !== "string" ||
            !props.title.trim()
          )
            throw new Error(
              "Every Kolb stage needs a title and positive integer duration.",
            );
          foundStages.push(String(props.stage));
          duration += Number(props.minutes);
        }
        if (node.name === "InteractiveSlot") {
          const props = fallbackSchema.parse(properties(node));
          if (!Object.hasOwn(widgets, props.widgetId))
            throw new Error(`Unknown widget ${props.widgetId}.`);
          if (!existsSync(join(process.cwd(), "public", props.fallbackImage)))
            throw new Error(`Missing fallback asset ${props.fallbackImage}.`);
          widgetFound ||= props.widgetId === lesson.widgetId;
        }
        if (node.name === "DiagnosticProbe")
          uniqueQuestion(diagnosticSchema.parse(properties(node)).id);
        if (node.name === "FormativeCheck" || node.name === "MasteryCheck") {
          const props = properties(node);
          if (
            typeof props.id !== "string" ||
            !props.id ||
            !Array.isArray(props.questions) ||
            !props.questions.length
          )
            throw new Error("A quiz needs an ID and at least one question.");
          for (const item of props.questions)
            uniqueQuestion(`${props.id}-${questionSchema.parse(item).id}`);
        }
        if (
          node.name === "GlossaryTerm" &&
          !glossary.some((term) => term.id === properties(node).termId)
        )
          throw new Error("Unknown glossary term.");
        if (
          node.name === "ForumPrompt" &&
          !threads.some((thread) => thread.id === properties(node).threadId)
        )
          throw new Error("Unknown forum thread.");
        for (const child of node.children ?? []) walk(child);
      }
      await compile(lesson.source, {
        remarkPlugins: [
          () => (tree: Ast) => {
            walk(tree);
          },
        ],
      });
      if (
        foundStages.join() !== stages.join() ||
        duration !== lesson.durationMinutes ||
        !widgetFound
      )
        throw new Error(
          "Use all four ordered Kolb stages, with matching duration and a fallback for the lesson widget.",
        );
    } catch (error) {
      throw new Error(
        `${lesson.filename}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  console.log(
    `Validated ${lessons.length} lessons, ordered stages, widget fallbacks and quizzes.`,
  );
}
validate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

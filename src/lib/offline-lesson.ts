import { readFileSync } from "node:fs";
import { join } from "node:path";
import { glossary } from "@content/glossary";
import { compile } from "@mdx-js/mdx";
import { bingo, chant } from "./chemistry/study-activities";
import type {
  BranchComparisonProps,
  ObservationStripProps,
} from "./lesson-blocks";
import { type Ast, properties } from "./mdx-structure";
import { loadNarration } from "./narration";
import { chemicalExpression, typeset } from "./notation";
import { airComparison } from "./particle-model";
import {
  type Lesson,
  type QuizQuestion,
  rubricDescriptions,
  soloLevels,
} from "./schemas/lesson";

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
let embeddedMath: string | undefined;

function mathStyles() {
  if (embeddedMath) return embeddedMath;
  const dist = join(process.cwd(), "node_modules", "katex", "dist");
  embeddedMath = readFileSync(join(dist, "katex.min.css"), "utf8")
    .replace(/,url\(fonts\/[^)]+\) format\("(?:woff|truetype)"\)/g, "")
    .replace(
      /url\(fonts\/(KaTeX_[\w-]+\.woff2)\)/g,
      (_, name) =>
        'url("data:font/woff2;base64,' +
        readFileSync(join(dist, "fonts", name)).toString("base64") +
        '")',
    );
  return embeddedMath;
}

function notation(tex: string, label: string, display = false) {
  const tag = display ? "div" : "span";
  return (
    "<" +
    tag +
    ' role="math" aria-label="' +
    escapeHtml(label) +
    '"><span aria-hidden="true">' +
    typeset(tex, display) +
    "</span></" +
    tag +
    ">"
  );
}

function picture(path: string, alt: string) {
  if (!/^\/images\/[\w/-]+\.(svg|png|webp|jpe?g)$/i.test(path)) return "";
  const extension = path.split(".").at(-1);
  const mime =
    extension === "svg"
      ? "image/svg+xml"
      : extension === "jpg"
        ? "image/jpeg"
        : `image/${extension}`;
  const encoded = readFileSync(join(process.cwd(), "public", path)).toString(
    "base64",
  );
  return `<img alt="${escapeHtml(alt)}" src="data:${mime};base64,${encoded}">`;
}
function table(caption: string, headers: string[], rows: string[][]) {
  const heading = headers
    .map((label) => `<th scope="col">${escapeHtml(label)}</th>`)
    .join("");
  const body = rows
    .map(
      ([label, ...values]) =>
        `<tr><th scope="row">${escapeHtml(label)}</th>${values.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("");
  return `<table><caption>${escapeHtml(caption)}</caption><thead><tr>${heading}</tr></thead><tbody>${body}</tbody></table>`;
}
function quiz(questions: QuizQuestion[]) {
  return questions
    .map(
      (question) =>
        `<p>${escapeHtml(question.question)}</p><ol class="quiz-options">${question.options
          .map(
            (option) =>
              `<li><details><summary>${escapeHtml(option.label)}</summary><p><strong>${option.correct ? "Correct." : "Reconsider."}</strong> ${escapeHtml(option.feedback)}</p></details></li>`,
          )
          .join("")}</ol>`,
    )
    .join("");
}
function render(node: Ast, plates: Map<string, string>): string {
  const children = () =>
    node.children?.map((child) => render(child, plates)).join("") ?? "";
  const wrap = (tag: string) => `<${tag}>${children()}</${tag}>`;
  if (node.type === "text" || node.type === "inlineCode")
    return escapeHtml(node.value);
  if (node.type === "image") return picture(node.url ?? "", node.alt ?? "");
  if (node.type === "heading") return wrap("h3");
  if (node.type === "paragraph") return wrap("p");
  if (node.type === "list") return wrap(node.ordered ? "ol" : "ul");
  if (node.type === "listItem") return wrap("li");
  if (node.type === "strong") return wrap("strong");
  if (node.type === "emphasis") return wrap("em");
  if (!node.name) return children();
  const p = properties(node);
  switch (node.name) {
    case "Chem":
      return notation(chemicalExpression(p.formula), p.label, p.display);
    case "MathNotation":
      return notation(p.tex, p.label, p.display);
    case "LessonReview":
      return (
        '<section id="lesson-review"><h3>Review questions</h3>' +
        children() +
        "</section>"
      );
    case "ModelWalkthrough":
      return (
        "<figure><figcaption>" +
        escapeHtml(p.title) +
        "</figcaption><ol>" +
        p.frames
          .map(
            (frame: {
              name: string;
              explanation: string;
              formula?: string;
              label?: string;
            }) =>
              "<li><strong>" +
              escapeHtml(frame.name) +
              "</strong><p>" +
              escapeHtml(frame.explanation) +
              "</p>" +
              (frame.formula && frame.label
                ? notation(chemicalExpression(frame.formula), frame.label, true)
                : "") +
              "</li>",
          )
          .join("") +
        "</ol></figure>"
      );
    case "KolbStage":
      return `<section><h2>${escapeHtml(p.title)} · ${escapeHtml(p.minutes)} min</h2>${children()}</section>`;
    case "ObservationStrip": {
      const { plates } = p as ObservationStripProps;
      return `<div class="observation-strip">${plates.map(({ src, alt, label }) => `<figure>${picture(src, alt)}<figcaption>${escapeHtml(label)}</figcaption></figure>`).join("")}</div>`;
    }
    case "Diagram": {
      const image = picture(p.src, p.alt);
      const specimen =
        p.className === "specimen-plate" ? ' class="specimen-plate"' : "";
      const first = !plates.has(p.src);
      const id = `lesson-figure-${plates.size + 1}`;
      if (first) plates.set(p.src, id);
      const caption = p.caption
        ? `<figcaption>${escapeHtml(p.caption)}</figcaption>`
        : "";
      return `<figure${first ? ` id="${id}"` : ""}${specimen}>${image}${caption}</figure>`;
    }
    case "LessonTable":
      return table(p.caption, p.headers, p.rows);
    case "SortActivity":
      return (
        `<section><h3>Sort it (${escapeHtml(p.bloom)}) · ${escapeHtml(p.title)}</h3><p>${escapeHtml(p.instruction)} Choose from: ${p.groups.map(escapeHtml).join(", ")}.</p><ol>` +
        p.items
          .map(
            (item: { label: string; group: string; feedback: string }) =>
              `<li>${escapeHtml(item.label)}<details><summary>Show answer</summary><p><strong>${escapeHtml(item.group)}.</strong> ${escapeHtml(item.feedback)}</p></details></li>`,
          )
          .join("") +
        "</ol></section>"
      );
    case "OrderActivity":
      return (
        `<section><h3>Put in order (${escapeHtml(p.bloom)}) · ${escapeHtml(p.title)}</h3><p>${escapeHtml(p.instruction)}</p><ul>` +
        [...p.steps]
          .sort()
          .map((step: string) => `<li>${escapeHtml(step)}</li>`)
          .join("") +
        "</ul><details><summary>Show the correct order</summary><ol>" +
        p.steps.map((step: string) => `<li>${escapeHtml(step)}</li>`).join("") +
        `</ol><p>${escapeHtml(p.explanation)}</p></details></section>`
      );
    case "InteractiveSlot": {
      const title = escapeHtml(p.fallbackTitle);
      const earlierPlate = plates.get(p.fallbackImage);
      const plate = earlierPlate
        ? `<p><a href="#${earlierPlate}">Refer to the earlier figure for this worksheet.</a></p>`
        : picture(p.fallbackImage, p.fallbackAlt ?? p.fallbackTitle);
      const full = table(p.fallbackTitle, p.fallbackHeaders, p.fallbackTable);
      const material = p.fallbackTask
        ? "<p>" +
          escapeHtml(p.fallbackTask) +
          "</p>" +
          table(
            p.fallbackTitle,
            p.fallbackHeaders.slice(0, -1),
            p.fallbackTable.map((row: string[]) => row.slice(0, -1)),
          ) +
          "<details><summary>Show " +
          escapeHtml(p.fallbackHeaders.at(-1).toLowerCase()) +
          "</summary>" +
          full +
          "</details>"
        : full;
      return (
        "<h3>" +
        title +
        "</h3><p>" +
        escapeHtml(p.fallbackSummary) +
        "</p>" +
        (p.fallbackPlateAfterTable ? material + plate : plate + material)
      );
    }
    case "DiagnosticProbe":
      return `<p>${escapeHtml(p.question)}</p><ul>${p.options.map((option: string) => `<li>${escapeHtml(option)}</li>`).join("")}</ul><p>${escapeHtml(p.revealNote)}</p>`;
    case "FormativeCheck":
      return quiz(p.questions);
    case "MasteryCheck": {
      const descriptions = p.soloRubric ?? rubricDescriptions;
      const rubric = soloLevels
        .map(
          (level, i) =>
            `<div><dt>${level}</dt><dd>${escapeHtml(descriptions[i])}</dd><dd>${escapeHtml(p.examples[i])}</dd></div>`,
        )
        .join("");
      return `<h3>${escapeHtml(p.title ?? "Mastery check")} · ${escapeHtml(p.unitWeight)}% of course</h3>${quiz(p.questions)}<p>${escapeHtml(p.writtenPrompt)}</p><details><summary>SOLO rubric and examples</summary><dl>${rubric}</dl></details>`;
    }
    case "BranchComparison": {
      const { title, instruction, baseline, branches } =
        p as BranchComparisonProps;
      const plate = ({ heading, image, alt, caption }: typeof baseline) =>
        `<h4>${escapeHtml(heading)}</h4><figure${image.includes("/lesson-concepts/") ? ' class="branch-photo"' : ""}>${picture(image, alt)}<figcaption>${escapeHtml(caption)}</figcaption></figure>`;

      const result = ({
        heading,
        trace,
        ...branch
      }: (typeof branches)[number]) =>
        "image" in trace[0]
          ? `<h4>${escapeHtml(heading)}</h4>${trace
              .map((step) =>
                "image" in step
                  ? `<figure class="${step.image.includes("/lesson-concepts/") ? "branch-state branch-photo" : "branch-state"}">${picture(step.image, step.alt)}<figcaption><strong>${escapeHtml(step.phase)}.</strong> ${escapeHtml(step.text)}</figcaption></figure>`
                  : "",
              )
              .join("")}`
          : `${plate({ heading, ...branch })}<ol>${trace.map((step) => `<li>${escapeHtml(step.text)}</li>`).join("")}</ol>`;
      return `<section class="branch-comparison"><h3>${escapeHtml(title)}</h3>${plate(baseline)}<p>${escapeHtml(instruction)}</p>${branches
        .map(
          (branch) =>
            `<section class="independent-branch"><h4>${escapeHtml(branch.label)}</h4>${result(branch)}</section>`,
        )
        .join("")}</section>`;
    }
    case "AnimatedDiagram":
      return p.steps
        .map(
          (step: { image: string; caption: string }) =>
            `<figure>${picture(step.image, step.caption)}<figcaption>${escapeHtml(step.caption)}</figcaption></figure>`,
        )
        .join("");
    case "GlossaryTerm": {
      const term = glossary.find((item) => item.id === p.termId);
      return term
        ? `<span title="${escapeHtml(term.definition)}">${children() || escapeHtml(term.title)}</span>`
        : children();
    }
    case "AudioGlossaryStrip":
      return (p.termIds ?? [p.termId])
        .map((id: string) => {
          const term = glossary.find((item) => item.id === id);
          return term
            ? `<span>${escapeHtml(term.title)} (${escapeHtml(term.definition)}) </span>`
            : "";
        })
        .join("");
    case "EnjoymentCard":
      return (
        `<h3>${escapeHtml(p.title)}</h3>` +
        p.items
          .map(
            (item: { question: string; note: string }) =>
              `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.note)}</p></details>`,
          )
          .join("")
      );
    case "RhythmCard":
      return (
        "<h3>First-20 elements rhythm song</h3><ol>" +
        chant.map((line) => `<li>${escapeHtml(line)}</li>`).join("") +
        "</ol>"
      );
    case "PatternBingo":
      return (
        "<h3>Periodic table scavenger bingo</h3>" +
        bingo
          .map(
            ([clue, answer]) =>
              `<details><summary>${escapeHtml(clue)}</summary><p>${escapeHtml(answer)}</p></details>`,
          )
          .join("")
      );
    case "CompletionBadge":
      return "<p>After submitting all five checkpoints in the course, download your completion badge in Lesson 4.2.</p>";
    case "VideoEmbed":
      return `<h3>${escapeHtml(p.title)} · transcript</h3><p>${escapeHtml(p.transcriptFallback)}</p>`;
    case "PracticeEvidence":
      return (
        "<h3>Compare the chamber readings</h3>" +
        picture(airComparison.image, airComparison.alt) +
        table(
          "Sealed air readings",
          airComparison.headers,
          airComparison.rows,
        ) +
        "<p>What changed between the two readings? Use the evidence above.</p>"
      );
    case "TransferCheck":
      return "<h3>Recall · air inside a football</h3><p>What changes when a sealed football is pressed against the floor?</p>";
    default:
      return p.prompt ? `<p>${escapeHtml(p.prompt)}</p>` : children();
  }
}
function offlineNarration(lessonId: string) {
  const narration = loadNarration(lessonId);
  const content = narration.chapters
    .map(
      ({ title, paragraphs }) =>
        `<h3>${escapeHtml(title)}</h3>${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}`,
    )
    .join("");
  return `<details><summary>Lesson narration transcript</summary><p><a href="https://underdog.ai">Voice by Underdog Woof</a>. Before going offline, download both the lesson HTML and the narration MP3 from the lesson page. Open the saved file, <strong>${escapeHtml(narration.filename)}</strong>, in any audio player. Synthetic English audio for noncommercial education.</p>${content}</details>`;
}

export async function offlineLesson(lesson: Lesson & { source: string }) {
  let body = "";
  await compile(lesson.source, {
    remarkPlugins: [
      () => (tree: Ast) => {
        body = render(tree, new Map());
      },
    ],
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(lesson.title)}</title><style>body{margin:2rem auto;width:min(68ch,calc(100% - 2rem));font:1.05rem/1.62 system-ui;color:#161b22;background:#faf9f5}img{display:block;max-inline-size:min(100%,38rem);block-size:auto}table{border-collapse:collapse;width:100%;font-size:.9em}caption{text-align:left;font-weight:650;margin-bottom:.25em}th,td{padding:.4rem;overflow-wrap:anywhere;border:1px solid #a4a69d;text-align:left}details,section{margin-block:1rem}.quiz-options details{margin-block:.25rem}.quiz-options p{margin-block:.35rem}.independent-branch{border-top:1px solid #a4a69d;padding-top:.5rem}h2{color:#1f3e4e}figure{margin-inline:0}.observation-strip,.branch-photo,.specimen-plate{display:grid;gap:.7rem;align-items:center}.specimen-plate{grid-template-columns:minmax(0,min(45%,10rem)) minmax(0,1fr)}.observation-strip{grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);max-inline-size:min(100%,34rem);margin-block:1rem}.observation-strip figure{margin:0}.observation-strip img,.branch-photo img{display:block;width:100%;object-fit:contain;background:#e8e9e3}.observation-strip img{aspect-ratio:3/2}.specimen-plate img{width:100%}.observation-strip figcaption,.branch-photo figcaption,.specimen-plate figcaption{font-size:.9em}.branch-photo{grid-template-columns:minmax(0,min(44%,12.5rem)) minmax(0,1fr)}.branch-photo img{aspect-ratio:6/5}${body.includes('class="katex"') ? mathStyles() : ""}</style><main><h1>${escapeHtml(lesson.title)}</h1><p>Offline reading copy. Write responses separately and return to the online course to save progress.</p>${offlineNarration(lesson.id)}${body}</main></html>`;
}

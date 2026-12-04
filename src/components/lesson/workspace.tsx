"use client";

import { threads } from "@content/seed-community";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Library,
  MessageSquare,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";
import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from "react";
import {
  ForumThread,
  GlossaryPanel,
  JournalEditor,
} from "@/components/shell/community";
import { LiteToggle } from "@/components/shell/preferences";
import { Overlay } from "@/components/ui/dialog";
import {
  type Lesson,
  type Stage,
  stageLabels,
  stages,
} from "@/lib/schemas/lesson";
import { useCourse, useLearner } from "@/lib/storage/store";

type Tool = "forum" | "glossary" | "journal";
type LessonContextValue = {
  lesson: Lesson;
  current: number;
  open: (tool: Tool, thread?: string) => void;
};
const LessonContext = createContext<LessonContextValue | null>(null);
export function useLesson() {
  const context = useContext(LessonContext);
  if (!context)
    throw new Error("A lesson block must be inside the lesson workspace.");
  return context;
}
const shortLabels = ["Trigger", "Predict", "Learn", "Practice"];
const href = (lesson: Lesson) =>
  `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;

export function Workspace({
  lesson,
  previous,
  next,
  sibling,
  children,
}: {
  lesson: Lesson;
  previous?: Lesson;
  next?: Lesson;
  sibling?: Lesson;
  children: ReactNode;
}) {
  const learner = useLearner();
  const entry = learner.lessons[lesson.id];
  const save = useCourse((state) => state.lesson);
  const current = entry?.stage ?? 0;
  const [tool, setTool] = useState<Tool>("forum");
  const [showTools, setShowTools] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [threadId, setThreadId] = useState(
    threads.find((t) => t.lesson === lesson.lessonNumber)?.id ?? "",
  );
  const opener = useRef<HTMLElement | null>(null);
  const anchor = useRef<HTMLDivElement>(null);
  function open(tool: Tool, thread?: string) {
    opener.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (thread) setThreadId(thread);
    setTool(tool);
    setShowTools(true);
  }
  function go(index: number, moveFocus = false) {
    save(lesson.id, { stage: index });
    if (moveFocus) requestAnimationFrame(() => anchor.current?.focus());
  }
  return (
    <LessonContext.Provider value={{ lesson, current, open }}>
      <main
        className={`wrap lesson-layout ${collapsed ? "rail-collapsed" : ""}`}
        id="main-content"
      >
        <aside className="lesson-rail">
          <div className="rail-top">
            <Link href="/course" className="back-link">
              <ArrowLeft size={16} /> <span>Course menu</span>
            </Link>
            <button
              type="button"
              className="icon-button rail-toggle"
              aria-label={
                collapsed
                  ? "Expand lesson navigation"
                  : "Collapse lesson navigation"
              }
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>
          </div>
          <div className="rail-heading">
            <small>
              Unit {lesson.week} · Lesson {lesson.lessonNumber}
            </small>
            <strong>{lesson.title}</strong>
            <progress
              aria-label="Lesson stage"
              max={4}
              value={entry?.complete ? 4 : current + 1}
            />
          </div>
          <nav aria-label="Lesson stages" className="stage-stepper">
            {stages.map((stage, i) => (
              <button
                type="button"
                aria-current={current === i ? "step" : undefined}
                aria-controls={`stage-${stage}`}
                key={stage}
                onClick={() => go(i, true)}
              >
                <span className="step-number">{i + 1}</span>
                <span className="step-desktop">{stageLabels[i]}</span>
                <span className="step-mobile">{shortLabels[i]}</span>
              </button>
            ))}
          </nav>
          {sibling && (
            <Link className="sibling-link" href={href(sibling)}>
              Lesson {sibling.lessonNumber} <ArrowRight size={16} />
            </Link>
          )}
        </aside>
        <div className="lesson-center">
          <div className="lesson-breadcrumb">
            <span>
              Week {lesson.week} / Lesson {lesson.lessonNumber}
            </span>
            <div className="lesson-tools">
              <button
                type="button"
                className="button ghost"
                onClick={() => open("forum")}
              >
                <MessageSquare size={17} /> Forum
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => open("glossary")}
              >
                <Library size={17} /> Wiki
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => open("journal")}
              >
                <NotebookPen size={17} /> Journal
              </button>
            </div>
          </div>
          <header className="lesson-header">
            <h1>{lesson.title}</h1>
            <p className="muted">
              {lesson.nieAnchor} · {lesson.durationMinutes} min
            </p>
            {lesson.outcomes.map((outcome) => (
              <div className="outcome" key={outcome.code}>
                <strong>{outcome.code}</strong>
                <p>{outcome.statement}</p>
                <div className="tags">
                  <span>Bloom · {outcome.bloom}</span>
                  <span>SOLO · {outcome.solo}</span>
                </div>
              </div>
            ))}
            <LiteToggle />
          </header>
          <div className="lesson-stream" ref={anchor} tabIndex={-1}>
            {children}
            <div className="stage-controls">
              {current > 0 && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => go(current - 1, true)}
                >
                  <ChevronLeft size={18} /> Previous stage
                </button>
              )}
              {current < 3 && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => go(current + 1, true)}
                >
                  Next stage <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
          <footer className="lesson-footer">
            <div className="desktop-lesson-nav">
              {previous && (
                <Link className="button secondary" href={href(previous)}>
                  <ArrowLeft size={17} /> Previous Lesson
                </Link>
              )}
              {next && (
                <Link className="button secondary" href={href(next)}>
                  Next Lesson <ArrowRight size={17} />
                </Link>
              )}
            </div>
            <button
              className="button primary"
              type="button"
              aria-pressed={Boolean(entry?.complete)}
              onClick={() => save(lesson.id, { complete: !entry?.complete })}
            >
              <Check size={18} />
              {entry?.complete ? "Lesson Complete" : "Mark Lesson Complete"}
            </button>
          </footer>
        </div>
        <div className="lesson-mobile-bar">
          <Link
            className="button ghost"
            href={previous ? href(previous) : "/course"}
          >
            <ChevronLeft size={18} /> Prev
          </Link>
          <button
            className="button secondary"
            type="button"
            onClick={() => open("forum")}
          >
            <BookOpen size={17} /> Forum / Wiki / Journal
          </button>
          <Link className="button ghost" href={next ? href(next) : "/course"}>
            Next <ChevronRight size={18} />
          </Link>
        </div>
      </main>
      <Overlay
        drawer
        open={showTools}
        onOpenChange={(value) => {
          setShowTools(value);
          if (!value) requestAnimationFrame(() => opener.current?.focus());
        }}
        title="Lesson tools"
        description={`Week ${lesson.week} · Lesson ${lesson.lessonNumber}`}
      >
        <Tabs.Root
          value={tool}
          onValueChange={(value) => setTool(value as Tool)}
        >
          <Tabs.List className="drawer-tabs" aria-label="Lesson tools">
            <Tabs.Trigger value="forum">Forum</Tabs.Trigger>
            <Tabs.Trigger value="glossary">Glossary</Tabs.Trigger>
            <Tabs.Trigger value="journal">My Journal</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="forum">
            <ForumThread threadId={threadId} />
          </Tabs.Content>
          <Tabs.Content value="glossary">
            <GlossaryPanel compact initialUnit={lesson.week} />
          </Tabs.Content>
          <Tabs.Content value="journal">
            <JournalEditor week={lesson.week} />
          </Tabs.Content>
        </Tabs.Root>
      </Overlay>
    </LessonContext.Provider>
  );
}
export function KolbStage({
  stage,
  title,
  minutes,
  children,
}: {
  stage: Stage;
  title: string;
  minutes: number;
  children: ReactNode;
}) {
  const { current } = useLesson();
  const index = stages.indexOf(stage);
  return (
    <section
      className="lesson-stage"
      id={`stage-${stage}`}
      hidden={index !== current}
      aria-labelledby={`heading-${stage}`}
    >
      <p className="week-label">
        Stage {index + 1} of 4 · {stageLabels[index]} · {minutes} min
      </p>
      <h2 id={`heading-${stage}`}>{title}</h2>
      <div className="prose">{index === current ? children : null}</div>
    </section>
  );
}

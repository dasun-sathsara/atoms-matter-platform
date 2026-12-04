"use client";

import { threads } from "@content/seed-community";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Library,
  MessageSquare,
  NotebookPen,
} from "lucide-react";
import Link from "next/link";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ForumThread,
  GlossaryPanel,
  JournalEditor,
} from "@/components/shell/community";
import { Overlay } from "@/components/ui/dialog";
import {
  type Lesson,
  type Stage,
  stageLabels,
  stages,
} from "@/lib/schemas/lesson";
import { canFinish, useCourse, useLearner } from "@/lib/storage/store";

type Tool = "forum" | "glossary" | "journal";
type Value = {
  lesson: Lesson;
  current: number;
  open: (tool: Tool, thread?: string) => void;
};
const LessonContext = createContext<Value | null>(null);
export function useLesson() {
  const value = useContext(LessonContext);
  if (!value) throw Error("A lesson block requires the lesson workspace.");
  return value;
}
const titles = ["Trigger", "Predict", "Learn", "Practice"];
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
  const ready = useCourse((state) => state.ready);
  const profile = useCourse((state) => state.profile);
  const current = entry?.stage ?? 0;
  const [tool, setTool] = useState<Tool>("forum");
  const [drawer, setDrawer] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState("");
  const [thread, setThread] = useState(
    threads.find((t) => t.lesson === lesson.lessonNumber)?.id ?? "",
  );
  const activeHeading = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!ready) return;
    const target = new URLSearchParams(window.location.search).get("stage");
    const state = useCourse.getState();
    const record = state.learners[profile.id]?.lessons[lesson.id];
    const requested = target ? stages.indexOf(target as Stage) : -1;
    if (requested >= 0 && record?.stage !== requested)
      save(lesson.id, { stage: requested });
    else if (!record) save(lesson.id, { stage: 0 });
  }, [lesson.id, profile.id, ready, save]);
  function go(index: number) {
    save(lesson.id, { stage: index });
    requestAnimationFrame(() =>
      activeHeading.current
        ?.querySelector<HTMLElement>(`#heading-${stages[index]}`)
        ?.focus(),
    );
  }
  function open(nextTool: Tool, threadId?: string) {
    if (threadId) setThread(threadId);
    setTool(nextTool);
    setDrawer(true);
  }
  const finished =
    entry?.complete && canFinish(lesson, entry, learner.assessments);
  const actionable = canFinish(lesson, entry, learner.assessments);
  return (
    <LessonContext.Provider value={{ lesson, current, open }}>
      <main className="wrap lesson-layout" id="main-content">
        <aside className="lesson-rail">
          <Link href="/course" className="back-link">
            <ArrowLeft size={16} /> Curriculum
          </Link>
          <nav className="stage-stepper" aria-label="Lesson stages">
            {stages.map((stage, i) => (
              <button
                key={stage}
                type="button"
                aria-label={`${i + 1}. ${titles[i]} · ${stageLabels[i]}`}
                aria-current={current === i ? "step" : undefined}
                aria-controls={`stage-${stage}`}
                onClick={() => go(i)}
              >
                <span className="step-number">{i + 1}</span>
                {titles[i]}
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
              Week {lesson.week} · Lesson {lesson.lessonNumber}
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
                <Library size={17} /> Glossary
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
            <ul className="lesson-goals">
              {lesson.outcomes.map((outcome) => (
                <li key={outcome.code}>{outcome.statement}</li>
              ))}
            </ul>
            <details className="lesson-metadata">
              <summary>Lesson details</summary>
              <p>
                {lesson.nieAnchor} · {lesson.durationMinutes} min
              </p>
              {lesson.outcomes.map((outcome) => (
                <p key={outcome.code}>
                  {outcome.code} · Bloom: {outcome.bloom} · SOLO: {outcome.solo}
                </p>
              ))}
            </details>
          </header>
          <article className="lesson-stream" ref={activeHeading}>
            {children}
            <div className="stage-controls">
              {current === 3 ? (
                <>
                  <button
                    type="button"
                    className="button primary"
                    disabled={!actionable || finished}
                    onClick={() => save(lesson.id, { complete: true })}
                  >
                    <Check size={18} />
                    {finished ? "Lesson finished" : "Finish lesson"}
                  </button>
                  {!actionable && (
                    <p className="small-note">
                      {lesson.checkpointIds.length
                        ? "Submit the required checkpoints to finish this lesson."
                        : "Attempt a formative question to finish this lesson."}
                    </p>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => go(current + 1)}
                >
                  Continue to {titles[current + 1]} <ArrowRight size={18} />
                </button>
              )}
            </div>
          </article>
          <footer className="lesson-footer">
            {previous && (
              <Link className="button secondary" href={href(previous)}>
                <ArrowLeft size={17} /> Previous lesson
              </Link>
            )}
            {next && (
              <Link className="button secondary" href={href(next)}>
                Next lesson <ArrowRight size={17} />
              </Link>
            )}
            <button
              type="button"
              className="button ghost"
              onClick={async () => {
                setOfflineStatus("Preparing the offline copy…");
                try {
                  const response = await fetch(`${href(lesson)}/offline`, {
                    signal: AbortSignal.timeout(10000),
                  });
                  if (!response.ok) throw Error();
                  const url = URL.createObjectURL(await response.blob());
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `atoms-matter-${lesson.id}.html`;
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                  setOfflineStatus("Offline copy downloaded.");
                } catch {
                  setOfflineStatus(
                    "Download failed. Reconnect and select Download lesson again.",
                  );
                }
              }}
            >
              <Download size={17} /> Download lesson
            </button>
            <small role="status">{offlineStatus}</small>
          </footer>
        </div>
      </main>
      <Overlay
        drawer
        open={drawer}
        onOpenChange={setDrawer}
        title="Lesson tools"
        description={`Lesson ${lesson.lessonNumber}`}
      >
        <Tabs.Root
          value={tool}
          onValueChange={(value) => setTool(value as Tool)}
        >
          <Tabs.List className="drawer-tabs" aria-label="Lesson tools">
            <Tabs.Trigger value="forum">Forum</Tabs.Trigger>
            <Tabs.Trigger value="glossary">Glossary</Tabs.Trigger>
            <Tabs.Trigger value="journal">Journal</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="forum">
            <ForumThread threadId={thread} />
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
      {index === current && (
        <div className="stage-enter">
          <div className="stage-title">
            <h2 id={`heading-${stage}`} tabIndex={-1}>
              {title}
            </h2>
            <span>{minutes} min</span>
          </div>
          <div className="prose">{children}</div>
        </div>
      )}
    </section>
  );
}

"use client";

import { threads } from "@content/seed-community";
import IconArrowLeft from "@tabler/icons-react/icons/IconArrowLeft";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconBook2 from "@tabler/icons-react/icons/IconBook2";
import IconCheck from "@tabler/icons-react/icons/IconCheck";
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck";
import IconClock from "@tabler/icons-react/icons/IconClock";
import IconDownload from "@tabler/icons-react/icons/IconDownload";
import IconMessageCircle from "@tabler/icons-react/icons/IconMessageCircle";
import IconNotebook from "@tabler/icons-react/icons/IconNotebook";
import IconTools from "@tabler/icons-react/icons/IconTools";
import Link from "next/link";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { LessonScene } from "@/components/art/lesson-scene";
import {
  ForumThread,
  GlossaryPanel,
  JournalEditor,
} from "@/components/shell/community";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/collapsible";
import { Overlay } from "@/components/ui/dialog";
import { AppIcon } from "@/components/ui/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Narration } from "@/lib/narration";
import {
  type Lesson,
  type Stage,
  stages,
  studyStageLabels,
} from "@/lib/schemas/lesson";
import { canFinish, useCourse, useLearner } from "@/lib/storage/store";
import { NarrationPlayer } from "./narration-player";
import "./lesson-workspace.css";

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
const titles = studyStageLabels;
const href = (lesson: Lesson) =>
  `/course/${lesson.unitSlug}/${lesson.lessonSlug}`;

function practiceAnchor(hash: string, checkpoints: string[]) {
  const id = hash.slice(1);
  return id === "lesson-lab" ||
    id === "lesson-review" ||
    (id.startsWith("checkpoint-") && checkpoints.includes(id.slice(11)))
    ? id
    : "";
}

function NarrationJump() {
  const [narrationAbove, setNarrationAbove] = useState(false);
  useEffect(() => {
    const panel = document.getElementById("lesson-narration");
    if (!panel) return;
    const observer = new IntersectionObserver(([visibility]) => {
      setNarrationAbove(visibility.boundingClientRect.bottom <= 0);
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);
  return (
    <Button
      variant="bare"
      className="review-link narration-jump"
      data-away={narrationAbove || undefined}
      aria-controls="lesson-narration"
      onClick={() => {
        const narrationPanel = document.getElementById("lesson-narration");
        if (!narrationPanel) return;
        narrationPanel.focus({ preventScroll: true });
        narrationPanel.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      }}
    >
      Narration
    </Button>
  );
}

export function Workspace({
  lesson,
  previous,
  next,
  narration,
  children,
}: {
  lesson: Lesson;
  previous?: Lesson;
  next?: Lesson;
  narration: Narration;
  children: ReactNode;
}) {
  const learner = useLearner();
  const entry = learner.lessons[lesson.id];
  const save = useCourse((state) => state.lesson);
  const ready = useCourse((state) => state.ready);
  // The stage on screen and the stored resume stage are different things.
  // A stage link or a Back step sets the viewed stage only. The stepper sets
  // both, because choosing a stage there is the learner moving their resume
  // point. viewStage null means follow the stored stage.
  const [viewStage, setViewStage] = useState<number | null>(null);
  const current = viewStage ?? entry?.stage ?? 0;
  const [tool, setTool] = useState<Tool>("forum");
  const [drawer, setDrawer] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState("");
  const [thread, setThread] = useState(
    threads.find((t) => t.lesson === lesson.lessonNumber)?.id ?? "",
  );
  const activeHeading = useRef<HTMLElement | null>(null);
  const normalisedStage = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const readLocation = () => {
      const url = new URL(window.location.href);
      const stage = stages.indexOf(url.searchParams.get("stage") as Stage);
      const target = practiceAnchor(url.hash, lesson.checkpointIds);
      setViewStage(target ? 3 : stage >= 0 ? stage : null);
    };
    readLocation();
    window.addEventListener("popstate", readLocation);
    window.addEventListener("hashchange", readLocation);
    return () => {
      window.removeEventListener("popstate", readLocation);
      window.removeEventListener("hashchange", readLocation);
    };
  }, [lesson.checkpointIds, ready]);
  useEffect(() => {
    if (!ready || viewStage !== null) return;
    const url = new URL(window.location.href);
    const stored = stages[entry?.stage ?? 0];
    const currentParam = url.searchParams.get("stage");
    // The first write can happen before an account session restores and a
    // different stored stage appears. Only rewrite a value this effect put
    // there itself, never one the learner arrived with.
    if (currentParam && normalisedStage.current !== currentParam) return;
    if (currentParam === stored) return;
    normalisedStage.current = stored;
    url.searchParams.set("stage", stored);
    window.history.replaceState(null, "", url);
  }, [entry?.stage, ready, viewStage]);
  useEffect(() => {
    if (!ready || current !== 3) return;
    let frame = 0;
    const focusAnchor = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const name = practiceAnchor(window.location.hash, lesson.checkpointIds);
        if (!name) return;
        const section = document.getElementById(name);
        if (!section) return;
        const heading = name.startsWith("checkpoint-")
          ? section.querySelector("h3")
          : section;
        heading?.focus({ preventScroll: true });
        section.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    focusAnchor();
    window.addEventListener("popstate", focusAnchor);
    window.addEventListener("hashchange", focusAnchor);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", focusAnchor);
      window.removeEventListener("hashchange", focusAnchor);
    };
  }, [current, lesson.checkpointIds, ready]);
  const stepper = useRef<HTMLElement>(null);
  useEffect(() => {
    // On phones the stage strip scrolls sideways; keep the current stage in view.
    const nav = stepper.current;
    const step = nav?.children[current] as HTMLElement | undefined;
    if (!nav || !step || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({
      left: step.offsetLeft - (nav.clientWidth - step.offsetWidth) / 2,
    });
  }, [current]);
  function go(index: number) {
    const url = new URL(window.location.href);
    url.searchParams.set("stage", stages[index]);
    url.hash = "";
    window.history.pushState(null, "", url);
    setViewStage(index);
    save(lesson.id, { stage: index });
    requestAnimationFrame(() => {
      const heading = activeHeading.current?.querySelector<HTMLElement>(
        `#heading-${stages[index]}`,
      );
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  function open(nextTool: Tool, threadId?: string) {
    if (threadId) setThread(threadId);
    setTool(nextTool);
    setDrawer(true);
  }
  async function downloadOfflineLesson() {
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
        "Download failed. Reconnect and select Download HTML again.",
      );
    }
  }
  const finished =
    entry?.complete && canFinish(lesson, entry, learner.assessments);
  const actionable = canFinish(lesson, entry, learner.assessments);
  return (
    <LessonContext.Provider value={{ lesson, current, open }}>
      <main
        className="wrap lesson-layout"
        id="main-content"
        tabIndex={-1}
        data-unit={lesson.week}
      >
        <aside className="lesson-rail">
          <nav
            className="stage-stepper"
            aria-label="Lesson stages"
            ref={stepper}
          >
            {stages.map((stage, i) => (
              <Button
                variant="bare"
                key={stage}
                type="button"
                aria-label={`${i + 1}. ${titles[i]} · ${lesson.stageMinutes[i]} minutes${current !== i && entry?.visited?.includes(i) ? ", visited" : ""}`}
                data-visited={entry?.visited?.includes(i) || undefined}
                aria-current={current === i ? "step" : undefined}
                aria-controls={`stage-${stage}`}
                onClick={() => go(i)}
              >
                <span className="step-number" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="step-title">
                  {titles[i]}
                  {current !== i && entry?.visited?.includes(i) && (
                    <small>Viewed</small>
                  )}
                </span>
                <span className="step-minutes" aria-hidden="true">
                  {lesson.stageMinutes[i]}m
                </span>
              </Button>
            ))}
          </nav>
          {current === 3 && (
            <a className="review-link" href="#lesson-review">
              Review questions
            </a>
          )}
          {finished && (
            <p className="rail-finished">
              <AppIcon glyph={IconCircleCheck} size="small" /> Lesson completed
            </p>
          )}
          <NarrationJump key={lesson.id} />
        </aside>
        <div className="lesson-center">
          <div className="lesson-breadcrumb">
            <div className="lesson-coordinate">
              <Link href={`/course#${lesson.unitSlug}`}>
                Week {lesson.week}
              </Link>
              <span aria-hidden="true">/</span>
              <span>Lesson {lesson.lessonNumber}</span>
              <span className="lesson-duration">
                <AppIcon glyph={IconClock} size="small" />{" "}
                {lesson.durationMinutes} min total
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              className="lesson-tools-trigger"
              aria-haspopup="dialog"
              onClick={() => setDrawer(true)}
            >
              <AppIcon glyph={IconTools} size="small" /> Lesson tools
            </Button>
          </div>
          <header className="lesson-header">
            <h1>{lesson.title}</h1>
            <LessonScene lesson={lesson.lessonNumber} />
            <ul className="lesson-goals">
              {lesson.outcomes.map((outcome) => (
                <li key={outcome.code}>{outcome.statement}</li>
              ))}
            </ul>
            <Disclosure
              className="lesson-metadata"
              label="Syllabus and outcomes"
            >
              <p>{lesson.nieAnchor}</p>
              {lesson.outcomes.map((outcome) => (
                <p key={outcome.code}>
                  {outcome.code} · Bloom: {outcome.bloom} · SOLO: {outcome.solo}
                </p>
              ))}
            </Disclosure>
          </header>
          <NarrationPlayer
            key={lesson.id}
            narration={narration}
            stage={current}
            offlineLesson={
              <Button asChild variant="ghost">
                <a
                  href={`${href(lesson)}/offline`}
                  download={`atoms-matter-${lesson.id}.html`}
                  aria-label="Download HTML lesson"
                  onClick={(event) => {
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0
                    )
                      return;
                    event.preventDefault();
                    void downloadOfflineLesson();
                  }}
                >
                  <AppIcon glyph={IconDownload} /> Download HTML
                </a>
              </Button>
            }
            offlineStatus={offlineStatus}
          />
          <article className="lesson-stream" ref={activeHeading}>
            {children}
            <div className="stage-controls">
              {current > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => go(current - 1)}
                >
                  <AppIcon glyph={IconArrowLeft} inline /> Back to{" "}
                  {titles[current - 1]}
                </Button>
              )}
              {current === 3 ? (
                <>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={!actionable || finished}
                    onClick={() => save(lesson.id, { complete: true })}
                  >
                    <AppIcon glyph={IconCheck} />
                    {finished ? "Lesson finished" : "Finish lesson"}
                  </Button>
                  {!actionable && (
                    <p className="small-note">
                      {lesson.checkpointIds.length
                        ? "Submit the required checkpoints to finish this lesson."
                        : "Attempt a formative question to finish this lesson."}
                    </p>
                  )}
                </>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => go(current + 1)}
                >
                  Continue to {titles[current + 1]}{" "}
                  <AppIcon glyph={IconArrowRight} inline />
                </Button>
              )}
            </div>
          </article>
          {current === 3 && (
            <nav className="lesson-footer" aria-label="Lesson navigation">
              {previous && (
                <Button asChild variant="secondary">
                  <Link href={href(previous)}>
                    <AppIcon glyph={IconArrowLeft} inline /> Previous lesson
                  </Link>
                </Button>
              )}
              {next && (
                <Button asChild variant="secondary">
                  <Link href={href(next)}>
                    Next lesson <AppIcon glyph={IconArrowRight} inline />
                  </Link>
                </Button>
              )}
            </nav>
          )}
        </div>
      </main>
      <Overlay
        drawer
        open={drawer}
        onOpenChange={setDrawer}
        title="Lesson tools"
      >
        <Tabs
          className="lesson-tool-tabs"
          value={tool}
          onValueChange={(value) => setTool(value as Tool)}
        >
          <TabsList className="drawer-tabs" aria-label="Lesson tools">
            <TabsTrigger value="forum">
              <AppIcon glyph={IconMessageCircle} size="small" /> Forum
            </TabsTrigger>
            <TabsTrigger value="glossary">
              <AppIcon glyph={IconBook2} size="small" /> Glossary
            </TabsTrigger>
            <TabsTrigger value="journal">
              <AppIcon glyph={IconNotebook} size="small" /> Journal
            </TabsTrigger>
          </TabsList>
          <TabsContent value="forum">
            <ForumThread threadId={thread} />
          </TabsContent>
          <TabsContent value="glossary">
            <GlossaryPanel compact initialUnit={lesson.week} />
          </TabsContent>
          <TabsContent value="journal">
            <JournalEditor week={lesson.week} />
          </TabsContent>
        </Tabs>
      </Overlay>
    </LessonContext.Provider>
  );
}
export function KolbStage({
  stage,
  title,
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
          </div>
          <div className="prose">{children}</div>
        </div>
      )}
    </section>
  );
}

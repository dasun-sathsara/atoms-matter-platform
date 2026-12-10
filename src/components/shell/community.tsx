"use client";

import { course, units } from "@content/course.meta";
import { glossary } from "@content/glossary";
import {
  journalPrompts,
  peerChecklist,
  threads,
} from "@content/seed-community";
import IconBook2 from "@tabler/icons-react/icons/IconBook2";
import IconChevronRight from "@tabler/icons-react/icons/IconChevronRight";
import IconMessageCirclePlus from "@tabler/icons-react/icons/IconMessageCirclePlus";
import IconNotebook from "@tabler/icons-react/icons/IconNotebook";
import IconPlus from "@tabler/icons-react/icons/IconPlus";
import IconSearch from "@tabler/icons-react/icons/IconSearch";
import Link from "next/link";
import { useRef, useState } from "react";
import { z } from "zod";
import { TermCard } from "@/components/lesson/glossary";
import { useFragmentTarget } from "@/components/shell/fragment-target";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Overlay } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { SelectField } from "@/components/ui/select-field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { rubricDescriptions, soloLevels } from "@/lib/schemas/lesson";
import { downloadLocal } from "@/lib/storage/adapter";
import {
  journalKey,
  mastery,
  useCourse,
  useLearner,
} from "@/lib/storage/store";

export function PageHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
const unitOptions = units.map(({ week }) => ({
  value: String(week),
  label: `Unit ${week}`,
}));
const filterOptions = [{ value: "0", label: "All units" }, ...unitOptions];
const termSchema = z.object({
  title: z.string().trim().min(2).max(60),
  definition: z.string().trim().min(8).max(400),
  example: z.string().trim().min(5).max(400),
  unit: z.coerce.number().int().min(1).max(4),
});
export function GlossaryPanel({
  initialUnit = 0,
  compact = false,
}: {
  initialUnit?: number;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState(initialUnit);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const terms = useCourse((state) => state.terms);
  const all = [...glossary, ...terms];
  const normalize = (value: string) =>
    value
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\s-]+/g, " ")
      .trim();
  const aliases: Record<string, string> = {
    "ionic lattice": "sodium chloride table salt nacl salt crystal",
    "outer-shell electron": "electronic configuration electron configuration",
    "mobile ion": "ion ions charged particle",
    cation: "ion ions positive",
    anion: "ion ions negative",
    isotope: "isotopes radioisotope",
  };
  const results = all.filter(
    (term) =>
      (!unit || term.unit === unit) &&
      normalize(
        [
          term.title,
          term.definition,
          term.example,
          term.si,
          term.ta,
          aliases[term.title.toLowerCase()],
        ]
          .filter(Boolean)
          .join(" "),
      ).includes(normalize(query)),
  );
  return (
    <>
      <div className="community-tools">
        <Label className="search-field">
          <AppIcon glyph={IconSearch} />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search glossary"
            placeholder="Search chemistry terms"
          />
        </Label>
        <SelectField
          label="Filter by unit"
          hideLabel
          value={String(unit)}
          onValueChange={(value) => setUnit(Number(value))}
          options={filterOptions}
        />
        {!compact && (
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            <AppIcon glyph={IconPlus} /> Add Glossary Term
          </Button>
        )}
      </div>
      <p className="result-count" role="status">
        {results.length} {results.length === 1 ? "term" : "terms"}
      </p>
      <div className={compact ? "drawer-terms" : "terms-grid"}>
        {results.map((term) => (
          <TermCard key={term.id} term={term} />
        ))}
      </div>
      {results.length === 0 && (
        <div className="empty glossary-empty">
          <p>No terms match these filters.</p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setQuery("");
              setUnit(0);
            }}
          >
            Clear glossary filters
          </Button>
        </div>
      )}
      <Overlay
        open={open}
        onOpenChange={setOpen}
        title="Add a glossary term"
        description="Add a chemistry term, definition, and everyday example."
      >
        <form
          className="form-stack"
          onSubmit={async (event) => {
            event.preventDefault();
            const fields = Object.fromEntries(
              new FormData(event.currentTarget),
            );
            const result = termSchema.safeParse(fields);
            if (!result.success) {
              setError(
                "Add a term, a definition of at least 8 characters, and an example.",
              );
              return;
            }
            if (
              all.some(
                (term) =>
                  normalize(term.title) === normalize(result.data.title),
              )
            ) {
              setError("There is already an entry for this term.");
              return;
            }
            const state = useCourse.getState();
            const saved = await state.addTerm({
              ...result.data,
              id: crypto.randomUUID(),
              contributor: state.profile.name,
            });
            if (!saved) {
              setError(
                "The term was not saved. Check your connection and try again.",
              );
              return;
            }
            setQuery("");
            setUnit(result.data.unit);
            setOpen(false);
          }}
        >
          <Label>
            Term
            <Input name="title" required maxLength={60} />
          </Label>
          <Label>
            Definition
            <Textarea name="definition" required maxLength={400} rows={3} />
          </Label>
          <Label>
            Everyday example
            <Textarea name="example" required maxLength={400} rows={3} />
          </Label>
          <SelectField
            label="Unit"
            name="unit"
            required
            defaultValue={String(unit || 1)}
            options={unitOptions}
          />
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="primary">
            Save term
          </Button>
        </form>
      </Overlay>
    </>
  );
}
export function ForumThread({ threadId }: { threadId: string }) {
  const thread = threads.find((t) => t.id === threadId);
  const replies = useCourse((state) => state.replies);
  const profile = useCourse((state) => state.profile.id);
  const remove = useCourse((state) => state.removeContribution);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const draftId = useRef<string | null>(null);
  if (!thread) return <p>No discussion is scheduled for this lesson.</p>;
  return (
    <section className="thread">
      <p className="week-label">Lesson {thread.lesson}</p>
      <h2>{thread.title}</h2>
      <p>{thread.question}</p>
      <div className="post-list">
        {thread.posts.map(([author, text]) => (
          <article key={author}>
            <Avatar>
              <AvatarFallback>{author[0]}</AvatarFallback>
            </Avatar>
            <div>
              <strong>{author}</strong>
              <p>{text}</p>
            </div>
          </article>
        ))}
        {replies
          .filter((reply) => reply.thread === threadId)
          .map((reply) => (
            <article key={reply.id}>
              <span className="avatar">{reply.author.charAt(0)}</span>
              <div>
                <strong>{reply.author}</strong>
                <p>{reply.text}</p>
                {reply.ownerId === profile && (
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => remove("reply", reply.id)}
                  >
                    Remove my reply
                  </Button>
                )}
              </div>
            </article>
          ))}
      </div>
      <form
        className="form-stack forum-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const clean = text.trim();
          if (clean.length < 5) {
            setStatus("Write at least 5 characters.");
            return;
          }
          const state = useCourse.getState();
          const id = draftId.current ?? crypto.randomUUID();
          draftId.current = id;
          const saved = await state.reply({
            id,
            thread: threadId,
            author: state.profile.name,
            text: clean,
            date: Date.now(),
          });
          if (saved) {
            draftId.current = null;
            setText("");
            setStatus("Reply posted.");
          } else
            setStatus(
              "Reply is open in this tab. It did not save. Check your connection and post again.",
            );
        }}
      >
        <h3>Reply to the discussion</h3>
        <ol>
          {peerChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <Label>
          Your reply
          <Textarea
            value={text}
            rows={4}
            onChange={(e) => {
              setText(e.target.value);
              setStatus("");
            }}
            maxLength={1800}
            required
          />
        </Label>
        <div className="actions">
          <Button variant="primary" type="submit">
            <AppIcon glyph={IconMessageCirclePlus} /> Post reply
          </Button>
          <small role="status">{status}</small>
        </div>
      </form>
    </section>
  );
}
export function ForumsPage() {
  const [thread, setThread] = useState(threads[0].id);
  return (
    <main id="main-content" tabIndex={-1} className="wrap app-page">
      <PageHeading title="Discussion forums" />
      <Tabs
        className="forum-layout"
        value={thread}
        onValueChange={setThread}
        orientation="vertical"
        activationMode="manual"
      >
        <nav className="thread-nav" aria-label="Discussion">
          <TabsList className="desktop-thread-list" aria-label="Lesson threads">
            {threads.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>
                <span>
                  <small>Lesson {item.lesson}</small>
                  {item.title}
                </span>
                <AppIcon glyph={IconChevronRight} size="small" inline />
              </TabsTrigger>
            ))}
          </TabsList>
        </nav>
        {threads.map((item) => (
          <TabsContent key={item.id} value={item.id}>
            <ForumThread threadId={item.id} />
          </TabsContent>
        ))}
      </Tabs>
    </main>
  );
}
export function JournalEditor({
  week,
  prompt,
  showPrompts = true,
}: {
  week: number;
  prompt?: string;
  showPrompts?: boolean;
}) {
  const { journal } = useLearner();
  const profile = useCourse((state) => state.profile.id);
  const save = useCourse((state) => state.journal);
  const flush = useCourse((state) => state.flush);
  const status = useCourse((state) => state.status[journalKey(profile, week)]);
  const entry = journal[week];
  return (
    <section className="journal-editor">
      <div className="section-head">
        <h3>
          <AppIcon glyph={IconNotebook} /> Week {week} reflection
        </h3>
      </div>
      {prompt && <p>{prompt}</p>}
      {showPrompts && (
        <ul>
          {journalPrompts.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      <Label>
        Your reflection
        <Textarea
          rows={5}
          maxLength={4000}
          placeholder="Write what surprised you, what changed, or what is still unclear…"
          value={entry?.text ?? ""}
          onBlur={flush}
          onChange={(event) => save(week, event.target.value)}
        />
      </Label>
      <div className="actions journal-actions">
        <p className="small-note" role="status">
          {status === "Not saved"
            ? "Not saved · keep this tab open"
            : (status ??
              (entry
                ? profile === "demo-student" &&
                  entry.updatedAt <= Date.UTC(2026, 11, 1)
                  ? "Sample note"
                  : "Saved"
                : "No note yet"))}
        </p>
        {status === "Not saved" && (
          <Button variant="secondary" type="button" onClick={flush}>
            Retry save
          </Button>
        )}
        {entry?.text && (
          <Button
            variant="secondary"
            type="button"
            onClick={() =>
              downloadLocal(`atoms-matter-week-${week}.txt`, entry.text)
            }
          >
            Export note
          </Button>
        )}
      </div>
    </section>
  );
}
const progressAnchors = ["rubric"];
export function ProgressPage({
  authored,
}: {
  authored: Record<string, string>;
}) {
  useFragmentTarget(progressAnchors);
  const learner = useLearner();
  const total = mastery(learner);
  const evidence = Object.values(learner.assessments).filter(
    (attempt) => attempt.status === "submitted",
  );
  const references = Object.keys(
    learner.lessons["lesson-1-1"]?.answers ?? {},
  ).filter((key) => key.startsWith("motion-check-")).length;
  return (
    <main id="main-content" tabIndex={-1} className="wrap app-page">
      <PageHeading title="Mastery and progress" />
      <section className="mastery-overview">
        <div className="section-head">
          <h2>Submitted mastery</h2>
          <strong
            className="status-pill"
            data-state={total === null ? "empty" : "scored"}
          >
            {total === null ? "Unassessed" : `${total}%`}
          </strong>
        </div>
        {total !== null && (
          <Progress max={100} value={total} aria-label="Submitted mastery" />
        )}
        <p>{evidence.length} of 5 checkpoints submitted · 20% each</p>
      </section>
      <div className="progress-grid">
        <section className="surface">
          <h2>Checkpoints</h2>
          {["unit-1", "unit-2", "unit-3", "unit-4", "kcl-capstone"].map(
            (id, index) => {
              const attempt = learner.assessments[id];
              const url = authored[id];
              const label =
                index < 4 ? `Unit ${index + 1} mastery` : "KCl Capstone";
              const state =
                attempt?.status === "submitted"
                  ? "scored"
                  : attempt
                    ? "provisional"
                    : "empty";
              return (
                <div className="score-row" key={id}>
                  <span>
                    {url ? (
                      <Link className="checkpoint-link" href={url}>
                        {label}{" "}
                        <AppIcon glyph={IconChevronRight} size="small" inline />
                      </Link>
                    ) : (
                      label
                    )}
                    {attempt?.selfAssessment && (
                      <small>SOLO: {attempt.selfAssessment}</small>
                    )}
                  </span>
                  <strong className="status-pill" data-state={state}>
                    {attempt?.status === "submitted"
                      ? `Submitted · ${attempt.score}%`
                      : attempt
                        ? "Provisional"
                        : url
                          ? "Unassessed"
                          : "Unavailable"}
                  </strong>
                </div>
              );
            },
          )}
        </section>
        <section className="surface">
          <h2>Course learning outcomes</h2>
          {course.outcomes.map(([id, statement]) => {
            const results = evidence.flatMap((attempt) =>
              attempt.evidence[id] === undefined ? [] : [attempt.evidence[id]],
            );
            return (
              <div className="score-row" key={id}>
                <span>
                  <strong>{id}</strong> · {statement}
                  <small>
                    {results.length
                      ? `Submitted evidence: ${results.map((result) => `${result}%`).join(", ")}`
                      : id === "CLO1" && references
                        ? `Formative practice · ${references} of 4 items attempted`
                        : "Unassessed"}
                  </small>
                </span>
              </div>
            );
          })}
        </section>
      </div>
      <section
        className="surface rubric"
        id="rubric"
        tabIndex={-1}
        aria-labelledby="rubric-heading"
      >
        <h2 id="rubric-heading">
          <AppIcon glyph={IconBook2} size="feature" /> SOLO rubric
        </h2>
        <div className="rubric-grid">
          {soloLevels.map((level, i) => (
            <article key={level}>
              <h3>{level}</h3>
              <p>{rubricDescriptions[i]}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

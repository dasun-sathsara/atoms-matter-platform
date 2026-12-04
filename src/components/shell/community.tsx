"use client";

import { course, units } from "@content/course.meta";
import { glossary } from "@content/glossary";
import {
  journalPrompts,
  peerChecklist,
  threads,
} from "@content/seed-community";
import {
  BookOpen,
  LockKeyhole,
  MessageSquarePlus,
  Plus,
  Search,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { TermCard } from "@/components/lesson/glossary";
import { Overlay } from "@/components/ui/dialog";
import { rubricDescriptions, soloLevels } from "@/lib/schemas/lesson";
import { mastery, useCourse, useLearner } from "@/lib/storage/store";

export function PageHeading({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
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
  const results = all.filter(
    (term) =>
      (!unit || term.unit === unit) &&
      `${term.title} ${term.definition} ${term.example}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="community-tools">
        <label className="search-field">
          <Search size={19} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search glossary"
            placeholder="Search chemistry terms"
          />
        </label>
        <label
          className="sr-only"
          htmlFor={compact ? "drawer-unit" : "glossary-unit"}
        >
          Filter by unit
        </label>
        <select
          id={compact ? "drawer-unit" : "glossary-unit"}
          value={unit}
          onChange={(e) => setUnit(Number(e.target.value))}
        >
          <option value="0">All units</option>
          {units.map((item) => (
            <option key={item.slug} value={item.week}>
              Unit {item.week}
            </option>
          ))}
        </select>
        {!compact && (
          <button
            className="button primary"
            type="button"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            <Plus size={19} /> Add Glossary Term
          </button>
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
        <p className="empty">Try a different word or choose All units.</p>
      )}
      <Overlay
        open={open}
        onOpenChange={setOpen}
        title="Add a glossary term"
        description="Write a plain-English definition and give an everyday example. Contributions are saved in this browser."
      >
        <form
          className="form-stack"
          onSubmit={(event) => {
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
                  term.title.toLowerCase() === result.data.title.toLowerCase(),
              )
            ) {
              setError("There is already an entry for this term.");
              return;
            }
            const state = useCourse.getState();
            state.addTerm({
              ...result.data,
              id: crypto.randomUUID(),
              contributor: state.profile.name,
            });
            setQuery("");
            setUnit(result.data.unit);
            setOpen(false);
          }}
        >
          <label>
            Term
            <input name="title" required maxLength={60} />
          </label>
          <label>
            Definition
            <textarea name="definition" required maxLength={400} rows={3} />
          </label>
          <label>
            Everyday example
            <textarea name="example" required maxLength={400} rows={3} />
          </label>
          <label>
            Unit
            <select name="unit" defaultValue={unit || 1}>
              {units.map((item) => (
                <option key={item.slug} value={item.week}>
                  Unit {item.week}
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="button primary">
            Save term
          </button>
        </form>
      </Overlay>
    </>
  );
}
export function ForumThread({ threadId }: { threadId: string }) {
  const thread = threads.find((t) => t.id === threadId);
  const replies = useCourse((state) => state.replies);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  if (!thread) return <p>No discussion is scheduled for this lesson.</p>;
  return (
    <section className="thread">
      <p className="week-label">Lesson {thread.lesson}</p>
      <h2>{thread.title}</h2>
      <p>{thread.question}</p>
      <div className="post-list">
        {thread.posts.map(([author, text]) => (
          <article key={author}>
            <span className="avatar">{author[0]}</span>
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
              </div>
            </article>
          ))}
      </div>
      <form
        className="form-stack forum-form"
        onSubmit={(event) => {
          event.preventDefault();
          const clean = text.trim();
          if (clean.length < 5) {
            setStatus("Write at least 5 characters.");
            return;
          }
          const state = useCourse.getState();
          state.reply({
            id: crypto.randomUUID(),
            thread: threadId,
            author: state.profile.name,
            text: clean,
            date: Date.now(),
          });
          setText("");
          setStatus("Reply saved in this browser.");
        }}
      >
        <h3>Reply to the discussion</h3>
        <ol>
          {peerChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <label>
          Your reply
          <textarea
            value={text}
            rows={4}
            onChange={(e) => {
              setText(e.target.value);
              setStatus("");
            }}
            maxLength={1800}
            required
          />
        </label>
        <div className="actions">
          <button className="button primary" type="submit">
            <MessageSquarePlus size={18} /> Post reply
          </button>
          <small role="status">{status}</small>
        </div>
      </form>
    </section>
  );
}
export function ForumsPage() {
  const [thread, setThread] = useState(threads[0].id);
  return (
    <main id="main-content" className="wrap app-page">
      <PageHeading title="Discussion forums">
        Share a particle explanation and ask a classmate one clarifying
        question. This demo saves replies locally.
      </PageHeading>
      <div className="forum-layout">
        <nav aria-label="Lesson threads" className="thread-nav">
          <label className="mobile-thread-select">
            Filter by lesson
            <select value={thread} onChange={(e) => setThread(e.target.value)}>
              {threads.map((item) => (
                <option key={item.id} value={item.id}>
                  L{item.lesson} {item.title}
                </option>
              ))}
            </select>
          </label>
          <div className="desktop-thread-list">
            {threads.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={thread === item.id}
                onClick={() => setThread(item.id)}
              >
                <small>Lesson {item.lesson}</small>
                {item.title}
              </button>
            ))}
          </div>
        </nav>
        <ForumThread key={thread} threadId={thread} />
      </div>
    </main>
  );
}
export function JournalEditor({
  week,
  prompt,
}: {
  week: number;
  prompt?: string;
}) {
  const { journal } = useLearner();
  const save = useCourse((state) => state.journal);
  const entry = journal[week];
  return (
    <div className="journal-editor">
      <div className="section-head">
        <h3>Week {week} reflection</h3>
        <span className="private-label">
          <LockKeyhole size={16} /> Private on this device
        </span>
      </div>
      {prompt && <p>{prompt}</p>}
      <ul>
        {journalPrompts.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <label>
        Your reflection
        <textarea
          rows={5}
          maxLength={4000}
          value={entry?.text ?? ""}
          onChange={(e) => save(week, e.target.value)}
          placeholder="Write three short sentences."
        />
      </label>
      <p className="small-note">
        {entry
          ? `Saved ${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(entry.updatedAt)} UTC`
          : "Changes save as you type."}
      </p>
    </div>
  );
}
export function ProgressPage() {
  const learner = useLearner();
  const total = mastery(learner);
  return (
    <main id="main-content" className="wrap app-page">
      <PageHeading title="Mastery and progress">
        Checkpoints use five equally weighted assessments and the SOLO rubric.
      </PageHeading>
      <section className="mastery-overview">
        <div className="section-head">
          <h2>Overall mastery</h2>
          <strong>{total}%</strong>
        </div>
        <progress max={100} value={total} aria-label="Overall mastery" />
      </section>
      <div className="progress-grid">
        <section className="surface">
          <h2>Graded checkpoints</h2>
          {["unit-1", "unit-2", "unit-3", "unit-4", "kcl-capstone"].map(
            (id, i) => (
              <div className="score-row" key={id}>
                <span>
                  {i < 4 ? `Unit ${i + 1} Mastery Check` : "KCl Capstone"}
                  <small>20% of final mastery</small>
                </span>
                <strong>
                  {learner.scores[id] === undefined
                    ? "Pending"
                    : `${learner.scores[id]}%`}
                </strong>
              </div>
            ),
          )}
        </section>
        <section className="surface">
          <h2>Course learning outcomes</h2>
          {course.outcomes.map(([id, statement, unit]) => (
            <div className="score-row" key={id}>
              <span>
                <strong>{id}</strong> · {statement}
                <small>
                  {learner.scores[`unit-${unit}`] === undefined
                    ? "Awaiting checkpoint"
                    : learner.scores[`unit-${unit}`] >= 70
                      ? "Checkpoint threshold met"
                      : "Practise and retry checkpoint"}
                </small>
              </span>
            </div>
          ))}
        </section>
      </div>
      <section className="surface rubric">
        <h2>
          <BookOpen size={23} /> SOLO grading rubric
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

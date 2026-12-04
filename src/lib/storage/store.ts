"use client";

import { z } from "zod";
import { create } from "zustand";
import type { Lesson } from "@/lib/schemas/lesson";
import {
  downloadLocal,
  prefix,
  readStored,
  storageKeys,
  writeStored,
} from "./adapter";

const id = z
  .string()
  .regex(/^[a-z\d-]+$/i)
  .refine((value) => !Object.hasOwn(Object.prototype, value));
const strings = z.record(z.string(), z.string());
const integer = z.number().int().nonnegative();
const profileSchema = z.object({
  id,
  name: z.string().min(1).max(80),
  grade: z.string(),
  helper: z.enum(["English only", "English + Sinhala", "English + Tamil"]),
});
const lessonSchema = z.object({
  stage: integer.max(3),
  complete: z.boolean().optional(),
  visited: z.array(integer.max(3)).optional(),
  answers: z.record(z.string(), integer),
  prediction: z.string().optional(),
  updatedAt: integer,
});
const journalSchema = z.object({ text: z.string(), updatedAt: integer });
const assessmentSchema = z.object({
  writtenResponse: z.string().optional(),
  selfAssessment: z.enum(["Developing", "Proficient", "Strong"]).optional(),
  score: integer.max(100),
  status: z.enum(["provisional", "submitted"]),
  evidence: z.record(z.string(), integer.max(100)).default({}),
});
const termSchema = z.object({
  id,
  title: z.string(),
  definition: z.string(),
  example: z.string(),
  unit: integer,
  contributor: z.string(),
  ownerId: id.optional(),
  si: z.string().optional(),
  ta: z.string().optional(),
  audio: z.string().optional(),
});
const replySchema = z.object({
  id,
  thread: z.string(),
  author: z.string(),
  text: z.string(),
  date: integer,
  ownerId: id.optional(),
});
export type Profile = z.infer<typeof profileSchema>;
export type LessonProgress = z.infer<typeof lessonSchema>;
export type Term = z.infer<typeof termSchema>;
export type Reply = z.infer<typeof replySchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type Learner = {
  lessons: Record<string, LessonProgress>;
  journal: Record<number, z.infer<typeof journalSchema>>;
  assessments: Record<string, Assessment>;
  written: Record<string, string>;
};

export const guest: Profile = {
  id: "guest",
  name: "Guest",
  grade: "Local practice",
  helper: "English only",
};
export const student: Profile = {
  id: "demo-student",
  name: "Sample learner",
  grade: "Grade 9",
  helper: "English only",
};
export const examiner: Profile = {
  id: "examiner",
  name: "Examiner",
  grade: "Demo",
  helper: "English only",
};
const builtins = [guest, student, examiner];
export const emptyLearner: Learner = {
  lessons: {},
  journal: {},
  assessments: {},
  written: {},
};
const initialLesson: LessonProgress = { stage: 0, answers: {}, updatedAt: 0 };
const sampleLearner: Learner = {
  ...emptyLearner,
  lessons: {
    "lesson-1-1": { stage: 1, visited: [0, 1], answers: {}, updatedAt: 1 },
  },
  journal: {
    1: {
      text: "The air took up less space when I pressed the plunger.",
      updatedAt: Date.UTC(2026, 10, 24),
    },
    2: {
      text: "Changing the number of neutrons leaves the element the same.",
      updatedAt: Date.UTC(2026, 11, 1),
    },
  },
};
export type SaveStatus = "Saving" | "Saved" | "Not saved";
type State = {
  ready: boolean;
  warning: string;
  profile: Profile;
  profiles: Profile[];
  learners: Record<string, Learner>;
  lite: boolean;
  terms: Term[];
  replies: Reply[];
  status: Record<string, SaveStatus>;
  setLite: (lite: boolean) => void;
  setHelper: (helper: Profile["helper"]) => void;
  signIn: (profile: Profile) => void;
  register: (profile: Profile) => void;
  reset: () => boolean;
  exportData: () => void;
  removeContribution: (kind: "term" | "reply", target: string) => void;
  lesson: (id: string, patch: Partial<LessonProgress>) => void;
  answer: (id: string, question: string, answer: number) => void;
  journal: (week: number, text: string) => void;
  flush: () => void;
  assess: (id: string, value: Assessment) => void;
  beginRetake: (lessonId: string, checkpointId: string) => void;
  writing: (id: string, value: string) => void;
  addTerm: (term: Term) => void;
  reply: (reply: Reply) => void;
};
const sessionKey = `${prefix}session`;
export const journalKey = (profile: string, week: number) =>
  `${prefix}learner:${profile}:journal:${week}`;
const pending = new Map<string, unknown>();
const dirty = new Set<string>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let active = guest.id;
let migrated = false;
const legacySchema = z.object({
  state: z.object({
    lite: z.boolean().optional(),
    accounts: z.array(z.object({ profile: profileSchema })).optional(),
    learners: z
      .record(
        id,
        z.object({
          lessons: z.record(id, lessonSchema).optional(),
          journal: z.record(z.string(), journalSchema).optional(),
          scores: z.record(id, integer.max(100)).optional(),
          written: strings.optional(),
        }),
      )
      .optional(),
    terms: z.array(termSchema).optional(),
    replies: z.array(replySchema).optional(),
  }),
});

function migrate() {
  if (migrated) return;
  const legacyKey = "atoms-and-matter-v1";
  const raw = localStorage.getItem(legacyKey);
  if (!raw) {
    migrated = true;
    return;
  }
  const { state } = legacySchema.parse(JSON.parse(raw));
  const entries: [string, unknown][] = [];
  if (state.lite !== undefined) entries.push([`${prefix}lite`, state.lite]);
  for (const account of state.accounts ?? [])
    entries.push([`${prefix}profile:${account.profile.id}`, account.profile]);
  for (const [owner, records] of Object.entries(state.learners ?? {})) {
    for (const [name, lesson] of Object.entries(records.lessons ?? {}))
      entries.push([
        `${prefix}learner:${owner}:lesson:${name}`,
        {
          ...lesson,
          visited: lesson.visited ?? (lesson.stage ? [0, lesson.stage] : [0]),
          complete:
            lesson.stage === 3 &&
            (name !== "lesson-1-1" ||
              Object.keys(lesson.answers).some((key) =>
                key.startsWith("motion-check-"),
              )) &&
            !!lesson.complete,
        },
      ]);
    for (const [week, journal] of Object.entries(records.journal ?? {}))
      entries.push([journalKey(owner, Number(week)), journal]);
    for (const [name, score] of Object.entries(records.scores ?? {}))
      entries.push([
        `${prefix}learner:${owner}:assessment:${name}`,
        { score, status: "provisional", evidence: {} },
      ]);
    for (const [name, value] of Object.entries(records.written ?? {}))
      entries.push([`${prefix}learner:${owner}:written:${name}`, value]);
  }
  for (const term of state.terms ?? [])
    entries.push([`${prefix}term:${term.id}`, term]);
  for (const reply of state.replies ?? [])
    entries.push([`${prefix}reply:${reply.id}`, reply]);
  for (const [key, value] of entries)
    if (localStorage.getItem(key) === null) writeStored(key, value);
  localStorage.removeItem(legacyKey);
  migrated = true;
}
function refresh() {
  const before = useCourse.getState();
  const profiles = new Map(builtins.map((profile) => [profile.id, profile]));
  const learners: Record<string, Learner> = {};
  const terms: Term[] = [];
  const replies: Reply[] = [];
  const resets = new Set<string>();
  let lite = before.lite;
  let warning = dirty.size
    ? "A browser write failed. Export this tab’s work before closing it."
    : "";
  const keys = new Set(pending.keys());
  try {
    for (const key of storageKeys()) keys.add(key);
    lite = false;
  } catch {
    warning =
      "Browser storage is unavailable. Keep this tab open or export your work.";
  }
  try {
    migrate();
    for (const key of storageKeys()) keys.add(key);
  } catch {
    warning ||=
      "Some older saved data could not be read. Its original copy is still in this browser.";
  }
  for (const key of keys) {
    const [group, owner, kind, name] = key.slice(prefix.length).split(":");
    if (
      !id.safeParse(owner ?? "unused").success ||
      (name && !id.safeParse(name).success)
    )
      continue;
    try {
      const value = pending.has(key) ? pending.get(key) : readStored(key);
      if (value === null) continue;
      if (group === "lite") lite = z.boolean().parse(value);
      if (group === "profile") {
        const profile = profileSchema.parse(value);
        if (profile.id === owner) profiles.set(owner, profile);
      }
      if (group === "term") terms.push(termSchema.parse(value));
      if (group === "reply") replies.push(replySchema.parse(value));
      if (group !== "learner") continue;
      learners[owner] ??= {
        lessons: {},
        journal: {},
        assessments: {},
        written: {},
      };
      const learner = learners[owner];
      if (kind === "reset") resets.add(owner);
      if (kind === "lesson") learner.lessons[name] = lessonSchema.parse(value);
      if (kind === "journal" && /^[1-4]$/.test(name))
        learner.journal[Number(name)] = journalSchema.parse(value);
      if (kind === "assessment")
        learner.assessments[name] = assessmentSchema.parse(value);
      if (kind === "written") learner.written[name] = z.string().parse(value);
    } catch {
      warning ||=
        "A saved record could not be read. Other records are still available.";
    }
  }
  if (!resets.has(student.id)) {
    const learner = learners[student.id] ?? emptyLearner;
    learners[student.id] = {
      ...learner,
      lessons: { ...sampleLearner.lessons, ...learner.lessons },
      journal: { ...sampleLearner.journal, ...learner.journal },
    };
  }
  useCourse.setState({
    ready: true,
    warning,
    profile: profiles.get(active) ?? guest,
    profiles: [...profiles.values()].filter(
      (p) => !builtins.some((b) => b.id === p.id),
    ),
    learners,
    terms,
    replies,
    lite,
  });
}
function setStatus(key: string, status: SaveStatus) {
  useCourse.setState((state) => ({
    status: { ...state.status, [key]: status },
  }));
}
function persist(key: string) {
  clearTimeout(timers.get(key));
  timers.delete(key);
  if (!pending.has(key)) return;
  try {
    writeStored(key, pending.get(key));
    pending.delete(key);
    const recovered = dirty.delete(key);
    setStatus(key, "Saved");
    if (recovered) refresh();
  } catch {
    dirty.add(key);
    setStatus(key, "Not saved");
    useCourse.setState({
      warning:
        "A browser write failed. Your draft is still open. Export it before closing the tab.",
    });
  }
}
function update(key: string, value: unknown, delay = 0) {
  pending.set(key, value);
  if (!delay) {
    persist(key);
    refresh();
    if (dirty.has(key))
      useCourse.setState({
        warning:
          "A browser write failed. Export this tab’s work before closing it.",
      });
    return;
  }
  clearTimeout(timers.get(key));
  setStatus(key, "Saving");
  timers.set(
    key,
    setTimeout(() => persist(key), delay),
  );
}
function flush() {
  for (const key of pending.keys()) persist(key);
}
export function observeStorage() {
  try {
    active = sessionStorage.getItem(sessionKey) ?? guest.id;
  } catch {
    active = guest.id;
  }
  const sync = (event: StorageEvent) => {
    if (event.key?.startsWith(prefix) || event.key === null) {
      if (event.key?.endsWith(":reset")) {
        const scope = event.key.slice(0, -5);
        for (const key of pending.keys())
          if (key.startsWith(scope)) {
            clearTimeout(timers.get(key));
            timers.delete(key);
            pending.delete(key);
            dirty.delete(key);
          }
      }
      refresh();
    }
  };
  const flushWhenHidden = () => {
    if (document.visibilityState === "hidden") flush();
  };
  refresh();
  window.addEventListener("storage", sync);
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", flushWhenHidden);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("pagehide", flush);
    document.removeEventListener("visibilitychange", flushWhenHidden);
  };
}
export const useCourse = create<State>((set, get) => {
  const own = (kind: string, record: string) =>
    `${prefix}learner:${get().profile.id}:${kind}:${record}`;
  const editLesson = (
    name: string,
    edit: (progress: LessonProgress) => LessonProgress,
  ) => {
    const key = own("lesson", name);
    const memory =
      get().learners[get().profile.id]?.lessons[name] ?? initialLesson;
    let value = memory;
    try {
      const latest = lessonSchema.safeParse(
        pending.has(key) ? pending.get(key) : readStored(key),
      );
      if (latest.success) value = latest.data;
    } catch {
      /* Keep the in-memory progress when storage is unavailable. */
    }
    update(key, { ...edit(value), updatedAt: Date.now() });
  };
  const signIn = (profile: Profile) => {
    flush();
    active = profile.id;
    try {
      sessionStorage.setItem(sessionKey, profile.id);
    } catch {
      /* Session stays in this tab. */
    }
    set({ profile });
  };
  return {
    ready: false,
    warning: "",
    profile: guest,
    profiles: [],
    learners: { [student.id]: sampleLearner },
    lite: false,
    terms: [],
    replies: [],
    status: {},
    signIn,
    flush,
    setHelper: (helper) => {
      const profile = get().profile;
      update(`${prefix}profile:${profile.id}`, { ...profile, helper });
    },
    setLite: (lite) => update(`${prefix}lite`, lite),
    register: (profile) => {
      update(`${prefix}profile:${profile.id}`, profile);
      signIn(profile);
    },
    reset: () => {
      const profile = get().profile.id;
      const scope = `${prefix}learner:${profile}:`;
      try {
        for (const key of new Set([...storageKeys(), ...pending.keys()])) {
          if (
            key.startsWith(scope) ||
            ((key.startsWith(`${prefix}term:`) ||
              key.startsWith(`${prefix}reply:`)) &&
              (get().terms.find((term) => key.endsWith(term.id))?.ownerId ===
                profile ||
                get().replies.find((reply) => key.endsWith(reply.id))
                  ?.ownerId === profile))
          ) {
            localStorage.removeItem(key);
            clearTimeout(timers.get(key));
            timers.delete(key);
            pending.delete(key);
            dirty.delete(key);
          }
        }
        writeStored(`${scope}reset`, Date.now());
        refresh();
        return true;
      } catch {
        set({
          warning:
            "Browser storage refused the deletion. Export your work before clearing site data.",
        });
        return false;
      }
    },
    exportData: () => {
      const state = get();
      const owner = state.profile.id;
      downloadLocal(
        "atoms-matter-profile.json",
        JSON.stringify(
          {
            profile: state.profile,
            progress: state.learners[owner] ?? emptyLearner,
            glossary: state.terms.filter((term) => term.ownerId === owner),
            replies: state.replies.filter((reply) => reply.ownerId === owner),
          },
          null,
          2,
        ),
        "application/json",
      );
    },
    removeContribution: (kind, target) => {
      const owner = (kind === "term" ? get().terms : get().replies).find(
        (item) => item.id === target,
      )?.ownerId;
      if (owner !== get().profile.id) return;
      update(`${prefix}${kind}:${target}`, null);
    },
    lesson: (name, patch) =>
      editLesson(name, (value) => ({
        ...value,
        ...patch,
        visited:
          patch.stage === undefined
            ? value.visited
            : [
                ...new Set([
                  0,
                  ...(value.visited ?? [value.stage]),
                  patch.stage,
                ]),
              ],
      })),
    answer: (name, question, answer) =>
      editLesson(name, (value) => ({
        ...value,
        answers: { ...value.answers, [question]: answer },
      })),
    journal: (week, text) => {
      const profile = get().profile.id;
      const value = { text, updatedAt: Date.now() };
      const learner = get().learners[profile] ?? emptyLearner;
      set((state) => ({
        learners: {
          ...state.learners,
          [profile]: {
            ...learner,
            journal: { ...learner.journal, [week]: value },
          },
        },
      }));
      update(journalKey(profile, week), value, 350);
    },
    assess: (name, value) => update(own("assessment", name), value),
    beginRetake: (lessonId, checkpointId) => {
      editLesson(lessonId, (value) => ({
        ...value,
        answers: Object.fromEntries(
          Object.entries(value.answers).filter(
            ([id]) => !id.startsWith(`${checkpointId}-`),
          ),
        ),
      }));
      update(own("written", checkpointId), "");
      update(own("written", `${checkpointId}-solo`), "");
    },
    writing: (name, value) => update(own("written", name), value),
    addTerm: (term) =>
      update(`${prefix}term:${term.id}`, {
        ...term,
        ownerId: get().profile.id,
      }),
    reply: (reply) =>
      update(`${prefix}reply:${reply.id}`, {
        ...reply,
        ownerId: get().profile.id,
      }),
  };
});
export function useLearner() {
  return useCourse((state) => state.learners[state.profile.id] ?? emptyLearner);
}
export function mastery(learner: Learner) {
  const submitted = Object.values(learner.assessments).filter(
    (item) => item.status === "submitted",
  );
  return submitted.length
    ? Math.round(submitted.reduce((sum, item) => sum + item.score / 5, 0))
    : null;
}
export function canFinish(
  lesson: Pick<Lesson, "checkpointIds" | "formativeIds">,
  progress: LessonProgress | undefined,
  assessments: Learner["assessments"],
) {
  if (!progress?.visited?.includes(3)) return false;
  if (lesson.checkpointIds.length)
    return lesson.checkpointIds.every(
      (id) => assessments[id]?.status === "submitted",
    );
  return lesson.formativeIds.some((formative) =>
    Object.keys(progress.answers).some((key) =>
      key.startsWith(`${formative}-`),
    ),
  );
}

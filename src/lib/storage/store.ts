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

import {
  type Assessment,
  assessmentSchema,
  recordId as id,
  integer,
  journalEntrySchema as journalSchema,
  type Learner,
  type LessonProgress,
  lessonProgressSchema as lessonSchema,
  type Profile,
  profileSchema,
  type Reply,
  replySchema,
  type Term,
  termSchema,
} from "./records";

export type {
  Assessment,
  Learner,
  LessonProgress,
  Profile,
  Reply,
  Term,
} from "./records";
export { glossaryLanguages } from "./records";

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
  terms: Term[];
  replies: Reply[];
  status: Record<string, SaveStatus>;
  account: { id: string; username: string } | null;
  enterAccount: (profile: Profile, learner: Learner, username: string) => void;
  signOutAccount: () => Promise<void>;
  restoreAccount: () => Promise<boolean>;
  loadSharedCommunity: () => Promise<void>;
  importLocalWork: (sourceId: string) => Promise<boolean>;
  setHelper: (helper: Profile["helper"]) => void;
  signIn: (profile: Profile) => void;
  register: (profile: Profile) => void;
  reset: () => boolean | Promise<boolean>;
  exportData: () => void;
  removeContribution: (kind: "term" | "reply", target: string) => void;
  lesson: (id: string, patch: Partial<LessonProgress>) => void;
  answer: (id: string, question: string, answer: number) => void;
  journal: (week: number, text: string) => void;
  flush: () => void;
  assess: (id: string, value: Assessment) => void;
  beginRetake: (lessonId: string, checkpointId: string) => void;
  writing: (id: string, value: string) => void;
  addTerm: (term: Term) => boolean | Promise<boolean>;
  reply: (reply: Reply) => boolean | Promise<boolean>;
};
const retiredMotionPreference = `${prefix}lite`;
const sessionKey = `${prefix}session`;
export const journalKey = (profile: string, week: number) =>
  `${prefix}learner:${profile}:journal:${week}`;
const pending = new Map<string, unknown>();
const dirty = new Set<string>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let active = guest.id;
let migrated = false;
let accountUser: { id: string; username: string } | null = null;
let sharedTerms: Term[] = [];
let sharedReplies: Reply[] = [];
const apiPending = new Map<
  string,
  { kind: string; name: string; value: unknown }
>();
const apiTimers = new Map<string, ReturnType<typeof setTimeout>>();
const legacySchema = z.object({
  state: z.object({
    accounts: z.array(z.object({ profile: profileSchema })).optional(),
    learners: z
      .record(
        id,
        z.object({
          lessons: z.record(id, lessonSchema).optional(),
          journal: z.record(z.string(), journalSchema).optional(),
          scores: z.record(id, integer.max(100)).optional(),
          written: z.record(z.string(), z.string()).optional(),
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
  if (accountUser) {
    useCourse.setState({ terms: sharedTerms, replies: sharedReplies });
    return;
  }
  const profiles = new Map(builtins.map((profile) => [profile.id, profile]));
  const learners: Record<string, Learner> = {};
  const terms: Term[] = [];
  const replies: Reply[] = [];
  const resets = new Set<string>();
  let warning = dirty.size
    ? "A browser write failed. Export this tab’s work before closing it."
    : "";
  const keys = new Set(pending.keys());
  try {
    localStorage.removeItem(retiredMotionPreference);
    for (const key of storageKeys()) keys.add(key);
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
    terms: [
      ...sharedTerms,
      ...terms.filter((term) => !sharedTerms.some((s) => s.id === term.id)),
    ],
    replies: [
      ...sharedReplies,
      ...replies.filter(
        (reply) => !sharedReplies.some((s) => s.id === reply.id),
      ),
    ],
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
  if (accountUser) {
    if (key === `${prefix}profile:${accountUser.id}`) {
      useCourse.setState({ profile: value as Profile });
      setStatus(key, "Saving");
      void accountFetch("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ helper: (value as Profile).helper }),
      }).then((res) => {
        setStatus(key, res ? "Saved" : "Not saved");
        if (!res)
          useCourse.setState({
            warning:
              "The glossary language change was not saved to your account.",
          });
      });
      return;
    }
    const learnerPrefix = `${prefix}learner:${accountUser.id}:`;
    if (key.startsWith(learnerPrefix)) {
      const [, , kind, name] = key.slice(prefix.length).split(":");
      applyAccountRecord(accountUser.id, kind, name, value);
      queueAccountRecord(key, kind, name, value, delay);
      return;
    }
    if (
      (key.startsWith(`${prefix}term:`) || key.startsWith(`${prefix}reply:`)) &&
      value === null
    ) {
      void deleteCommunityRecord(key);
      return;
    }
  }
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
  for (const key of [...apiPending.keys()]) void syncAccountRecord(key);
}
async function accountFetch(path: string, init?: RequestInit) {
  try {
    const res = await fetch(path, {
      credentials: "same-origin",
      headers: { "x-am-request": "1", "content-type": "application/json" },
      ...init,
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}
function clearAccountQueue() {
  for (const timer of apiTimers.values()) clearTimeout(timer);
  apiTimers.clear();
  apiPending.clear();
}
function applyAccountRecord(
  owner: string,
  kind: string,
  name: string,
  value: unknown,
) {
  useCourse.setState((state) => {
    const learner = state.learners[owner] ?? emptyLearner;
    const next: Learner = { ...learner };
    if (kind === "lesson")
      next.lessons = { ...learner.lessons, [name]: value as LessonProgress };
    else if (kind === "journal")
      next.journal = {
        ...learner.journal,
        [Number(name)]: value as Learner["journal"][number],
      };
    else if (kind === "assessment")
      next.assessments = {
        ...learner.assessments,
        [name]: value as Assessment,
      };
    else if (kind === "written")
      next.written = { ...learner.written, [name]: value as string };
    else return state;
    return { learners: { ...state.learners, [owner]: next } };
  });
}
function queueAccountRecord(
  key: string,
  kind: string,
  name: string,
  value: unknown,
  delay: number,
) {
  apiPending.set(key, { kind, name, value });
  clearTimeout(apiTimers.get(key));
  apiTimers.delete(key);
  if (!delay) {
    void syncAccountRecord(key);
    return;
  }
  setStatus(key, "Saving");
  apiTimers.set(
    key,
    setTimeout(() => void syncAccountRecord(key), delay),
  );
}
async function syncAccountRecord(key: string): Promise<boolean> {
  clearTimeout(apiTimers.get(key));
  apiTimers.delete(key);
  const entry = apiPending.get(key);
  if (!entry) return true;
  setStatus(key, "Saving");
  const res = await accountFetch("/api/me/records", {
    method: "PUT",
    body: JSON.stringify(entry),
  });
  if (apiPending.get(key) !== entry) return Boolean(res);
  if (res) {
    apiPending.delete(key);
    setStatus(key, "Saved");
    return true;
  }
  setStatus(key, "Not saved");
  useCourse.setState({
    warning:
      "A change was not saved to your account. Keep this tab open and try again.",
  });
  return false;
}
async function loadSharedCommunity(): Promise<void> {
  try {
    const res = await fetch("/api/community", { credentials: "same-origin" });
    if (!res.ok) return;
    const data = (await res.json()) as { terms?: Term[]; replies?: Reply[] };
    sharedTerms = (data.terms ?? []).filter(
      (t) => termSchema.safeParse(t).success,
    );
    sharedReplies = (data.replies ?? []).filter(
      (r) => replySchema.safeParse(r).success,
    );
    refresh();
  } catch {
    /* Local work stays available when the server is unreachable. */
  }
}
async function postAccountTerm(term: Term): Promise<boolean> {
  const key = `${prefix}term:${term.id}`;
  setStatus(key, "Saving");
  useCourse.setState((state) => ({
    terms: [...state.terms.filter((t) => t.id !== term.id), term],
  }));
  const res = await accountFetch("/api/community/terms", {
    method: "POST",
    body: JSON.stringify({
      id: term.id,
      title: term.title,
      definition: term.definition,
      example: term.example,
      unit: term.unit,
    }),
  });
  if (!res) {
    useCourse.setState((state) => ({
      terms: state.terms.filter((t) => t.id !== term.id),
    }));
    setStatus(key, "Not saved");
    useCourse.setState({
      warning: "The glossary term was not saved to your account.",
    });
    return false;
  }
  const data = (await res.json()) as { term: Term };
  sharedTerms = [...sharedTerms.filter((t) => t.id !== term.id), data.term];
  useCourse.setState((state) => ({
    terms: [...state.terms.filter((t) => t.id !== term.id), data.term],
  }));
  setStatus(key, "Saved");
  return true;
}
async function postAccountReply(reply: Reply): Promise<boolean> {
  const key = `${prefix}reply:${reply.id}`;
  setStatus(key, "Saving");
  useCourse.setState((state) => ({
    replies: [...state.replies.filter((r) => r.id !== reply.id), reply],
  }));
  const res = await accountFetch("/api/community/replies", {
    method: "POST",
    body: JSON.stringify({
      id: reply.id,
      thread: reply.thread,
      text: reply.text,
    }),
  });
  if (!res) {
    useCourse.setState((state) => ({
      replies: state.replies.filter((r) => r.id !== reply.id),
    }));
    setStatus(key, "Not saved");
    useCourse.setState({ warning: "The reply was not saved to your account." });
    return false;
  }
  const data = (await res.json()) as { reply: Reply };
  sharedReplies = [
    ...sharedReplies.filter((r) => r.id !== reply.id),
    data.reply,
  ];
  useCourse.setState((state) => ({
    replies: [...state.replies.filter((r) => r.id !== reply.id), data.reply],
  }));
  setStatus(key, "Saved");
  return true;
}
async function deleteCommunityRecord(key: string): Promise<void> {
  const isTerm = key.startsWith(`${prefix}term:`);
  const id = key.slice((isTerm ? `${prefix}term:` : `${prefix}reply:`).length);
  setStatus(key, "Saving");
  if (isTerm) {
    sharedTerms = sharedTerms.filter((t) => t.id !== id);
    useCourse.setState((state) => ({
      terms: state.terms.filter((t) => t.id !== id),
    }));
  } else {
    sharedReplies = sharedReplies.filter((r) => r.id !== id);
    useCourse.setState((state) => ({
      replies: state.replies.filter((r) => r.id !== id),
    }));
  }
  const res = await accountFetch(
    `/api/community/${isTerm ? "terms" : "replies"}/${id}`,
    { method: "DELETE" },
  );
  if (!res) {
    setStatus(key, "Not saved");
    useCourse.setState({
      warning: "The deletion was not saved to your account.",
    });
    void loadSharedCommunity();
    return;
  }
  setStatus(key, "Saved");
}
async function restoreAccount(): Promise<boolean> {
  try {
    const res = await fetch("/api/me", { credentials: "same-origin" });
    if (!res.ok) return false;
    const data = (await res.json()) as {
      profile: Profile & { username: string };
      learner: Learner;
    };
    useCourse.getState().enterAccount(
      {
        id: data.profile.id,
        name: data.profile.name,
        grade: data.profile.grade,
        helper: data.profile.helper,
      },
      data.learner,
      data.profile.username,
    );
    return true;
  } catch {
    return false;
  }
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
  void loadSharedCommunity();
  void restoreAccount();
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
    clearAccountQueue();
    accountUser = null;
    active = profile.id;
    try {
      sessionStorage.setItem(sessionKey, profile.id);
    } catch {
      /* Session stays in this tab. */
    }
    set({ profile, account: null });
    refresh();
  };
  const enterAccount = (
    profile: Profile,
    learner: Learner,
    username: string,
  ) => {
    flush();
    clearAccountQueue();
    accountUser = { id: profile.id, username };
    active = profile.id;
    set((state) => ({
      account: accountUser,
      profile,
      learners: { ...state.learners, [profile.id]: learner },
      terms: sharedTerms,
      replies: sharedReplies,
    }));
    void loadSharedCommunity();
  };
  const signOutAccount = async () => {
    await accountFetch("/api/auth/logout", { method: "POST" });
    signIn(guest);
  };
  const readLocalLearner = (sourceId: string): Learner => {
    const learner: Learner = {
      lessons: {},
      journal: {},
      assessments: {},
      written: {},
    };
    try {
      for (const key of storageKeys()) {
        const [group, owner, kind, name] = key.slice(prefix.length).split(":");
        if (group !== "learner" || owner !== sourceId || !name) continue;
        const value = readStored(key);
        if (value === null) continue;
        if (kind === "lesson")
          learner.lessons[name] = lessonSchema.parse(value);
        else if (kind === "journal" && /^[1-4]$/.test(name))
          learner.journal[Number(name)] = journalSchema.parse(value);
        else if (kind === "assessment")
          learner.assessments[name] = assessmentSchema.parse(value);
        else if (kind === "written")
          learner.written[name] = z.string().parse(value);
      }
    } catch {
      /* Import the records that can be read. */
    }
    return learner;
  };
  const readLocalContributions = (sourceId: string) => {
    const terms: Term[] = [];
    const replies: Reply[] = [];
    try {
      for (const key of storageKeys()) {
        const head = key.slice(prefix.length);
        const value = readStored(key);
        if (value === null) continue;
        if (head.startsWith("term:")) {
          const term = termSchema.parse(value);
          if (term.ownerId === sourceId) terms.push(term);
        } else if (head.startsWith("reply:")) {
          const reply = replySchema.parse(value);
          if (reply.ownerId === sourceId) replies.push(reply);
        }
      }
    } catch {
      /* Import the contributions that can be read. */
    }
    return { terms, replies };
  };
  const importLocalWork = async (sourceId: string): Promise<boolean> => {
    if (!accountUser) return false;
    const { terms, replies } = readLocalContributions(sourceId);
    const res = await accountFetch("/api/me/import", {
      method: "POST",
      body: JSON.stringify({
        learner: readLocalLearner(sourceId),
        terms: terms.map(
          ({ id: termId, title, definition, example, unit }) => ({
            id: termId,
            title,
            definition,
            example,
            unit,
          }),
        ),
        replies: replies.map(({ id: replyId, thread, text }) => ({
          id: replyId,
          thread,
          text,
        })),
      }),
    });
    if (!res) {
      set({
        warning:
          "The import was not saved to your account. The local copy is unchanged.",
      });
      return false;
    }
    await restoreAccount();
    await loadSharedCommunity();
    return true;
  };
  return {
    ready: false,
    warning: "",
    profile: guest,
    profiles: [],
    learners: { [student.id]: sampleLearner },
    terms: [],
    replies: [],
    status: {},
    account: null,
    enterAccount,
    signOutAccount,
    restoreAccount: () => restoreAccount(),
    loadSharedCommunity: () => loadSharedCommunity(),
    importLocalWork,
    signIn,
    flush,
    setHelper: (helper) => {
      const profile = get().profile;
      update(`${prefix}profile:${profile.id}`, { ...profile, helper });
    },
    register: (profile) => {
      update(`${prefix}profile:${profile.id}`, profile);
      signIn(profile);
    },
    reset: () => {
      if (accountUser) {
        const owner = accountUser.id;
        return (async () => {
          clearAccountQueue();
          const res = await accountFetch("/api/me", { method: "DELETE" });
          if (!res) {
            set({
              warning:
                "Could not delete account work. Check your connection and try again.",
            });
            return false;
          }
          sharedTerms = sharedTerms.filter((term) => term.ownerId !== owner);
          sharedReplies = sharedReplies.filter(
            (reply) => reply.ownerId !== owner,
          );
          set((state) => ({
            learners: { ...state.learners, [owner]: emptyLearner },
            terms: sharedTerms,
            replies: sharedReplies,
            warning: "",
          }));
          return true;
        })();
      }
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
    addTerm: (term) => {
      const owned = { ...term, ownerId: get().profile.id };
      if (accountUser) return postAccountTerm(owned);
      update(`${prefix}term:${term.id}`, owned);
      return true;
    },
    reply: (reply) => {
      const owned = { ...reply, ownerId: get().profile.id };
      if (accountUser) return postAccountReply(owned);
      update(`${prefix}reply:${reply.id}`, owned);
      return true;
    },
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

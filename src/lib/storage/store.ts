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
  importSources: Profile[];
  conflicts: string[];
  enterAccount: (
    profile: Profile,
    learner: Learner,
    username: string,
    versions?: Record<string, string>,
  ) => void;
  signOutAccount: () => Promise<boolean>;
  restoreAccount: () => Promise<boolean>;
  loadSharedCommunity: () => Promise<void>;
  importLocalWork: (sourceId: string) => Promise<string>;
  forceConflicts: () => void;
  reloadConflicts: () => Promise<void>;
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
  {
    kind: string;
    name: string;
    value: unknown;
    ownerId: string;
    force: boolean;
  }
>();
const apiTimers = new Map<string, ReturnType<typeof setTimeout>>();
const apiSyncing = new Map<string, Promise<boolean>>();
const accountVersions = new Map<string, string>();
let accountDeleting = false;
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

// Local reads skip one corrupt entry at a time. A bad record must not stop
// the remaining lessons, journal entries or posts from being read or
// imported, and the skipped count travels back to the caller.
function readLocalLearner(sourceId: string): {
  learner: Learner;
  skipped: number;
} {
  const learner: Learner = {
    lessons: {},
    journal: {},
    assessments: {},
    written: {},
  };
  let skipped = 0;
  let keys: string[] = [];
  try {
    keys = storageKeys();
  } catch {
    return { learner, skipped };
  }
  for (const key of keys) {
    const [group, owner, kind, name] = key.slice(prefix.length).split(":");
    if (group !== "learner" || owner !== sourceId || !name) continue;
    try {
      const value = readStored(key);
      if (value === null) continue;
      if (kind === "lesson") {
        if (!id.safeParse(name).success) throw Error("name");
        learner.lessons[name] = lessonSchema.parse(value);
      } else if (kind === "journal") {
        if (!/^[1-4]$/.test(name)) throw Error("week");
        learner.journal[Number(name)] = journalSchema.parse(value);
      } else if (kind === "assessment") {
        if (!id.safeParse(name).success) throw Error("name");
        learner.assessments[name] = assessmentSchema.parse(value);
      } else if (kind === "written") {
        if (!id.safeParse(name).success) throw Error("name");
        learner.written[name] = z.string().max(20000).parse(value);
      }
    } catch {
      skipped++;
    }
  }
  return { learner, skipped };
}

function readLocalContributions(sourceId: string): {
  terms: Term[];
  replies: Reply[];
  skipped: number;
} {
  const terms: Term[] = [];
  const replies: Reply[] = [];
  let skipped = 0;
  let keys: string[] = [];
  try {
    keys = storageKeys();
  } catch {
    return { terms, replies, skipped };
  }
  for (const key of keys) {
    const head = key.slice(prefix.length);
    if (!head.startsWith("term:") && !head.startsWith("reply:")) continue;
    try {
      const value = readStored(key);
      if (value === null) continue;
      if (head.startsWith("term:")) {
        const term = termSchema.parse(value);
        if (term.ownerId === sourceId) terms.push(term);
      } else {
        const reply = replySchema.parse(value);
        if (reply.ownerId === sourceId) replies.push(reply);
      }
    } catch {
      skipped++;
    }
  }
  return { terms, replies, skipped };
}

function collectImportSources(): Profile[] {
  const sources: Profile[] = [];
  const seen = new Set<string>();
  try {
    const guestLearner = readLocalLearner(guest.id).learner;
    const guestWork =
      Object.keys(guestLearner.lessons).length > 0 ||
      Object.keys(guestLearner.journal).length > 0 ||
      Object.keys(guestLearner.assessments).length > 0 ||
      Object.keys(guestLearner.written).length > 0;
    const guestPosts = readLocalContributions(guest.id);
    if (guestWork || guestPosts.terms.length || guestPosts.replies.length) {
      sources.push(guest);
      seen.add(guest.id);
    }
    for (const key of storageKeys()) {
      const [group, owner] = key.slice(prefix.length).split(":");
      if (group !== "profile" || !owner || seen.has(owner)) continue;
      if (owner === guest.id || owner === student.id || owner === examiner.id)
        continue;
      try {
        const value = readStored(key);
        const profile = profileSchema.safeParse(value);
        if (profile.success && profile.data.id === owner) {
          sources.push(profile.data);
          seen.add(owner);
        }
      } catch {
        /* One unreadable local profile does not block the rest. */
      }
    }
  } catch {
    /* Import sources stay empty when storage is unavailable. */
  }
  return sources;
}

function setConflicts(keys: string[]) {
  useCourse.setState({ conflicts: [...new Set(keys)] });
}
function removeConflict(key: string) {
  setConflicts(useCourse.getState().conflicts.filter((item) => item !== key));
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
  const localProfiles = [...profiles.values()].filter(
    (p) => !builtins.some((b) => b.id === p.id),
  );
  const guestLearner = learners[guest.id];
  const guestHasWork =
    !!guestLearner &&
    (Object.keys(guestLearner.lessons).length > 0 ||
      Object.keys(guestLearner.journal).length > 0 ||
      Object.keys(guestLearner.assessments).length > 0 ||
      Object.keys(guestLearner.written).length > 0 ||
      terms.some((term) => term.ownerId === guest.id) ||
      replies.some((reply) => reply.ownerId === guest.id));
  useCourse.setState({
    ready: true,
    warning,
    profile: profiles.get(active) ?? guest,
    profiles: localProfiles,
    importSources: guestHasWork
      ? [profiles.get(guest.id) ?? guest, ...localProfiles]
      : localProfiles,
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
      const owner = accountUser.id;
      useCourse.setState({ profile: value as Profile });
      setStatus(key, "Saving");
      void accountFetch("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ helper: (value as Profile).helper }),
      }).then((res) => {
        if (accountUser?.id !== owner) return;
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
      keepalive: true,
      headers: { "x-am-request": "1", "content-type": "application/json" },
      ...init,
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}
async function accountRequestJson(path: string, init?: RequestInit) {
  try {
    const res = await fetch(path, {
      credentials: "same-origin",
      keepalive: true,
      headers: { "x-am-request": "1", "content-type": "application/json" },
      ...init,
    });
    const data = (await res.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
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
  const existing = apiPending.get(key);
  apiPending.set(key, {
    kind,
    name,
    value,
    ownerId: accountUser?.id ?? "",
    force: existing?.force ?? false,
  });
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
  const running = apiSyncing.get(key);
  if (running) return running;
  const run = (async (): Promise<boolean> => {
    let ok = true;
    for (;;) {
      clearTimeout(apiTimers.get(key));
      apiTimers.delete(key);
      const entry = apiPending.get(key);
      if (!entry) break;
      if (accountDeleting) {
        ok = false;
        break;
      }
      if (!accountUser || entry.ownerId !== accountUser.id) {
        apiPending.delete(key);
        removeConflict(key);
        setStatus(key, "Not saved");
        useCourse.setState({
          warning:
            "A queued save belonged to the previous account and was not sent. Sign in to that account and check your work.",
        });
        ok = false;
        break;
      }
      const dispatchOwner = accountUser.id;
      const versionKey = `${entry.kind}:${entry.name}`;
      setStatus(key, "Saving");
      const res = await accountRequestJson("/api/me/records", {
        method: "PUT",
        body: JSON.stringify({
          kind: entry.kind,
          name: entry.name,
          value: entry.value,
          userId: entry.ownerId,
          baseUpdatedAt: accountVersions.get(versionKey) ?? null,
          force: entry.force,
        }),
      });
      // The account changed while this save was in flight. The server has
      // already judged it by the account named in the body, so nothing here
      // may be applied to the account now on screen.
      if (accountUser?.id !== dispatchOwner) return res.ok;
      if (res.ok) {
        const updatedAt = res.data?.updatedAt;
        if (typeof updatedAt === "string")
          accountVersions.set(versionKey, updatedAt);
        removeConflict(key);
        if (
          !useCourse.getState().conflicts.length &&
          useCourse
            .getState()
            .warning.includes("Another tab or device saved a newer version")
        )
          useCourse.setState({ warning: "" });
        if (apiPending.get(key) === entry) apiPending.delete(key);
        if (!apiPending.has(key)) setStatus(key, "Saved");
        ok = true;
        continue;
      }
      if (res.status === 409) {
        setConflicts([...useCourse.getState().conflicts, key]);
        setStatus(key, "Not saved");
        useCourse.setState({
          warning:
            "Another tab or device saved a newer version of this record. Your draft is still open in this tab. Keep this tab’s version in this notice to overwrite it, or load the saved account work.",
        });
        ok = false;
        break;
      }
      setStatus(key, "Not saved");
      useCourse.setState({
        warning:
          "A change was not saved to your account. Keep this tab open and try again.",
      });
      ok = false;
      break;
    }
    return ok;
  })();
  apiSyncing.set(key, run);
  try {
    return await run;
  } finally {
    if (apiSyncing.get(key) === run) apiSyncing.delete(key);
  }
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
  const ownerId = accountUser?.id;
  if (!ownerId) return false;
  const key = `${prefix}term:${term.id}`;
  setStatus(key, "Saving");
  useCourse.setState((state) => ({
    terms: [...state.terms.filter((t) => t.id !== term.id), term],
  }));
  const res = await accountFetch("/api/community/terms", {
    method: "POST",
    body: JSON.stringify({
      id: term.id,
      userId: ownerId,
      title: term.title,
      definition: term.definition,
      example: term.example,
      unit: term.unit,
    }),
  });
  if (accountUser?.id !== ownerId) return Boolean(res);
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
  const ownerId = accountUser?.id;
  if (!ownerId) return false;
  const key = `${prefix}reply:${reply.id}`;
  setStatus(key, "Saving");
  useCourse.setState((state) => ({
    replies: [...state.replies.filter((r) => r.id !== reply.id), reply],
  }));
  const res = await accountFetch("/api/community/replies", {
    method: "POST",
    body: JSON.stringify({
      id: reply.id,
      userId: ownerId,
      thread: reply.thread,
      text: reply.text,
    }),
  });
  if (accountUser?.id !== ownerId) return Boolean(res);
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
  const ownerId = accountUser?.id;
  if (!ownerId) return;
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
  if (accountUser?.id !== ownerId) return;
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
  let res: Response;
  try {
    res = await fetch("/api/me/session", { credentials: "same-origin" });
  } catch {
    if (accountUser)
      useCourse.setState({
        warning:
          "Account work could not load. Your open drafts are still in this tab.",
      });
    return false;
  }
  if (res.status === 503) {
    useCourse.setState({
      warning:
        "Account work is unavailable right now. Local profiles still work in this browser.",
    });
    return false;
  }
  if (!res.ok) return false;
  const data = (await res.json().catch(() => null)) as {
    authenticated?: boolean;
    expired?: boolean;
    profile?: Profile & { username: string };
    learner?: Learner;
    versions?: Record<string, string>;
  } | null;
  if (!data?.authenticated || !data.profile || !data.learner) {
    if (data?.expired)
      useCourse.setState({
        warning:
          "Your sign-in has expired. Sign in again to load your account work. Work in this browser is unchanged.",
      });
    return false;
  }
  useCourse.getState().enterAccount(
    {
      id: data.profile.id,
      name: data.profile.name,
      grade: data.profile.grade,
      helper: data.profile.helper,
    },
    data.learner,
    data.profile.username,
    data.versions ?? {},
  );
  return true;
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
    accountVersions.clear();
    accountDeleting = false;
    accountUser = null;
    active = profile.id;
    try {
      sessionStorage.setItem(sessionKey, profile.id);
    } catch {
      /* Session stays in this tab. */
    }
    set({ profile, account: null, conflicts: [] });
    refresh();
  };
  const enterAccount = (
    profile: Profile,
    learner: Learner,
    username: string,
    versions?: Record<string, string>,
  ) => {
    flush();
    clearAccountQueue();
    accountVersions.clear();
    for (const [key, value] of Object.entries(versions ?? {}))
      accountVersions.set(key, value);
    accountDeleting = false;
    accountUser = { id: profile.id, username };
    active = profile.id;
    set((state) => ({
      account: accountUser,
      profile,
      learners: { ...state.learners, [profile.id]: learner },
      terms: sharedTerms,
      replies: sharedReplies,
      conflicts: [],
      warning: "",
      status: {},
      importSources: collectImportSources(),
    }));
    void loadSharedCommunity();
  };
  const signOutAccount = async (): Promise<boolean> => {
    const owner = accountUser?.id;
    const res = await accountFetch("/api/auth/logout", { method: "POST" });
    if (!res) {
      if (accountUser?.id === owner)
        set({
          warning:
            "Sign out did not finish. You are still signed in on this device. Check your connection and try again.",
        });
      return false;
    }
    signIn(guest);
    return true;
  };
  const importLocalWork = async (sourceId: string): Promise<string> => {
    if (!accountUser) return "";
    if (sourceId === student.id || sourceId === examiner.id) {
      set({
        warning:
          "Sample and examiner demo work is not imported. Choose Guest or a local profile with your own work.",
      });
      return "";
    }
    const owner = accountUser.id;
    const local = readLocalLearner(sourceId);
    const contributions = readLocalContributions(sourceId);
    const localCounts = {
      records:
        Object.keys(local.learner.lessons).length +
        Object.keys(local.learner.journal).length +
        Object.keys(local.learner.assessments).length +
        Object.keys(local.learner.written).length,
      terms: contributions.terms.length,
      replies: contributions.replies.length,
    };
    const res = await accountRequestJson("/api/me/import", {
      method: "POST",
      body: JSON.stringify({
        userId: owner,
        learner: local.learner,
        terms: contributions.terms.map(
          ({ id: termId, title, definition, example, unit }) => ({
            id: termId,
            title,
            definition,
            example,
            unit,
          }),
        ),
        replies: contributions.replies.map(({ id: replyId, thread, text }) => ({
          id: replyId,
          thread,
          text,
        })),
      }),
    });
    if (accountUser?.id !== owner) return "";
    if (!res.ok) {
      set({
        warning:
          "The import was not saved to your account. The local copy is unchanged.",
      });
      return "";
    }
    const data = res.data ?? {};
    const counts = (group: string) =>
      (data[group] as Record<string, number> | undefined) ?? {
        records: 0,
        terms: 0,
        replies: 0,
      };
    const imported = counts("imported");
    const skipped = counts("skipped");
    const unsupported = counts("unsupported");
    const unreadable = local.skipped + contributions.skipped;
    const zero = (value: number) => (value ? `, ${value} skipped` : "");
    await restoreAccount();
    await loadSharedCommunity();
    return [
      `Imported ${imported.records} of ${localCounts.records} records${zero(skipped.records + unsupported.records)}.`,
      `Imported ${imported.terms} of ${localCounts.terms} glossary terms${zero(skipped.terms + unsupported.terms)}.`,
      `Imported ${imported.replies} of ${localCounts.replies} replies${zero(skipped.replies + unsupported.replies)}.`,
      unreadable ? `${unreadable} unreadable local entries were left out.` : "",
      "Existing account records were kept where they conflicted. The local copy stays on this device.",
    ]
      .filter(Boolean)
      .join(" ");
  };
  const forceConflicts = () => {
    for (const key of get().conflicts) {
      const entry = apiPending.get(key);
      if (entry) entry.force = true;
      void syncAccountRecord(key);
    }
  };
  const reloadConflicts = async () => {
    const conflicted = new Set(get().conflicts);
    if (!conflicted.size || !accountUser) return;
    const keep = [...apiPending.entries()].filter(
      ([key]) => !conflicted.has(key),
    );
    for (const key of conflicted) {
      clearTimeout(apiTimers.get(key));
      apiTimers.delete(key);
      apiPending.delete(key);
    }
    setConflicts([]);
    const restored = await restoreAccount();
    if (!restored || !accountUser) return;
    for (const [key, entry] of keep) {
      if (entry.ownerId !== accountUser.id) continue;
      applyAccountRecord(entry.ownerId, entry.kind, entry.name, entry.value);
      apiPending.set(key, entry);
      void syncAccountRecord(key);
    }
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
    importSources: [],
    conflicts: [],
    enterAccount,
    signOutAccount,
    restoreAccount: () => restoreAccount(),
    loadSharedCommunity: () => loadSharedCommunity(),
    importLocalWork,
    forceConflicts,
    reloadConflicts,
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
          if (accountDeleting) return false;
          accountDeleting = true;
          for (const timer of apiTimers.values()) clearTimeout(timer);
          apiTimers.clear();
          await Promise.allSettled([...apiSyncing.values()]);
          const res = await accountFetch("/api/me", { method: "DELETE" });
          accountDeleting = false;
          if (!res) {
            set({
              warning:
                "Could not delete account work. Check your connection and try again. Your queued saves were kept.",
            });
            flush();
            return false;
          }
          clearAccountQueue();
          accountVersions.clear();
          sharedTerms = sharedTerms.filter((term) => term.ownerId !== owner);
          sharedReplies = sharedReplies.filter(
            (reply) => reply.ownerId !== owner,
          );
          set((state) => ({
            learners: { ...state.learners, [owner]: emptyLearner },
            terms: sharedTerms,
            replies: sharedReplies,
            conflicts: [],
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
      update(own("assessment", checkpointId), {
        status: "provisional",
        score: 0,
        evidence: {},
      });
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

"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { browserStorage } from "./adapter";

export type Profile = {
  id: string;
  name: string;
  grade: string;
  helper: string;
  email?: string;
  school?: string;
  medium?: string;
};
export type LessonProgress = {
  stage: number;
  complete?: boolean;
  answers: Record<string, number>;
  prediction?: string;
  updatedAt: number;
};
type TextEntry = { text: string; updatedAt: number };
export type Learner = {
  lessons: Record<string, LessonProgress>;
  journal: Record<number, TextEntry>;
  scores: Record<string, number>;
  written: Record<string, string>;
};
type Account = { profile: Profile; salt: string; verifier: string };
export type Term = {
  id: string;
  title: string;
  definition: string;
  example: string;
  unit: number;
  contributor: string;
  si?: string;
  ta?: string;
  audio?: string;
};
export type Reply = {
  id: string;
  thread: string;
  author: string;
  text: string;
  date: number;
};
export const guest: Profile = {
  id: "guest",
  name: "Guest learner",
  grade: "Local practice",
  helper: "English only",
};
export const student: Profile = {
  id: "demo-student",
  name: "Kasun Perera",
  grade: "Grade 9",
  helper: "English only",
};
export const examiner: Profile = {
  id: "examiner",
  name: "Examiner",
  grade: "Examiner preview",
  helper: "English only",
};
export const emptyLearner: Learner = {
  lessons: {},
  journal: {},
  scores: {},
  written: {},
};
const sampleLearner: Learner = {
  ...emptyLearner,
  lessons: { "lesson-1-1": { stage: 1, answers: {}, updatedAt: 1 } },
  journal: {
    1: {
      text: "The air still took up space inside the syringe. I want to compare the gaps before and after I press it.",
      updatedAt: Date.UTC(2026, 10, 24),
    },
    2: {
      text: "Changing the number of neutrons leaves the element the same.",
      updatedAt: Date.UTC(2026, 11, 1),
    },
  },
};
type State = {
  profile: Profile;
  accounts: Account[];
  learners: Record<string, Learner>;
  lite: boolean;
  terms: Term[];
  replies: Reply[];
  setLite: (lite: boolean) => void;
  signIn: (profile: Profile) => void;
  register: (account: Account) => boolean;
  reset: () => void;
  lesson: (id: string, patch: Partial<LessonProgress>) => void;
  answer: (id: string, question: string, answer: number) => void;
  journal: (week: number, text: string) => void;
  score: (id: string, value: number) => void;
  writing: (id: string, value: string) => void;
  addTerm: (term: Term) => void;
  reply: (reply: Reply) => void;
};
export const useCourse = create<State>()(
  persist(
    (set, get) => {
      const update = (edit: (learner: Learner) => Learner) =>
        set((state) => {
          const id = state.profile.id;
          return {
            learners: {
              ...state.learners,
              [id]: edit(state.learners[id] ?? emptyLearner),
            },
          };
        });
      const updateLesson = (
        id: string,
        edit: (lesson: LessonProgress) => LessonProgress,
      ) =>
        update((learner) => ({
          ...learner,
          lessons: {
            ...learner.lessons,
            [id]: {
              ...edit(
                learner.lessons[id] ?? { stage: 0, answers: {}, updatedAt: 0 },
              ),
              updatedAt: Date.now(),
            },
          },
        }));
      return {
        profile: guest,
        accounts: [],
        learners: { [student.id]: sampleLearner },
        lite: false,
        terms: [],
        replies: [],
        setLite: (lite) => set({ lite }),
        signIn: (profile) => set({ profile }),
        register: (account) => {
          if (
            get().accounts.some(
              (a) => a.profile.email === account.profile.email,
            )
          )
            return false;
          set((state) => ({
            accounts: [...state.accounts, account],
            profile: account.profile,
          }));
          return true;
        },
        reset: () => update(() => emptyLearner),
        lesson: (id, patch) =>
          updateLesson(id, (lesson) => ({ ...lesson, ...patch })),
        answer: (id, question, answer) =>
          updateLesson(id, (lesson) => ({
            ...lesson,
            answers: { ...lesson.answers, [question]: answer },
          })),
        journal: (week, text) =>
          update((learner) => ({
            ...learner,
            journal: {
              ...learner.journal,
              [week]: { text, updatedAt: Date.now() },
            },
          })),
        score: (id, value) =>
          update((learner) => ({
            ...learner,
            scores: { ...learner.scores, [id]: value },
          })),
        writing: (id, value) =>
          update((learner) => ({
            ...learner,
            written: { ...learner.written, [id]: value },
          })),
        addTerm: (term) => set((state) => ({ terms: [...state.terms, term] })),
        reply: (reply) =>
          set((state) => ({ replies: [...state.replies, reply] })),
      };
    },
    {
      name: "atoms-and-matter-v1",
      storage: createJSONStorage(() => browserStorage),
      skipHydration: true,
    },
  ),
);

export function useLearner() {
  return useCourse((state) => state.learners[state.profile.id] ?? emptyLearner);
}
export function mastery(learner: Learner) {
  return Math.round(
    ["unit-1", "unit-2", "unit-3", "unit-4", "kcl-capstone"].reduce(
      (total, id) => total + (learner.scores[id] ?? 0) / 5,
      0,
    ),
  );
}

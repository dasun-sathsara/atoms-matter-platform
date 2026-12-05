"use client";

import { units } from "@content/course.meta";
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/fields";
import type { Lesson } from "@/lib/schemas/lesson";
import { canFinish, guest, useCourse, useLearner } from "@/lib/storage/store";

type LessonNavEntry = Pick<
  Lesson,
  "id" | "unitSlug" | "checkpointIds" | "formativeIds"
>;
const shortNames = [
  "Matter and mixtures",
  "Atoms and shells",
  "Periodic table",
  "Chemical bonds",
];

import IconAtom from "@tabler/icons-react/icons/IconAtom";
import IconBook2 from "@tabler/icons-react/icons/IconBook2";
import IconChartBar from "@tabler/icons-react/icons/IconChartBar";
import IconChevronDown from "@tabler/icons-react/icons/IconChevronDown";
import IconListDetails from "@tabler/icons-react/icons/IconListDetails";
import IconMessageCircle from "@tabler/icons-react/icons/IconMessageCircle";
import IconNotebook from "@tabler/icons-react/icons/IconNotebook";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Overlay } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppIcon } from "@/components/ui/icon";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand">
      <span className="brand-icon">
        <AppIcon glyph={IconAtom} size="feature" />
      </span>
      <span>
        Atoms <small>&amp;</small> Matter
      </span>
    </Link>
  );
}
export function MarketingNav() {
  return (
    <header className="site-nav">
      <div className="wrap nav-inner">
        <Brand />
        <nav aria-label="Page sections" className="marketing-links">
          <a href="#how-it-works">Salt explorer</a>
          <a href="#curriculum">Curriculum</a>
        </nav>
        <div className="nav-actions">
          <Link className="button ghost" href="/login">
            Choose profile
          </Link>
        </div>
      </div>
    </header>
  );
}
const links = [
  ["/course", "Curriculum", IconListDetails],
  ["/course/glossary", "Glossary", IconBook2],
  ["/course/forums", "Forums", IconMessageCircle],
  ["/course/journal", "Journal", IconNotebook],
  ["/course/progress", "Progress", IconChartBar],
] as const;
export function CourseNav({ lessons }: { lessons: LessonNavEntry[] }) {
  const pathname = usePathname(),
    router = useRouter();
  const profile = useCourse((state) => state.profile);
  const signIn = useCourse((state) => state.signIn),
    reset = useCourse((state) => state.reset);
  const exportData = useCourse((state) => state.exportData);
  const setHelper = useCourse((state) => state.setHelper);
  const learner = useLearner();
  const [confirm, setConfirm] = useState(false);
  const [settings, setSettings] = useState(false);
  const [currentWeek, setCurrentWeek] = useState("");
  const inCurriculum = pathname === "/course";
  const WeekLink = inCurriculum ? "a" : Link;
  useEffect(() => {
    if (!inCurriculum) return;
    const readWeek = () => setCurrentWeek(window.location.hash.slice(1));
    readWeek();
    window.addEventListener("hashchange", readWeek);
    return () => window.removeEventListener("hashchange", readWeek);
  }, [inCurriculum]);
  return (
    <header className="course-sidebar">
      <div className="course-nav">
        <Brand href="/course" />
        <nav className="course-links" aria-label="Course navigation">
          {links.map(([href, label, glyph]) => {
            const inLesson =
              href === "/course" && pathname.startsWith("/course/unit-");
            return (
              <Link
                href={href}
                key={href}
                aria-current={
                  pathname === href ? "page" : inLesson ? "location" : undefined
                }
              >
                <AppIcon glyph={glyph} size="small" />
                {label}
              </Link>
            );
          })}
        </nav>
        <nav className="course-weeks" aria-label="Course weeks">
          <p>Units</p>
          <ul>
            {units.map((unit) => {
              const entries = lessons.filter(
                (lesson) => lesson.unitSlug === unit.slug,
              );
              const completed =
                entries.length > 0 &&
                entries.every((lesson) => {
                  const entry = learner.lessons[lesson.id];
                  return (
                    entry?.complete &&
                    canFinish(lesson, entry, learner.assessments)
                  );
                });
              const active =
                (inCurriculum && currentWeek === unit.slug) ||
                pathname.startsWith(`/course/${unit.slug}/`);
              return (
                <li key={unit.slug}>
                  <WeekLink
                    href={`${inCurriculum ? "" : "/course"}#${unit.slug}`}
                    aria-current={active ? "location" : undefined}
                  >
                    <span className="unit-number" aria-hidden="true">
                      {unit.week}
                    </span>
                    <span>{shortNames[unit.week - 1]}</span>
                    {completed && (
                      <>
                        <AppIcon glyph={IconCircleCheck} size="small" />
                        <span className="sr-only">Unit completed</span>
                      </>
                    )}
                  </WeekLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="nav-actions course-profile">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="bare"
                className="profile-button"
                aria-label="Learner profile"
              >
                <span className="avatar">
                  {profile.name
                    .split(" ")
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")}
                </span>
                <span className="profile-name">{profile.name}</span>
                <AppIcon glyph={IconChevronDown} size="small" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="menu"
              collisionPadding={12}
            >
              <DropdownMenuLabel>
                <strong>{profile.name}</strong>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => router.push("/login")}>
                Switch profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setSettings(true)}>
                Glossary language
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={exportData}>
                Export this profile’s work
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirm(true)}>
                Delete this profile’s work
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  signIn(guest);
                  router.push("/login");
                }}
              >
                Close profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <Overlay
        open={settings}
        onOpenChange={setSettings}
        title="Glossary language"
        description="Choose which translation appears first when one is available."
      >
        <label>
          Preferred language
          <NativeSelect
            value={profile.helper}
            onChange={(event) =>
              setHelper(event.target.value as typeof profile.helper)
            }
          >
            <option>English only</option>
            <option>English + Sinhala</option>
            <option>English + Tamil</option>
          </NativeSelect>
        </label>
      </Overlay>
      <Overlay
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this profile’s work?"
        description={`Deletes saved responses, notes and contributions authored in the current version by ${profile.name}. Anyone using this browser can reopen any profile.`}
      >
        <div className="actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setConfirm(false)}
          >
            Cancel
          </Button>
          <Button type="button" variant="secondary" onClick={exportData}>
            Export first
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (reset()) setConfirm(false);
            }}
          >
            Delete work
          </Button>
        </div>
      </Overlay>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p className="muted">IS 4000 · Group 08 · University of Moratuwa</p>
        </div>
        <Link href="/course">Course curriculum</Link>
        <Link href="/course/glossary">Glossary</Link>
        <Link href="/login">Demo profiles</Link>
      </div>
    </footer>
  );
}

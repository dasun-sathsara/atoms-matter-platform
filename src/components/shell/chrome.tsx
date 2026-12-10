"use client";

import { units } from "@content/course.meta";
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import type { Lesson } from "@/lib/schemas/lesson";
import {
  canFinish,
  glossaryLanguages,
  guest,
  useCourse,
  useLearner,
} from "@/lib/storage/store";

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
import { Confirmation } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import "./course-tools.css";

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
  const account = useCourse((state) => state.account);
  const importSources = useCourse((state) => state.importSources);
  const signOutAccount = useCourse((state) => state.signOutAccount);
  const importLocalWork = useCourse((state) => state.importLocalWork);
  const learner = useLearner();
  const [confirm, setConfirm] = useState(false);
  const [settings, setSettings] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importSource, setImportSource] = useState("");
  const [importStatus, setImportStatus] = useState("");
  const [importBusy, setImportBusy] = useState(false);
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
                <Avatar>
                  <AvatarFallback>
                    {profile.name
                      .split(" ")
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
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
                {account && <small> @{account.username}</small>}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {account ? (
                <DropdownMenuItem
                  onSelect={() => {
                    void signOutAccount().then((done) => {
                      if (done) router.push("/login");
                    });
                  }}
                >
                  Sign out
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onSelect={() => {
                    signIn(guest);
                    router.push("/login");
                  }}
                >
                  Switch profile
                </DropdownMenuItem>
              )}
              {account && importSources.length > 0 && (
                <DropdownMenuItem
                  onSelect={() => {
                    setImportSource(importSources[0].id);
                    setImportStatus("");
                    setImportOpen(true);
                  }}
                >
                  Import work from this browser
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => setSettings(true)}>
                Glossary language
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={exportData}>
                Export this profile’s work
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirm(true)}>
                Delete this profile’s work
              </DropdownMenuItem>
              {!account && (
                <DropdownMenuItem
                  onSelect={() => {
                    signIn(guest);
                    router.push("/login");
                  }}
                >
                  Close profile
                </DropdownMenuItem>
              )}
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
        <SelectField
          label="Preferred language"
          value={profile.helper}
          onValueChange={setHelper}
          options={glossaryLanguages.map((label) => ({ label, value: label }))}
        />
      </Overlay>
      <Confirmation
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this profile’s work?"
        description={
          account
            ? `Deletes saved responses, notes and your glossary and forum posts from ${profile.name}’s account. Your account stays available for sign-in.`
            : `Deletes saved responses, notes and contributions authored in the current version by ${profile.name}. Anyone using this browser can reopen any profile.`
        }
        confirm="Delete work"
        onConfirm={reset}
      >
        <Button type="button" variant="secondary" onClick={exportData}>
          Export first
        </Button>
      </Confirmation>
      <Overlay
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import work from this browser"
        description="Copy lessons, journal entries, written responses, glossary terms and replies from Guest or a local profile into your account. Sample and examiner demo work is not imported. Where your account already holds a record, the account record is kept and the import report counts it as skipped. The local copy stays on this device. Nothing is published until you choose Import."
      >
        <div className="form-stack">
          <SelectField
            label="Local profile"
            value={importSource}
            onValueChange={setImportSource}
            options={importSources.map((item) => ({
              label: item.id === guest.id ? "Guest (this browser)" : item.name,
              value: item.id,
            }))}
          />
          {importStatus && (
            <p className="small-note" role="status">
              {importStatus}
            </p>
          )}
          <Button
            variant="primary"
            type="button"
            disabled={importBusy || !importSource}
            onClick={() => {
              setImportBusy(true);
              void importLocalWork(importSource).then((message) => {
                setImportBusy(false);
                setImportStatus(
                  message || "Import failed. The local copy is unchanged.",
                );
              });
            }}
          >
            {importBusy ? "Importing…" : "Import into my account"}
          </Button>
        </div>
      </Overlay>
    </header>
  );
}

"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import IconAtom from "@tabler/icons-react/icons/IconAtom";
import IconBook2 from "@tabler/icons-react/icons/IconBook2";
import IconChartBar from "@tabler/icons-react/icons/IconChartBar";
import IconChevronDown from "@tabler/icons-react/icons/IconChevronDown";
import IconListDetails from "@tabler/icons-react/icons/IconListDetails";
import IconMessageCircle from "@tabler/icons-react/icons/IconMessageCircle";
import IconNotebook from "@tabler/icons-react/icons/IconNotebook";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Overlay } from "@/components/ui/dialog";
import { AppIcon } from "@/components/ui/icon";
import { guest, useCourse } from "@/lib/storage/store";
import { LiteToggle } from "./preferences";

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
          <LiteToggle />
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
export function CourseNav() {
  const pathname = usePathname(),
    router = useRouter();
  const profile = useCourse((state) => state.profile);
  const signIn = useCourse((state) => state.signIn),
    reset = useCourse((state) => state.reset);
  const exportData = useCourse((state) => state.exportData);
  const setHelper = useCourse((state) => state.setHelper);
  const [confirm, setConfirm] = useState(false);
  const [settings, setSettings] = useState(false);
  return (
    <header className="site-nav">
      <div className="wrap nav-inner course-nav">
        <Brand href="/course" />
        <nav className="course-links" aria-label="Course tools">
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
        <div className="nav-actions">
          <LiteToggle />
          <Menu.Root>
            <Menu.Trigger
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
              <AppIcon glyph={IconChevronDown} size="small" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" className="menu" sideOffset={8}>
                <Menu.Label>
                  <strong>{profile.name}</strong>
                </Menu.Label>
                <Menu.Separator />
                <Menu.Item onSelect={() => router.push("/login")}>
                  Switch profile
                </Menu.Item>
                <Menu.Item onSelect={() => setSettings(true)}>
                  Glossary language
                </Menu.Item>
                <Menu.Item onSelect={exportData}>
                  Export this profile’s work
                </Menu.Item>
                <Menu.Item onSelect={() => setConfirm(true)}>
                  Delete this profile’s work
                </Menu.Item>
                <Menu.Item
                  onSelect={() => {
                    signIn(guest);
                    router.push("/login");
                  }}
                >
                  Close profile
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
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
          <select
            value={profile.helper}
            onChange={(event) =>
              setHelper(event.target.value as typeof profile.helper)
            }
          >
            <option>English only</option>
            <option>English + Sinhala</option>
            <option>English + Tamil</option>
          </select>
        </label>
      </Overlay>
      <Overlay
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this profile’s work?"
        description={`Deletes saved responses, notes and contributions authored in the current version by ${profile.name}. Anyone using this browser can reopen any profile.`}
      >
        <div className="actions">
          <button
            type="button"
            className="button secondary"
            onClick={() => setConfirm(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={exportData}
          >
            Export first
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => {
              if (reset()) setConfirm(false);
            }}
          >
            Delete work
          </button>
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

"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { Atom, ChevronDown, Github } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Overlay } from "@/components/ui/dialog";
import { examiner, guest, useCourse } from "@/lib/storage/store";
import { LiteToggle } from "./preferences";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand">
      <span className="brand-icon">
        <Atom size={22} aria-hidden />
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
          <a href="#curriculum">Curriculum</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#study">Built for Sri Lanka</a>
        </nav>
        <div className="nav-actions">
          <LiteToggle />
          <Link className="button ghost" href="/login">
            Log in
          </Link>
          <Link className="button primary hide-small" href="/signup">
            Start Learning
          </Link>
        </div>
      </div>
    </header>
  );
}
const links = [
  ["/course", "Curriculum"],
  ["/course/glossary", "Glossary Wiki"],
  ["/course/forums", "Forums"],
  ["/course/journal", "My Journal"],
  ["/course/progress", "Progress"],
];
export function CourseNav() {
  const pathname = usePathname();
  const router = useRouter();
  const profile = useCourse((state) => state.profile);
  const signIn = useCourse((state) => state.signIn);
  const reset = useCourse((state) => state.reset);
  const [confirm, setConfirm] = useState(false);
  return (
    <header className="site-nav">
      <div className="wrap nav-inner course-nav">
        <Brand href="/course" />
        <nav className="course-links" aria-label="Course tools">
          {links.map(([href, label]) => (
            <Link
              href={href}
              key={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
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
                  .map((n) => n[0])
                  .join("")}
              </span>
              <ChevronDown size={15} aria-hidden />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" className="menu" sideOffset={8}>
                <Menu.Label>
                  <strong>{profile.name}</strong>
                  <br />
                  <small>{profile.grade}</small>
                </Menu.Label>
                <Menu.Separator />
                <Menu.Item onSelect={() => router.push("/login")}>
                  Switch Demo Profile
                </Menu.Item>
                <Menu.Item onSelect={() => setConfirm(true)}>
                  Reset Progress
                </Menu.Item>
                <Menu.Item
                  onSelect={() => {
                    signIn(guest);
                    router.push("/login");
                  }}
                >
                  Sign out
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </div>
      <Overlay
        open={confirm}
        onOpenChange={setConfirm}
        title="Reset this profile’s progress?"
        description="This clears this learner’s lesson answers, mastery and journal on this browser."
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
            className="button danger"
            onClick={() => {
              reset();
              setConfirm(false);
            }}
          >
            Reset progress
          </button>
        </div>
      </Overlay>
    </header>
  );
}
export function ExaminerLink() {
  const signIn = useCourse((state) => state.signIn);
  return (
    <Link
      href="/course"
      className="button secondary"
      onClick={() => signIn(examiner)}
    >
      Sign in as Examiner
    </Link>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p className="muted">
            IS 4000 Educational Technology
            <br />
            Group 08 · University of Moratuwa
          </p>
        </div>
        <div>
          <strong>Course</strong>
          <Link href="/course">Four-week curriculum</Link>
          <Link href="/course/progress">Mastery &amp; progress</Link>
        </div>
        <div>
          <strong>Community tools</strong>
          <Link href="/course/glossary">Glossary Wiki</Link>
          <Link href="/course/forums">Forums</Link>
          <Link href="/course/journal">My Journal</Link>
        </div>
        <div>
          <strong>Project</strong>
          <span className="muted footer-project">
            <Github size={17} aria-hidden /> Local source repository
          </span>
        </div>
      </div>
    </footer>
  );
}

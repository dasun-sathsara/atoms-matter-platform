"use client";

import IconArrowLeft from "@tabler/icons-react/icons/IconArrowLeft";
import IconArrowRight from "@tabler/icons-react/icons/IconArrowRight";
import IconClipboardCheck from "@tabler/icons-react/icons/IconClipboardCheck";
import IconSchool from "@tabler/icons-react/icons/IconSchool";
import IconUser from "@tabler/icons-react/icons/IconUser";
import IconUserCircle from "@tabler/icons-react/icons/IconUserCircle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { AppIcon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { SelectField } from "@/components/ui/select-field";
import {
  examiner,
  glossaryLanguages,
  guest,
  type Profile,
  student,
  useCourse,
} from "@/lib/storage/store";
import { Brand } from "./chrome";
import "./course-tools.css";
import { useFragmentTarget } from "./fragment-target";

const authAnchors = ["examiner-preview"];

async function accountRequest(path: string, body: unknown) {
  const res = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: { "x-am-request": "1", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as {
    error?: string;
  } | null;
  if (!res.ok) throw Error(data?.error ?? "Something went wrong. Try again.");
  return data;
}

export function AuthPage({ signup = false }: { signup?: boolean }) {
  useFragmentTarget(authAnchors);
  const router = useRouter();
  const profiles = useCourse((state) => state.profiles);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function enter(profile: Profile, tour = false) {
    useCourse.getState().signIn(profile);
    router.push(tour ? "/course#examiner-tour" : "/course");
  }
  async function enterAccount(path: string, body: unknown) {
    setBusy(true);
    setError("");
    try {
      await accountRequest(path, body);
      const restored = await useCourse.getState().restoreAccount();
      if (!restored)
        throw Error(
          "Signed in, but account work could not load. Reload the page.",
        );
      router.push("/course");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  function signInAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enterAccount("/api/auth/login", {
      username: String(data.get("username") ?? "").trim(),
      password: String(data.get("password") ?? ""),
    });
  }
  function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void enterAccount("/api/auth/signup", {
      username: String(data.get("username") ?? "").trim(),
      password: String(data.get("password") ?? ""),
      helper:
        glossaryLanguages.find((item) => item === data.get("helper")) ??
        glossaryLanguages[0],
    });
  }
  return (
    <main id="main-content" tabIndex={-1} className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <figure className="auth-art">
          {/* biome-ignore lint/performance/noImgElement: the local vector has intrinsic dimensions. */}
          <img
            src="/images/salt-specimen.svg"
            alt=""
            width="690"
            height="568"
          />
          <figcaption>
            Sodium chloride · 1 sodium ion per chloride ion
          </figcaption>
        </figure>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <Link href="/" className="back-link">
            <AppIcon glyph={IconArrowLeft} size="small" inline /> Back to home
          </Link>
          <h1>
            {signup ? "Create an account" : "Sign in or choose a profile"}
          </h1>
          {signup ? (
            <form className="form-stack" onSubmit={createAccount}>
              <p className="small-note">
                Progress, journal entries and posts save to your account. Pick a
                username that is not your real name, email address or phone
                number. No email is asked for.
              </p>
              <Label>
                Username
                <Input
                  name="username"
                  required
                  minLength={3}
                  maxLength={24}
                  autoComplete="username"
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? "signup-username-hint account-error"
                      : "signup-username-hint"
                  }
                />
                <small id="signup-username-hint" className="small-note">
                  3 to 24 characters.
                </small>
              </Label>
              <Label>
                Password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  aria-describedby="signup-password-hint"
                />
                <small id="signup-password-hint" className="small-note">
                  At least 8 characters.
                </small>
              </Label>
              <SelectField
                label="Glossary language"
                name="helper"
                required
                defaultValue={glossaryLanguages[0]}
                options={glossaryLanguages.map((label) => ({
                  label,
                  value: label,
                }))}
              />
              {error && (
                <p id="account-error" className="error" role="alert">
                  {error}
                </p>
              )}
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? "Creating account…" : "Create account"}{" "}
                <AppIcon glyph={IconArrowRight} inline />
              </Button>
            </form>
          ) : (
            <>
              <form className="form-stack" onSubmit={signInAccount}>
                <Label>
                  Username
                  <Input
                    name="username"
                    required
                    autoComplete="username"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "account-error" : undefined}
                  />
                </Label>
                <Label>
                  Password
                  <Input
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                  />
                </Label>
                {error && (
                  <p id="account-error" className="error" role="alert">
                    {error}
                  </p>
                )}
                <Button variant="primary" type="submit" disabled={busy}>
                  {busy ? "Signing in…" : "Sign in"}{" "}
                  <AppIcon glyph={IconArrowRight} inline />
                </Button>
              </form>
              <p className="auth-switch">
                No account yet? <Link href="/signup">Create an account</Link>
              </p>
              <p className="small-note">
                Guest, sample and examiner profiles carry no account. Their work
                stays in this browser.
              </p>
            </>
          )}
          {!signup && (
            <div className="demo-actions">
              <Button
                variant="bare"
                className="profile-choice profile-choice-primary"
                aria-label="Continue as guest"
                aria-describedby="profile-guest-help"
                type="button"
                onClick={() => enter(guest)}
              >
                <span className="profile-choice-symbol">
                  <AppIcon glyph={IconUser} size="feature" />
                </span>
                <span className="profile-choice-copy">
                  <strong>Continue as guest</strong>
                  <small id="profile-guest-help">
                    Start without creating an account.
                  </small>
                </span>
                <AppIcon glyph={IconArrowRight} inline />
              </Button>
              <Button
                variant="bare"
                className="profile-choice"
                aria-label="Open sample learner"
                aria-describedby="profile-sample-help"
                type="button"
                onClick={() => enter(student)}
              >
                <span className="profile-choice-symbol">
                  <AppIcon glyph={IconSchool} size="feature" />
                </span>
                <span className="profile-choice-copy">
                  <strong>Open sample learner</strong>
                  <small id="profile-sample-help">
                    Browse example progress and notes.
                  </small>
                </span>
                <AppIcon glyph={IconArrowRight} inline />
              </Button>
              <Button
                variant="bare"
                className="profile-choice profile-choice-examiner"
                id="examiner-preview"
                aria-label="Start examiner tour"
                type="button"
                onClick={() => enter(examiner, true)}
              >
                <span className="profile-choice-symbol">
                  <AppIcon glyph={IconClipboardCheck} size="feature" />
                </span>
                <span className="profile-choice-copy">
                  <strong>Start examiner tour</strong>
                </span>
                <AppIcon glyph={IconArrowRight} inline />
              </Button>
              {profiles.map((profile) => (
                <Button
                  variant="bare"
                  className="profile-choice"
                  aria-label={`Open ${profile.name}`}
                  type="button"
                  key={profile.id}
                  onClick={() => enter(profile)}
                >
                  <span className="profile-choice-symbol">
                    <AppIcon glyph={IconUserCircle} size="feature" />
                  </span>
                  <span className="profile-choice-copy">
                    <strong>Open {profile.name}</strong>
                    <small>Local profile on this browser</small>
                  </span>
                  <AppIcon glyph={IconArrowRight} inline />
                </Button>
              ))}
            </div>
          )}
          {signup && (
            <p className="auth-switch">
              <Link href="/login">Sign in or choose a profile</Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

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
import { useFragmentTarget } from "./fragment-target";

const authAnchors = ["examiner-preview"];
export function AuthPage({ signup = false }: { signup?: boolean }) {
  useFragmentTarget(authAnchors);
  const router = useRouter();
  const profiles = useCourse((state) => state.profiles);
  const [error, setError] = useState("");
  function enter(profile: Profile, tour = false) {
    useCourse.getState().signIn(profile);
    router.push(tour ? "/course#examiner-tour" : "/course");
  }
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("alias") ?? "").trim();
    if (name.length < 2 || name.length > 36 || /[@<>]|\d{7,}/.test(name)) {
      setError("Enter a short alias without an email address or phone number.");
      return;
    }
    if (
      profiles.some(
        (profile) => profile.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setError("That alias already exists on this browser.");
      return;
    }
    useCourse.getState().register({
      id: crypto.randomUUID(),
      name,
      grade: "Local practice",
      helper:
        glossaryLanguages.find((item) => item === data.get("helper")) ??
        glossaryLanguages[0],
    });
    router.push("/course");
  }
  return (
    <main id="main-content" className="auth-shell">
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
          <h1>{signup ? "Create a local alias" : "Choose a profile"}</h1>
          <p className="muted">
            Anyone using this browser can reopen its profiles and read notes.
            Use an alias and keep personal details out of your work.
          </p>
          {signup ? (
            <form className="form-stack" onSubmit={create}>
              <Label>
                Alias
                <Input
                  name="alias"
                  required
                  maxLength={36}
                  autoComplete="off"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "alias-error" : undefined}
                />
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
                <p id="alias-error" className="error" role="alert">
                  {error}
                </p>
              )}
              <Button variant="primary" type="submit">
                Create profile <AppIcon glyph={IconArrowRight} inline />
              </Button>
            </form>
          ) : (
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
                    Start without creating an alias.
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
                aria-describedby="profile-examiner-help"
                type="button"
                onClick={() => enter(examiner, true)}
              >
                <span className="profile-choice-symbol">
                  <AppIcon glyph={IconClipboardCheck} size="feature" />
                </span>
                <span className="profile-choice-copy">
                  <strong>Start examiner tour</strong>
                  <small id="profile-examiner-help">
                    Open the guided course review.
                  </small>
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
                    <small>Local profile</small>
                  </span>
                  <AppIcon glyph={IconArrowRight} inline />
                </Button>
              ))}
            </div>
          )}
          <p className="auth-switch">
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Choose a profile" : "Create a local alias"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

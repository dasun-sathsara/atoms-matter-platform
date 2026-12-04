"use client";

import { glossary } from "@content/glossary";
import * as Popover from "@radix-ui/react-popover";
import IconVolume2 from "@tabler/icons-react/icons/IconVolume2";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useStaticMode } from "@/components/shell/preferences";
import { AppIcon } from "@/components/ui/icon";
import { type Term, useCourse } from "@/lib/storage/store";

export function SayTerm({ term }: { term: Term }) {
  const staticMode = useStaticMode();
  const [status, setStatus] = useState("");
  return (
    <>
      <button
        type="button"
        className="icon-button"
        aria-label={`Hear ${term.title}`}
        onClick={() => {
          setStatus("");
          function speak() {
            if (!("speechSynthesis" in window)) {
              setStatus("Pronunciation is unavailable in this browser.");
              return;
            }
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(term.title);
            utterance.lang = "en-GB";
            utterance.onerror = (event) => {
              if (event.error !== "canceled" && event.error !== "interrupted")
                setStatus("Pronunciation is unavailable in this browser.");
            };
            window.speechSynthesis.speak(utterance);
          }
          if (term.audio && !staticMode)
            void new Audio(term.audio).play().catch(speak);
          else speak();
        }}
      >
        <AppIcon glyph={IconVolume2} />
      </button>
      {status && <small role="status">{status}</small>}
    </>
  );
}
export function Glosses({ term }: { term: Term }) {
  const helper = useCourse((state) => state.profile.helper);
  const labels = [
    { value: term.si, name: "Sinhala", lang: "si" },
    { value: term.ta, name: "Tamil", lang: "ta" },
  ].filter((language) => language.value);
  if (!labels.length) return null;
  const preferred = labels.find(
    (language) => helper === `English + ${language.name}`,
  );
  return (
    <>
      {preferred && (
        <span className="gloss">
          {preferred.name} <span lang={preferred.lang}>{preferred.value}</span>
        </span>
      )}
      <details className="translations">
        <summary>Translations</summary>
        {labels.map((language) => (
          <span className="gloss" key={language.lang}>
            {language.name} <span lang={language.lang}>{language.value}</span>
          </span>
        ))}
      </details>
    </>
  );
}
export function GlossaryTerm({
  termId,
  children,
}: {
  termId: string;
  children?: ReactNode;
}) {
  const additions = useCourse((state) => state.terms);
  const [open, setOpen] = useState(false);
  const hovered = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function openOnHover(pointer: string) {
    if (pointer !== "mouse") return;
    clearTimeout(timer.current);
    if (!open)
      timer.current = setTimeout(() => {
        hovered.current = true;
        setOpen(true);
      }, 260);
  }
  function closeOnLeave(pointer: string) {
    if (pointer !== "mouse") return;
    clearTimeout(timer.current);
    if (hovered.current)
      timer.current = setTimeout(() => {
        hovered.current = false;
        setOpen(false);
      }, 170);
  }
  const term = [...glossary, ...additions].find((item) => item.id === termId);
  if (!term) return <>{children ?? termId}</>;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        clearTimeout(timer.current);
        hovered.current = false;
        setOpen(value);
      }}
    >
      <Popover.Trigger
        className="term-link"
        onPointerEnter={(event) => openOnHover(event.pointerType)}
        onPointerLeave={(event) => closeOnLeave(event.pointerType)}
        onClick={(event) => {
          if (hovered.current) {
            event.preventDefault();
            clearTimeout(timer.current);
            hovered.current = false;
          }
        }}
      >
        {children ?? term.title}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="term-popover"
          sideOffset={6}
          align="start"
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") clearTimeout(timer.current);
          }}
          onPointerLeave={(event) => closeOnLeave(event.pointerType)}
          onOpenAutoFocus={(event) => {
            if (hovered.current) event.preventDefault();
          }}
        >
          <div className="section-head">
            <strong>{term.title}</strong>
            <SayTerm term={term} />
          </div>
          <p>{term.definition}</p>
          <p className="muted">{term.example}</p>
          <Glosses term={term} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
export function AudioGlossaryStrip({ termIds }: { termIds: string[] }) {
  return (
    <section className="audio-strip" aria-label="Listen to lesson vocabulary">
      {termIds.map((id) => {
        const term = glossary.find((t) => t.id === id);
        return (
          term && (
            <div key={id}>
              <GlossaryTerm termId={id} />
              <SayTerm term={term} />
            </div>
          )
        );
      })}
    </section>
  );
}
export function TermCard({ term }: { term: Term }) {
  const owner = useCourse((state) => state.profile.id);
  const remove = useCourse((state) => state.removeContribution);
  return (
    <article className="term-card">
      <div className="section-head">
        <h3>{term.title}</h3>
        <SayTerm term={term} />
      </div>
      <p>{term.definition}</p>
      <p className="muted">{term.example}</p>
      <Glosses term={term} />
      <p className="small-note">
        Unit {term.unit} ·{" "}
        {term.ownerId
          ? "Learner entry · unreviewed"
          : term.contributor === "Course team"
            ? "Course glossary"
            : "Earlier local entry · unreviewed"}
      </p>
      {term.ownerId === owner && (
        <button
          className="button ghost"
          type="button"
          onClick={() => remove("term", term.id)}
        >
          Remove my entry
        </button>
      )}
    </article>
  );
}

"use client";

import IconHeadphones from "@tabler/icons-react/icons/IconHeadphones";
import { useEffect, useId, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/collapsible";
import { AppIcon } from "@/components/ui/icon";
import type { Narration } from "@/lib/narration";

function time(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function NarrationPlayer({ narration }: { narration: Narration }) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [position, setPosition] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const load = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const id = useId();
  const active = narration.chapters.findLast(
    (chapter) => chapter.start <= position,
  );

  useEffect(() => {
    if (loaded && !error && moveFocus.current && audio.current) {
      audio.current.focus();
      moveFocus.current = false;
    }
    if (error) load.current?.focus();
  }, [error, loaded]);

  useEffect(() => {
    if (!loaded) return;
    const pauseNarration = (event: Event) => {
      if (
        event.target instanceof HTMLMediaElement &&
        event.target !== audio.current
      )
        audio.current?.pause();
    };
    document.addEventListener("play", pauseNarration, true);
    document.addEventListener("glossary-pronunciation", pauseForPronunciation);
    function pauseForPronunciation() {
      audio.current?.pause();
    }
    return () => {
      document.removeEventListener("play", pauseNarration, true);
      document.removeEventListener(
        "glossary-pronunciation",
        pauseForPronunciation,
      );
    };
  }, [loaded]);

  useEffect(() => {
    if (!loaded || ready || error) return;
    const timer = window.setTimeout(() => setError(true), 15000);
    return () => window.clearTimeout(timer);
  }, [error, loaded, ready]);

  function prepare() {
    moveFocus.current = true;
    setError(false);
    setReady(false);
    setLoaded(true);
    setPosition(0);
  }

  return (
    <section className="lesson-narration" aria-labelledby={id}>
      <div className="narration-heading">
        <h2 id={id}>
          <AppIcon glyph={IconHeadphones} /> Lesson narration
        </h2>
        <span>{time(narration.duration)}</span>
      </div>
      <p className="narration-credit">
        <a href="https://underdog.ai">Voice by Underdog Woof</a>
        {" · "}Synthetic English audio for noncommercial education
      </p>
      <div className="narration-actions">
        {(!loaded || error) && (
          <Button ref={load} onClick={prepare}>
            {error ? "Retry audio" : "Load audio"}
          </Button>
        )}
        <Button asChild variant="ghost">
          <a href={narration.url} download={narration.filename}>
            Download narration (MP3)
          </a>
        </Button>
      </div>
      {error && (
        <Alert role="alert">
          Audio could not load. Retry when connected or read the transcript.
        </Alert>
      )}
      {loaded && !error && (
        <>
          {/* biome-ignore lint/a11y/useMediaCaption: The full audio-only transcript follows the controls. */}
          <audio
            ref={audio}
            controls
            preload="metadata"
            src={narration.url}
            aria-label="Lesson narration audio"
            tabIndex={0}
            onLoadedMetadata={() => setReady(true)}
            onTimeUpdate={(event) =>
              setPosition(event.currentTarget.currentTime)
            }
            onError={() => setError(true)}
            onPlay={(event) => {
              for (const player of document.querySelectorAll("audio, video")) {
                if (
                  player instanceof HTMLMediaElement &&
                  player !== event.currentTarget
                )
                  player.pause();
              }
              window.speechSynthesis?.cancel();
            }}
          />
          <ol className="narration-chapters" aria-label="Narration chapters">
            {narration.chapters.map((chapter) => (
              <li key={chapter.title}>
                <Button
                  variant="ghost"
                  disabled={!ready}
                  aria-current={active === chapter ? "true" : undefined}
                  onClick={() => {
                    if (audio.current)
                      audio.current.currentTime = chapter.start;
                    setPosition(chapter.start);
                  }}
                >
                  <span>{chapter.title}</span>
                  <span>{time(chapter.start)}</span>
                </Button>
              </li>
            ))}
          </ol>
        </>
      )}
      <Disclosure
        className="narration-transcript"
        label="Read the narration transcript"
      >
        {narration.chapters.map((chapter) => (
          <section key={chapter.title}>
            <h3>{chapter.title}</h3>
            {chapter.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </Disclosure>
    </section>
  );
}

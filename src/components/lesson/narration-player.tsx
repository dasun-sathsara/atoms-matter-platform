"use client";

import IconHeadphones from "@tabler/icons-react/icons/IconHeadphones";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/collapsible";
import { AppIcon } from "@/components/ui/icon";
import type { Narration } from "@/lib/narration";

function time(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

type Status = "idle" | "loading" | "ready" | "error";

export function NarrationPlayer({
  narration,
  stage,
  offlineLesson,
  offlineStatus,
}: {
  narration: Narration;
  stage: number;
  offlineLesson: ReactNode;
  offlineStatus: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [blocked, setBlocked] = useState(false);
  const [position, setPosition] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const attempt = useRef(0);
  const resumeAt = useRef(0);
  const id = useId();
  const currentChapter = narration.chapters[stage];
  const active = narration.chapters.findLast(
    (chapter) => chapter.start <= position,
  );
  const showPlayer = status === "loading" || status === "ready";

  useEffect(() => {
    if (showPlayer && moveFocus.current) {
      audio.current?.focus();
      moveFocus.current = false;
    }
    if (status === "error") retry.current?.focus();
  }, [showPlayer, status]);

  useEffect(() => {
    const media = audio.current;
    if (!media) return;
    const pauseForMedia = (event: Event) => {
      if (event.target instanceof HTMLMediaElement && event.target !== media)
        media.pause();
    };
    const pauseForPronunciation = () => media.pause();
    document.addEventListener("play", pauseForMedia, true);
    document.addEventListener("glossary-pronunciation", pauseForPronunciation);
    return () => {
      attempt.current++;
      document.removeEventListener("play", pauseForMedia, true);
      document.removeEventListener(
        "glossary-pronunciation",
        pauseForPronunciation,
      );
      media.pause();
      if (media.hasAttribute("src")) {
        media.removeAttribute("src");
        media.load();
      }
    };
  }, []);

  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(() => {
      attempt.current++;
      const media = audio.current;
      media?.pause();
      media?.removeAttribute("src");
      media?.load();
      setStatus("error");
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function listen(start: number) {
    const media = audio.current;
    if (!media) return;
    const request = ++attempt.current;
    moveFocus.current = true;
    resumeAt.current = start;
    setPosition(start);
    setBlocked(false);
    setStatus("loading");
    media.src = narration.url;
    if (status === "error") media.load();
    media.currentTime = start;
    // Keep the play request inside the user's click or key activation.
    void media.play().catch((cause: unknown) => {
      if (request !== attempt.current) return;
      if (cause instanceof DOMException && cause.name === "NotAllowedError")
        setBlocked(true);
      else setStatus("error");
    });
  }

  return (
    <section
      id="lesson-narration"
      className="lesson-narration"
      tabIndex={-1}
      aria-labelledby={id}
    >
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
      {status === "idle" && (
        <div className="narration-actions">
          <Button variant="primary" onClick={() => listen(0)}>
            Listen to lesson
          </Button>
          {stage > 0 && (
            <Button
              variant="secondary"
              onClick={() => listen(currentChapter.start)}
            >
              Listen from {currentChapter.title}
            </Button>
          )}
        </div>
      )}
      {status === "error" && (
        <>
          <Alert role="alert">
            Audio could not load. Retry when connected or read the transcript.
          </Alert>
          <Button ref={retry} onClick={() => listen(resumeAt.current)}>
            Retry audio
          </Button>
        </>
      )}
      {showPlayer && blocked && (
        <Alert>Playback was blocked. Press Play in the audio controls.</Alert>
      )}
      {status === "loading" && !blocked && (
        <span className="sr-only" role="status">
          Loading narration.
        </span>
      )}
      {/* biome-ignore lint/a11y/useMediaCaption: The full audio-only transcript follows the controls. */}
      <audio
        ref={audio}
        controls
        preload="metadata"
        hidden={!showPlayer}
        aria-label="Lesson narration audio"
        tabIndex={0}
        onLoadedMetadata={() =>
          setStatus((current) => (current === "loading" ? "ready" : current))
        }
        onTimeUpdate={(event) => {
          if (event.currentTarget.readyState < HTMLMediaElement.HAVE_METADATA)
            return;
          resumeAt.current = event.currentTarget.currentTime;
          setPosition(resumeAt.current);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented)
            event.currentTarget.pause();
        }}
        onError={() => {
          if (audio.current?.hasAttribute("src")) setStatus("error");
        }}
        onPlay={(event) => {
          setBlocked(false);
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
      {showPlayer && (
        <ol className="narration-chapters" aria-label="Narration chapters">
          {narration.chapters.map((chapter) => (
            <li key={chapter.title}>
              <Button
                variant="ghost"
                disabled={status !== "ready"}
                aria-current={active === chapter ? "true" : undefined}
                onClick={() => {
                  if (audio.current) audio.current.currentTime = chapter.start;
                  resumeAt.current = chapter.start;
                  setPosition(chapter.start);
                }}
              >
                <span>{chapter.title}</span>
                <span>{time(chapter.start)}</span>
              </Button>
            </li>
          ))}
        </ol>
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
      <div className="narration-downloads">
        <p>Download both files to read and listen offline.</p>
        <div className="narration-actions">
          {offlineLesson}
          <Button asChild variant="ghost">
            <a href={narration.url} download={narration.filename}>
              Download narration (MP3)
            </a>
          </Button>
        </div>
        <small role="status">{offlineStatus}</small>
      </div>
    </section>
  );
}

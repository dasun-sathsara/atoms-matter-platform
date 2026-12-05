"use client";

import IconHeadphones from "@tabler/icons-react/icons/IconHeadphones";
import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
type StartNotice = "blocked" | "stalled";
const initialPlaybackTimeout = 15000;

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
  const [notice, setNotice] = useState<StartNotice | null>(null);
  const [position, setPosition] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const playback = useRef<HTMLDivElement>(null);
  const focusTransfer = useRef<{
    from: HTMLElement;
    to: "audio" | "retry";
  } | null>(null);
  const startup = useRef<{ timer: number; position: number } | null>(null);
  const attempt = useRef(0);
  const resumeAt = useRef(0);
  const id = useId();
  const currentChapter = narration.chapters[stage];
  const active = narration.chapters.findLast(
    (chapter) => chapter.start <= position,
  );
  const showPlayer = status === "loading" || status === "ready";

  useLayoutEffect(() => {
    const transfer = focusTransfer.current;
    if (
      !transfer ||
      (transfer.to === "audio" ? !showPlayer : status !== "error")
    )
      return;
    const target = transfer.to === "audio" ? audio.current : retry.current;
    const active = document.activeElement;
    if (active === transfer.from || active === document.body) target?.focus();
    focusTransfer.current = null;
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
      if (startup.current) window.clearTimeout(startup.current.timer);
      startup.current = null;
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

  function stopStartupWatch() {
    if (!startup.current) return;
    window.clearTimeout(startup.current.timer);
    startup.current = null;
  }

  function fail() {
    attempt.current++;
    stopStartupWatch();
    const active = document.activeElement;
    focusTransfer.current =
      active instanceof HTMLElement && playback.current?.contains(active)
        ? { from: active, to: "retry" }
        : null;
    setStatus("error");
  }

  function listen(start: number, trigger: HTMLButtonElement) {
    const media = audio.current;
    if (!media) return;
    const request = ++attempt.current;
    stopStartupWatch();
    if (document.activeElement === trigger) {
      focusTransfer.current = { from: trigger, to: "audio" };
    }
    resumeAt.current = start;
    setPosition(start);
    setNotice(null);
    setStatus("loading");
    media.src = narration.url;
    media.currentTime = start;
    startup.current = {
      position: start,
      timer: window.setTimeout(() => {
        if (request !== attempt.current) return;
        if (media.readyState < HTMLMediaElement.HAVE_METADATA) {
          fail();
          media.removeAttribute("src");
          media.load();
          return;
        }
        attempt.current++;
        stopStartupWatch();
        // Keep the source and native controls. End only the stalled play request.
        media.pause();
        setNotice("stalled");
      }, initialPlaybackTimeout),
    };
    // Keep the play request inside the user's click or key activation.
    void media.play().catch((cause: unknown) => {
      if (request !== attempt.current) return;
      stopStartupWatch();
      if (cause instanceof DOMException) {
        if (cause.name === "AbortError") return;
        if (cause.name === "NotAllowedError") {
          setNotice("blocked");
          return;
        }
      }
      fail();
    });
  }

  const message =
    status === "error"
      ? "Audio could not load. Check your connection and choose Retry audio, or read the transcript."
      : notice === "blocked"
        ? "Playback was blocked. Press Play in the audio controls."
        : notice === "stalled"
          ? "Playback hasn’t started. Press Play in the audio controls or choose Retry audio."
          : "";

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
          <Button
            variant="primary"
            onClick={(event) => listen(0, event.currentTarget)}
          >
            Listen to lesson
          </Button>
          {stage > 0 && (
            <Button
              variant="secondary"
              onClick={(event) =>
                listen(currentChapter.start, event.currentTarget)
              }
            >
              Listen from {currentChapter.title}
            </Button>
          )}
        </div>
      )}
      <Alert className={message ? undefined : "sr-only"}>{message}</Alert>
      {(status === "error" || notice === "stalled") && (
        <Button
          ref={retry}
          onClick={(event) => listen(resumeAt.current, event.currentTarget)}
        >
          Retry audio
        </Button>
      )}
      {status === "loading" && !notice && (
        <span className="sr-only" role="status">
          Loading narration.
        </span>
      )}
      <div ref={playback}>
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
            if (audio.current?.hasAttribute("src")) fail();
          }}
          onPlaying={() => {
            stopStartupWatch();
            setNotice(null);
          }}
          onPause={(event) => {
            if (event.currentTarget.paused) stopStartupWatch();
          }}
          onSeeking={(event) => {
            const start = startup.current;
            if (
              start &&
              Math.abs(event.currentTarget.currentTime - start.position) > 0.25
            )
              stopStartupWatch();
          }}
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
        {showPlayer && (
          <ol className="narration-chapters" aria-label="Narration chapters">
            {narration.chapters.map((chapter) => (
              <li key={chapter.title}>
                <Button
                  variant="ghost"
                  disabled={status !== "ready"}
                  aria-current={active === chapter ? "true" : undefined}
                  onClick={() => {
                    stopStartupWatch();
                    if (audio.current)
                      audio.current.currentTime = chapter.start;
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
      </div>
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

"use client";

import IconChevronDown from "@tabler/icons-react/icons/IconChevronDown";
import IconChevronRight from "@tabler/icons-react/icons/IconChevronRight";
import IconHeadphones from "@tabler/icons-react/icons/IconHeadphones";
import IconPlayerPause from "@tabler/icons-react/icons/IconPlayerPause";
import IconPlayerPlay from "@tabler/icons-react/icons/IconPlayerPlay";
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppIcon } from "@/components/ui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { Narration } from "@/lib/narration";

function time(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function spokenTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}, ${remaining} ${remaining === 1 ? "second" : "seconds"}`;
}

type Status = "idle" | "loading" | "ready" | "error";
type StartNotice = "blocked" | "stalled";
const initialPlaybackTimeout = 15000;
const speeds = ["0.75", "1", "1.25", "1.5"] as const;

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
  const [preview, setPreview] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof speeds)[number]>("1");
  const audio = useRef<HTMLAudioElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const playback = useRef<HTMLFieldSetElement>(null);
  const focusTransfer = useRef<{
    from: HTMLElement;
    to: "play" | "retry";
  } | null>(null);
  const startup = useRef<{ timer: number; position: number } | null>(null);
  const attempt = useRef(0);
  const resumeAt = useRef(0);
  const id = useId();
  const seekLabel = `${id}-seek`;
  const currentChapter = narration.chapters[stage];
  const active = narration.chapters.findLast(
    (chapter) => chapter.start <= position,
  );
  const showPlayer = status === "loading" || status === "ready";
  const idle = status === "idle";
  const duration = narration.duration;
  const elapsed = Math.min(preview ?? position, duration);
  const max = Math.ceil(duration);
  const sliderValue = elapsed >= duration ? max : Math.floor(elapsed);

  useLayoutEffect(() => {
    const transfer = focusTransfer.current;
    if (
      !transfer ||
      (transfer.to === "play" ? !showPlayer : status !== "error")
    )
      return;
    const target = transfer.to === "play" ? playButton.current : retry.current;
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
    const portal = active?.closest("[data-narration-menu]");
    const pending = focusTransfer.current;
    if (
      active instanceof HTMLElement &&
      (playback.current?.contains(active) ||
        portal?.getAttribute("data-narration-menu") === id)
    ) {
      focusTransfer.current = { from: active, to: "retry" };
    } else if (pending?.to === "play" && active === pending.from) {
      focusTransfer.current = { from: pending.from, to: "retry" };
    } else {
      focusTransfer.current = null;
    }
    setPreview(null);
    setPlaying(false);
    setStatus("error");
  }

  function requestPlayback(media: HTMLAudioElement) {
    const request = ++attempt.current;
    stopStartupWatch();
    setNotice(null);
    startup.current = {
      position: media.currentTime,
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
        media.pause();
        setPlaying(false);
        setNotice("stalled");
      }, initialPlaybackTimeout),
    };
    // Keep the play request inside the user's click or key activation.
    void media.play().catch((cause: unknown) => {
      if (request !== attempt.current) return;
      stopStartupWatch();
      setPlaying(false);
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

  function listen(start: number, trigger: HTMLElement) {
    const media = audio.current;
    if (!media) return;
    if (document.activeElement === trigger) {
      focusTransfer.current = { from: trigger, to: "play" };
    }
    resumeAt.current = start;
    setPreview(null);
    setPosition(start);
    setStatus("loading");
    media.src = narration.url;
    media.currentTime = start;
    requestPlayback(media);
  }

  function openAudioLink(event: MouseEvent<HTMLAnchorElement>, start: number) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    listen(start, event.currentTarget);
  }

  function togglePlayback() {
    const media = audio.current;
    if (!media) return;
    if (media.paused) requestPlayback(media);
    else media.pause();
  }

  function seek(seconds: number) {
    const media = audio.current;
    if (!media || status !== "ready") return;
    const target = Math.min(seconds, media.duration);
    stopStartupWatch();
    media.currentTime = target;
    resumeAt.current = target;
    setPosition(target);
    setPreview(null);
  }

  function changeSpeed(value: string) {
    const option = speeds.find((item) => item === value);
    const media = audio.current;
    if (!option || !media) return;
    media.defaultPlaybackRate = Number(option);
    media.playbackRate = Number(option);
    setSpeed(option);
  }

  const message =
    status === "error"
      ? "Audio could not load. Check your connection and choose Retry audio, or read the transcript."
      : notice === "blocked"
        ? "Playback was blocked. Choose Play to try again."
        : notice === "stalled"
          ? "Playback hasn’t started. Choose Play or Retry audio."
          : "";

  return (
    <section
      id="lesson-narration"
      className="lesson-narration"
      data-idle={idle || undefined}
      tabIndex={-1}
      aria-labelledby={id}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: The full audio-only transcript follows the controls. */}
      <audio
        ref={audio}
        hidden
        preload="metadata"
        onLoadedMetadata={() =>
          setStatus((current) => (current === "loading" ? "ready" : current))
        }
        onTimeUpdate={(event) => {
          if (event.currentTarget.readyState < HTMLMediaElement.HAVE_METADATA)
            return;
          resumeAt.current = event.currentTarget.currentTime;
          setPosition(resumeAt.current);
        }}
        onError={() => {
          if (audio.current?.hasAttribute("src")) fail();
        }}
        onPlaying={() => {
          stopStartupWatch();
          setNotice(null);
          setPlaying(true);
        }}
        onPause={(event) => {
          if (!event.currentTarget.paused) return;
          stopStartupWatch();
          setPlaying(false);
        }}
        onEnded={() => setPlaying(false)}
        onSeeking={(event) => {
          const start = startup.current;
          if (
            start &&
            Math.abs(event.currentTarget.currentTime - start.position) > 0.25
          )
            stopStartupWatch();
        }}
        onPlay={(event) => {
          setPlaying(true);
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
      <fieldset
        ref={playback}
        className="narration-console"
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            event.currentTarget.contains(event.target as Node)
          )
            audio.current?.pause();
        }}
      >
        <legend className="sr-only">Narration controls</legend>
        <div className="narration-heading">
          <h2 id={id} className={idle ? "sr-only" : undefined}>
            <AppIcon glyph={IconHeadphones} /> Lesson narration
          </h2>
          {showPlayer ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild disabled={status !== "ready"}>
                <Button
                  className="narration-chapter-trigger"
                  variant="ghost"
                  aria-label={`Chapters, current: ${active?.title ?? narration.chapters[0].title}`}
                >
                  {active?.title ?? narration.chapters[0].title}
                  <AppIcon glyph={IconChevronDown} size="small" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="menu narration-chapter-menu"
                align="end"
                data-narration-menu={id}
              >
                {narration.chapters.map((chapter) => (
                  <DropdownMenuItem
                    key={chapter.title}
                    aria-current={active === chapter ? "true" : undefined}
                    onSelect={() => seek(chapter.start)}
                  >
                    <span>{chapter.title}</span>
                    <span>{time(chapter.start)}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="narration-start">
              {idle && (
                <Button asChild variant="primary">
                  <a
                    href={
                      stage > 0
                        ? `${narration.url}#t=${currentChapter.start}`
                        : narration.url
                    }
                    onClick={(event) =>
                      openAudioLink(event, currentChapter.start)
                    }
                  >
                    <AppIcon glyph={IconPlayerPlay} />
                    {stage === 0
                      ? "Listen to lesson"
                      : `Listen from ${currentChapter.title}`}
                  </a>
                </Button>
              )}
              <span className="narration-duration">
                <span className="sr-only">Duration </span>
                {time(idle ? duration - currentChapter.start : duration)}
              </span>
            </div>
          )}
        </div>
        {showPlayer && (
          <div className="narration-transport">
            <Button
              ref={playButton}
              variant="primary"
              className="narration-play"
              aria-label={playing ? "Pause narration" : "Play narration"}
              title={playing ? "Pause narration" : "Play narration"}
              onClick={togglePlayback}
            >
              <AppIcon glyph={playing ? IconPlayerPause : IconPlayerPlay} />
            </Button>
            <span className="narration-time" aria-hidden="true">
              {time(elapsed)}
            </span>
            <span className="sr-only" id={seekLabel}>
              Seek narration
            </span>
            <Slider
              className="narration-seek"
              value={sliderValue}
              min={0}
              max={max}
              step={1}
              disabled={status !== "ready"}
              onValueChange={(next) => {
                stopStartupWatch();
                setPreview(next);
              }}
              onValueCommit={([next]) => seek(next)}
              onPointerCancel={() => setPreview(null)}
              thumbProps={{
                "aria-labelledby": seekLabel,
                "aria-valuetext": `${spokenTime(elapsed)} of ${spokenTime(duration)}`,
              }}
            />
            <span className="narration-time" aria-hidden="true">
              {time(duration)}
            </span>
            <Select value={speed} onValueChange={changeSpeed}>
              <SelectTrigger
                className="narration-speed"
                aria-label={`Playback speed ${speed}×`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                align="end"
                aria-label="Playback speed"
                data-narration-menu={id}
              >
                {speeds.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}×
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {status === "loading" && !notice && (
          <span className="sr-only" role="status">
            Loading narration.
          </span>
        )}
      </fieldset>
      <Alert className={message ? "narration-alert" : "sr-only"}>
        {message}
      </Alert>
      {(status === "error" || notice === "stalled") && (
        <Button
          ref={retry}
          onClick={(event) => listen(resumeAt.current, event.currentTarget)}
        >
          Retry audio
        </Button>
      )}
      <details className="narration-transcript">
        <summary className="disclosure-trigger">
          <AppIcon glyph={IconChevronRight} size="small" inline />
          Transcript and downloads
        </summary>
        <div className="narration-details">
          {idle && stage > 0 && (
            <Button asChild variant="ghost">
              <a
                href={narration.url}
                onClick={(event) => openAudioLink(event, 0)}
              >
                Listen from beginning
              </a>
            </Button>
          )}
          <nav className="narration-downloads" aria-label="Offline downloads">
            {offlineLesson}
            <Button asChild variant="ghost">
              <a
                href={narration.url}
                download={narration.filename}
                aria-label="Download MP3 narration"
              >
                Download MP3
              </a>
            </Button>
          </nav>
        </div>
        <p className="narration-credit">
          <a href="https://underdog.ai">Voice by Underdog Woof</a>
          {" · "}Synthetic English audio for noncommercial education
        </p>
        {narration.chapters.map((chapter) => (
          <section key={chapter.title}>
            <h3>{chapter.title}</h3>
            {chapter.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </details>
      <small
        className={offlineStatus ? "narration-offline-status" : "sr-only"}
        role="status"
      >
        {offlineStatus}
      </small>
    </section>
  );
}

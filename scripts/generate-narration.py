#!/usr/bin/env python3
"""Generate noncommercial course MP3s with the pinned official Woof CPU runtime."""
import argparse
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "content/narration"
OUTPUT = ROOT / "public/audio/narration"
REVISION = "be702960539777fc3f698e54335276a8391b00f9"
VOICE = "mira"
SEED = 231204
CHAPTERS = ("Observe", "Explain", "Worked examples", "Lab guide")
PINNED = {
    "woof_int8.npz": "d895fbbe84b8f4f461e3e94ab48b1164353b1988ce8d365f5aa8263d0de1203e",
    "underdog_woof/__init__.py": "aaacf02b28eabce10280a60c2699d4e40d4ca5aa22170d169b64943fee7849f7",
    "underdog_woof/runtime.py": "e22d1e2a92f4d28c3784abbb889d77609dcecd1856bf6e65f03432b803a8d220",
    "underdog_woof/textsplit.py": "f46ae52b24fae666ebe1dc55ebf644da757f238f1bb0408a3cc2dadb39eaf6e8",
    "underdog_woof/normalize.py": "f6d7c39ec8a58bb6ab1d36ee6ee0eae3c543aac8dddaa29f4065e72706c7c044",
    "underdog_woof/respell.py": "6bf6bd4760474b991230a523d3f17b423012646737000b8974bd257875308a71",
    "underdog_woof/respell.tsv": "4c700d4015390bb6e34c1f7362f87ea75acfb45144d2fbc45cf00d5739b66abc",
}


def chapter_source(source):
    blocks = source.read_text(encoding="utf-8").strip().removeprefix("## ").split("\n## ")
    for expected, block in zip(CHAPTERS, blocks, strict=True):
        title, *paragraphs = block.strip().split("\n\n")
        if title != expected or not paragraphs:
            raise ValueError(f"{source.name}: expected {expected} and its transcript paragraphs")
        yield title, paragraphs


def longest_pause(take, sample_rate):
    window = sample_rate // 50
    windows = take[: len(take) // window * window].reshape(-1, window)
    voiced = np.flatnonzero(np.mean(windows ** 2, axis=1) >= 0.005 ** 2)
    return float(np.max(np.diff(voiced))) / 50 if len(voiced) > 1 else float("inf")


def generate(source, model_dir):
    sys.path.insert(0, str(model_dir))
    from underdog_woof import Woof

    tts = Woof(weights=str(model_dir / "woof_int8.npz"), voice=VOICE, normalize=False)
    audio = []
    metadata = []
    offset = 0
    lesson_seed = SEED + int(source.stem[-3:].replace("-", "")) * 1000
    pause = np.zeros(int(tts.sr * 0.24), dtype=np.float32)

    for chapter_index, (title, paragraphs) in enumerate(chapter_source(source)):
        start = offset
        for paragraph_index, paragraph in enumerate(paragraphs):
            seed = lesson_seed + chapter_index * 100 + paragraph_index
            for retry in range(3):
                take = tts(paragraph, seed=seed + retry * 100_000)
                if longest_pause(take, tts.sr) < 1.5:
                    break
            else:
                raise ValueError(f"{source.name} {title} paragraph {paragraph_index + 1}: prolonged silence")
            seconds = take.size / tts.sr
            peak = float(np.max(np.abs(take)))
            if not 0.06 < peak < 4 or not 0.22 < seconds / len(paragraph.split()) < 0.95:
                raise ValueError(f"{source.name} {title} paragraph {paragraph_index + 1}: {seconds:.1f}s, peak {peak:.2f}")
            # Keep breaths and natural sentence pauses. Add only a short gap between paragraphs.
            audio.extend((take, pause))
            offset += take.size + pause.size
            print(f"{source.stem} {title} {paragraph_index + 1}: {seconds:.1f}s", flush=True)
        metadata.append({"start": round(start / tts.sr, 3), "end": round(offset / tts.sr, 3)})

    mix = np.concatenate(audio)
    mix *= 0.85 / max(0.85, np.max(np.abs(mix)))
    filename = f"atoms-matter-{source.stem}-Underdog-Woof.mp3"
    destination = OUTPUT / filename
    temporary = destination.with_suffix(".tmp")
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "f32le", "-ar", str(tts.sr), "-ac", "1", "-i", "pipe:0",
        "-c:a", "libmp3lame", "-b:a", "48k",
        "-metadata", f"title=Atoms & Matter {source.stem} | Underdog Woof",
        "-metadata", "artist=Underdog Woof",
        "-metadata", "comment=Noncommercial educational narration. Voice by Underdog Woof, https://underdog.ai",
        "-f", "mp3", str(temporary),
    ], input=mix.astype("<f4").tobytes(), check=True)
    media_duration = round(float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", temporary,
    ], text=True).strip()), 3)
    temporary.replace(destination)
    return source.stem, {
        "file": filename,
        "duration": media_duration,
        "sha256": sha256(destination.read_bytes()).hexdigest(),
        "sourceSha256": sha256(source.read_bytes()).hexdigest(),
        "chapters": metadata,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model-dir", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=2)
    parser.add_argument("--lesson", action="append", help="Regenerate only this lesson, for example lesson-1-1")
    arguments = parser.parse_args()
    model_dir = arguments.model_dir.resolve()
    if np.__version__ != "2.3.5":
        parser.error("Use NumPy 2.3.5.")
    for filename, digest in PINNED.items():
        if sha256((model_dir / filename).read_bytes()).hexdigest() != digest:
            parser.error(f"{filename} does not match revision {REVISION}")
    sources = sorted(SOURCE.glob("lesson-*.txt"))
    if arguments.lesson:
        sources = [path for path in sources if path.stem in arguments.lesson]
    if not sources:
        parser.error("No matching narration sources.")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    path = SOURCE / "manifest.json"
    with ProcessPoolExecutor(max_workers=arguments.jobs) as executor:
        tasks = [executor.submit(generate, source, model_dir) for source in sources]
        generated = dict(task.result() for task in tasks)
    manifest = json.loads(path.read_text()) if path.exists() else {}
    manifest.update(generated)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    temporary.replace(path)


if __name__ == "__main__":
    main()

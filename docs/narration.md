# Lesson narration

Every lesson has four chapters: Observe, Explain, Worked examples and Lab guide. The English scripts in `content/narration/lesson-*.txt` are both the words sent to the voice model and the full learner transcripts. They read examples and describe useful evidence in figures. End-of-lesson questions, solutions, the learner’s notes and interface labels stay out of the audio.

## Playback and offline use

Choose **Listen to lesson** to start the recording. Open the narration link in the stage rail to listen from the displayed stage. The link brings the controls into view while the active recording keeps its place. Opening the lesson or expanding its transcript makes no audio request. Use the native player to pause or resume and the chapter buttons to seek. Playback stays paused when a chapter is selected in a paused player. Leaving the lesson stops its audio. The course does not save a listening record.

If a file fails to load, the player announces the error and offers a retry. If the file has loaded its chapter information but playback has yet to start, the player keeps its native controls and offers Play or Retry audio.

The narration panel offers **Download lesson (HTML)** and **Download narration (MP3)** together. The standalone HTML includes the full transcript and identifies its matching MP3. Open that file in any local audio player.

## Voice and reproduction

[Voice by Underdog Woof](https://underdog.ai). These synthetic English recordings are for noncommercial education. Include the words “Underdog Woof” in the title or description wherever audio is shared, and retain the linked app credit. Commercial use requires a separate licence. See the official [Underdog Non-Commercial License 1.0](https://huggingface.co/LoyalAI/Underdog-Woof/resolve/be702960539777fc3f698e54335276a8391b00f9/LICENSE) and [NOTICE](https://huggingface.co/LoyalAI/Underdog-Woof/resolve/be702960539777fc3f698e54335276a8391b00f9/NOTICE). The repository distributes recordings and teaching text. It does not contain model code or weights.

Generation uses the publisher’s [official Hugging Face snapshot](https://huggingface.co/LoyalAI/Underdog-Woof/tree/be702960539777fc3f698e54335276a8391b00f9) of the NumPy CPU implementation. Download that exact snapshot outside the course checkout and review its licence. In a Python virtual environment with NumPy 2.3.5 and FFmpeg with libmp3lame and ffprobe, run:

```sh
python scripts/generate-narration.py --model-dir /path/to/pinned-woof-snapshot --jobs 4
```

The script verifies the weights and imported runtime files before executing them. It uses Mira, the official runtime’s default inference parameters, deterministic seeds per paragraph and no automatic text normalization. The generator retries long internal pauses with a fixed alternate seed. Write symbols, charges, shell lists, isotope numbers and units in their intended spoken form. All MP3s are 24 kHz mono at 48 kbps. Duration and chapter times are measured from the rendered audio. The checked-in manifest holds the SHA-256 of each script and recording. Bitwise regeneration can depend on the CPU, BLAS and FFmpeg build. Retain the bundled checksums for the released recordings.

Use `--lesson lesson-2-1` to rerender a changed script. Review the new output, including its beginning and end, transitions, numerals, and chemistry names. Use `npm run validate-content` to check all eight transcripts, chapter ranges and MP3 hashes before building.

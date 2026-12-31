# Script Learning Studio

A browser-based learning site for three writing systems in one connected flow:

1. Arabic
2. Korean Hangul
3. Russian Cyrillic

Each script includes the same two practice modes:

1. A timed matching game that connects symbols to English sound cues.
2. A tracing mode that uses the rendered glyph as the target, plus stroke-order animation and spoken letter names.

## Running it

Open [index.html](./index.html) in a modern browser.

There is no build step or dependency install required.

## What is included

- One connected landing flow for script selection, mode selection, match play, and tracing
- Arabic with 28 core letters
- Korean with 24 basic Hangul jamo
- Cyrillic with 33 Russian letters
- 60-second Quizlet-style match rounds with score, streak, accuracy, and local leaderboards
- Guided tracing of letters and whole words, with coverage tracking, Ctrl+Z, a stroke-order animation and numbered stroke map beside the board, and a note when the order or direction differs
- Browser speech playback per script when the local browser voices support it
- Local mastery tracking for traced characters

## Voice clips

Spoken letters and words come from the female and male clips in `assets/audio`, listed in `audio-manifest.js`. If a clip is missing, the app falls back to a device voice in the same language and otherwise stays silent. After changing a letter name, sound or word list, run `python tools/generate-voice-clips.py` (requires `pip install edge-tts`).

## Notes

- Stroke paths live in `stroke-data.js`, built by `tools/generate-strokes.py` from the order and direction written in `tools/stroke-paths.json` (letters) and `tools/stroke-words.json` (words). Tracing also uses them to require every stroke and dot, and to compare the pen's order and direction with the rules the build writes for each item.
- Numbered review sheets of every path are in `tools/stroke-sheets`.
- Stroke sources. They set the rules for each letter and for joining; no source gives pen paths for these exact words, and no native writer has reviewed them.
  - Arabic: Mamoun Sakkal, [Arabic Alphabet Chart (In Naskh Style)](https://www.sakkal.com/articles/sakkal_arabic_alphabet.pdf); Wightwick & Gaafar, *Mastering Arabic Script* (Palgrave, 2005). Bodies right to left, then dots. Words are drawn from Amiri with its stacked calligraphic joins turned off, as Sakkal's note on simplified fonts allows.
  - Korean: G. Shin, [Hangeul, Unit 2](https://unsw.edu.au/content/dam/pdfs/unsw-canberra/research/2022-10-korean-research-initiatives/2022-10-B1Unit02.pdf) (UNSW Canberra, 2008), for jamo order. That chart has no direction arrows, so direction follows the general left to right, top to bottom rules.
  - Russian: [BYU Script Tutorial](https://script.byu.edu/russian-handwriting/alphabet/letters) for cursive letters. Words use Marck Script (`tools/fonts`, SIL Open Font License), a font and not an official school hand. Where a letter's order varies (ж, ф, н, х), no order is flagged. The printed capitals in letter mode have no source, so only a mark drawn before its letter is flagged.
- The tracer is designed for recognition and early muscle memory rather than formal handwriting instruction.

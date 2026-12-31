# Supplied Bach Suite I Prelude: manual review

Source: `bach-cello-suite-1.pdf`, Joseph Malkin edition, pages 1–2.
SHA-256: `22a2cc961d84145ebbd8ecbe275ace1440632827e24467b59f739cae1ee6e542`.

The original `recognized/bach-cello-suite-1.mvt1.mxl` is retained unchanged.
It contains 39 measures rather than the 42 printed measures. Its recognition
log records a PartwiseBuilder exception while exporting the Prelude.

Review findings (numbers refer to the printed sequence, not the damaged file):

- Measure 18 was absent, shifting subsequent displayed measure numbers.
- The descent at the end of measure 19 was read as C2 instead of D2.
- Measure 29's opening eighth/sixteenth figure was duplicated and misread.
- Measures 33–36 lost notes in the repeated A-string passage. Ordinary
  sixteenths here are neither grace notes nor triplets.
- Measure 38 acquired a spurious quarter-note D3 after its 16 sixteenths.
- Measures 41–42, including the final G2–B3–G4 whole-note chord, were absent.

`tools/build_bach_prelude.py` contains the complete human-readable pitch/rhythm
transcription checked against enlarged images of both pages. It builds
`corrected/bach-suite-1-prelude.musicxml`: 42 four-beat measures and 657 written
notes, including the three simultaneous notes in the final chord. The tied D4
in measure 22 is retained. Printed dynamic levels and quarter-note = 96 are
included. Slurs, fingerings, detailed expressive shaping, and performance
lengths for fermatas/rallentando are not reconstructed in this pitch/rhythm
edition; the original PDF remains the reference for those details.

The library and cached PDF import routes use this edition only when the source
hash matches. Other movements and the user's browser projects are not modified.
Open **Open recognized Bach PDF → Prelude** to load it. Save existing edits first.

Validation: all measures occupy exactly four beats; all pitches, onsets,
durations, and ties survive MusicXML export/reimport; all 42 measures render;
the final chord is scheduled; the full audio export renders to 105 seconds at
the printed tempo (without added fermata holds or rallentando). Checks are in
`tests/reviewed_prelude.py` and `tests/test_reviewed_edition.py`.

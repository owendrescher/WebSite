# Score Studio

Local sheet-music recognition, editable page notation, oscillator playback, and game soundtrack export. No frontend build, paid API, instrument downloads, or cloud upload.

## Start

Double-click **Start Studio.cmd**, then use **Open recognized Bach PDF**. The launcher starts the local service in the background and opens **http://127.0.0.1:8765**. It reuses an already running studio.

On this machine, Audiveris 5.11.0 and its Java runtime are installed in `.runtime/audiveris`, compatible English OCR data is installed in Audiveris's user configuration, and the Ogg encoder is installed in `.runtime/audio-tools`. Python 3.11 is already installed. These large runtime files are excluded from Git.

`index.html` can still be opened directly for editing, MusicXML/JSON import, tone playback, and WAV export. Scanned PDF/image recognition, MXL import, the recognized Bach library, and Ogg encoding use the local service.

## Your Bach PDF

The supplied `bach-cello-suite-1.pdf` contains **Suite I**, not Suite III. All six pages were processed into seven selectable movements: Prelude, Allemande, Courante, Sarabande, Minuetto I, Minuetto II, and Gigue. Original Audiveris transcriptions are in `recognized/`.

The printed names and metronome markings were checked visually against this exact PDF. `score-metadata.json` records those corrections and the source SHA-256; they are applied only to the matching source, not arbitrary uploads. Prelude is quarter = 96, Allemande quarter = 72, Courante quarter = 100, Sarabande eighth = 88, Minuetto I quarter = 104, and Gigue dotted quarter = 104. Minuetto II has “Un poco più mosso” with no numeric metronome marking, so it retains the editable default tempo and an explicit warning.

This is an automated note transcription, not a note-by-note verified edition. Audiveris reported measure-export warnings in Prelude and Sarabande. Compare against the original, particularly incomplete/overfull measures marked for review. Slurs, ornaments, and editorial fingerings are not reproduced.

## Editing and playback

The window has four areas and does not scroll as a page:

- **Header:** the score's title, its size, the movement selector (when there are several), and file actions.
- **Toolbar:** play/stop, the part, Solo, Follow, Show scan, Print part, undo/redo, and **Review notes**. That button lists what recognition could not settle, so the status line stays one sentence; click the status line to read a long message in full.
- **Library (left, ☰):** imports and recognition progress, opening files, the overall sound, and audio export.
- **Edit panel (right):** the selected note, tools to add notes, rests, measures, dynamics and marks, this part's tone and transposition, measure settings, and every note property. Its sections fold and stay as you leave them.

Note input (N, or **✎ Note input**) sits in a dock under the score. Its on-screen piano appears while note input is on, or when you click **🎹 Piano**. On smaller windows the library and edit panel open as drawers over the score, and showing the scan folds the library away to make room.

- Music is laid out in pages with several measures per system, clefs, key signatures, accidentals, rests, dots, ties, and beams. Eighth, sixteenth, and 32nd notes get one, two, and three beams. Mixed rhythms use partial beams. Imported groups are retained; new notes group by beat, including compound meter.
- **Drag vertically** to move a note by diatonic staff steps, retaining its accidental. **Shift-drag horizontally** to change its onset, snapped to 32nd-note increments, including across measures on the same system. This does not move surrounding notes. Rests support timing drags.
- Click a note for exact pitch, accidental, duration, articulation, velocity, tie, and beaming controls. Arrow keys transpose by semitone. Meter edits recalculate automatic beams. “Regroup measure by beat” clears imported/manual beam grouping.
- **Ctrl+Z** undoes; **Ctrl+Shift+Z** or **Ctrl+Y** redoes. Buttons provide the same actions. Up to 60 edit snapshots are kept for the current session. Native text-field undo remains available while typing.
- **Space** toggles playback. A moving green line follows musical time through the score, including tempo changes and repeats. Turn off “Follow playback” to prevent automatic scrolling.
- Square, triangle, sine, and sawtooth tones are synthesized locally. Tempo in the sidebar is quarter-note BPM; the printed metronome marking retains its original beat unit. Editing tempo scales imported tempo changes proportionally.
- Live playback and audio exports share `synth.js`: high-note gain falls gradually above E5, a gentle low-pass filter reduces upper harmonics, and short fades soften attacks/releases. A compressor and output headroom reduce clipping in dense chords. Pitch and notated timing are unchanged; triangle retains its character while becoming quieter in the upper register.
- Choose a Part in the toolbar, then set its **Tone** under *This part's sound* in the edit panel. Each part can use square, triangle, sine, sawtooth, or the sidebar's default tone. Assignments apply to live playback and WAV/Ogg exports, support Undo, and survive saved projects and MusicXML round trips. The movement selector is in the header.
- Pickups and complementary shortened measures at repeats or the end play only their written durations. Detection also finds internal pickups, including a 0.75-beat pickup paired with a 3.25-beat closing bar in 4/4. Each section can have a different pickup length. Internal matches must fit the meter, agree across parts, and stay within repeat/double-bar boundaries; unmatched incomplete measures remain flagged for review. Consecutive backward-only repeats return to the start of their own section. Use **Length · all parts** (edit panel, Measure) to mark an intentional short measure, force a full measure when OCR/inference is wrong, or make a bar a **free-length cadenza**.
- Imported dynamic markings follow their beat offsets and staff scope. Paired crescendo/diminuendo hairpins interpolate note velocities across measures; an explicit ending dynamic sets the target, otherwise the ramp changes velocity by 24. These are per-note changes, not continuous swells within a sustained note. Sforzando-style markings affect their attack. Individual velocity edits override imported levels, and exported audio uses the same values as live playback.
- Switching movements preserves edits. Browser storage restores the latest working score and movement collection; save JSON projects for durable copies. Reopening the recognized Bach library explicitly reloads the original transcription.

## Export for games

Choose the format in **Export soundtrack**, then download this movement or **All movements · ZIP**. The ZIP contains one numbered, named file per movement. Export renders faster than real-time and uses the edited notes, tempo, tone, dynamics, and volume, including written repeats. The metronome, Solo preview, and infinite Loop option are excluded. One movement is limited to 15 minutes; audio is mono at 44.1 kHz.

- **Ogg Vorbis** is the default compact soundtrack format. [Godot's audio import guide](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_audio_samples.html) recommends it for music.
- **WAV** provides a 16-bit PCM lossless master for editing or importing into an engine that handles its own compression. It also works without the local server.

Files span exactly the rendered movement length without extra leading silence. Musical endings are not automatically rewritten for seamless loops; set loop regions or edit the score as needed in your game engine.

**Export MusicXML** exports the selected movement's notation, including beams and metronome units. **Save project** saves that movement as editable JSON.

## Recognition and limitations

Upload PDF, PNG, JPEG, TIFF, BMP, MusicXML, MXL, or JSON. Scan uploads are capped at 200 MB. Large orchestral PDFs can take substantially longer than a few minutes. Recognition runs in the background with persistent progress and no total duration cutoff. Recognized multi-movement documents produce a movement selector. Repeated uploads are cached by content hash and resolution in `.runtime/cache`; original uploads and checkpoints remain in `.runtime/jobs`.

MusicXML metronome elements and playback tempo instructions are read directly. Explicit quarter-note tempo text is a fallback. Audiveris reads printed text and symbols, but OCR can still confuse beat units, numbers, or titles. Generic movement names are derived from recognizable headings, with “Movement N” used when no reliable title is found.

Supports partwise MusicXML, multiple parts/voices, chords, rests, fractional/tuplet durations, bass/treble/alto/tenor clefs, meter/key changes, explicit and inferred pickups/short measures, tempo changes, dynamics, accents, staccato, tenuto, ties, and simple repeats. Repeat order follows the first part; parts align by measure index.

Recognized time signatures and changes are shared with parts that omit their own meter; symbolic common/cut time is supported. If the opening signature is absent, 4/4 is explicitly labelled as an unconfirmed placeholder. Select a meter and click **Apply meter to movement** to correct every measure/part with Undo support. This deliberately replaces any meter changes in that movement.

For single-movement text-bearing PDFs, `meter_recovery.py` can recover a missing signature from matching stacked numerator/denominator digits at the same horizontal position on two staves. It does not guess from measure duration or override existing MusicXML signatures. Ambiguous text, scanned images, and multiple-movement PDFs retain the review workflow. The supplied Chopin Nocturne omitted every time signature in its engine export; its saved result/cache has been repaired to the source PDF's 12/8 using `tools/repair_meter.py`, with the prior result retained as a backup. Reopen the saved import to load that repair, or use the movement-wide meter control to preserve current edits.

Piano parts display as a connected grand staff with separate clefs and aligned note positions. Both hands remain one instrument for playback and tone selection. Staff assignments, voices, and per-staff clefs survive MusicXML export; the playback cursor spans both staves. Select a note to edit its staff's clef, with Undo support. Older saved projects did not retain separate clefs: save your edits before refreshing, then reopen the original saved import to recover its clefs, or correct each staff manually. Recognition does not need to run again. `python tests/piano_staves.py` checks the saved Rondo alla Turca, including 1,450 notes, round-trip fidelity, bass-note dragging, clef editing, Undo, and playback.

Grace notes are preserved from MusicXML, drawn smaller, and contribute zero metrical beats. Playback borrows up to 30% of the following same-voice note (about 60 ms per grace note) for their lead-in, including at the beginning of a piece; it never lengthens the measure. Trills alternate the written pitch and diatonic upper neighbor about every 90 ms within the written duration, honoring the key, measure accidentals, and an explicit trill accidental. This is a simple playback interpretation rather than a historical performance model. Grace notes without a following same-voice note are retained visually but not sounded. Live playback and audio export share these rules. Use Grace note (no beats) or Trill in the note editor to correct recognition, with Undo. Smaller cue notes are not automatically treated as grace notes. Reopen original saved imports to recover ornaments omitted by older app versions; preserve edited projects before doing so. Transposing instruments are notated at written pitch and play at sounding pitch: set **Sounds** under *This part's sound* in the edit panel (B♭, A, E♭, F, D, octave) if recognition did not read it. Octave-transposing clefs, alternate endings, nested repeats, D.C./D.S./coda, fermatas, ornaments other than trills, and unclosed dynamic hairpins need manual adjustment. Mid-measure clef changes currently use the last clef for that measure's display; sounding pitches remain those in MusicXML. Triplets retain their written note values and 3:2 ratio through MusicXML import/export, display numbered brackets, and play at exact fractional durations. Use Triplet (3 in 2) alongside Duration to create or edit them; Undo is supported. Nested tuplets and groups crossing barlines still need notation review. The layout is an editable approximation, not lossless preservation of the source page.

Adding notes appends to a voice. Duration edits shift later notes in that voice. Deletion leaves surrounding timing intact. Empty measures retain their meter duration; overfull measures expand with a review indicator. MusicXML export flattens staves and quantizes durations to 1/10080 of a quarter note. Keep the original source and save JSON for exact internal timing.

## Composing a new score

**✎ Compose a new score** (or **New score**) opens a setup dialog: title, composer, instruments (melody, piano, violin, flute, guitar, viola, cello, bass, string quartet, SATB…), key, time signature, tempo, measure count and pickup. Every bar starts as a full-bar rest.

Turn on **Note input** (or press **N**) and type: letters **A–G** add a note at the blue cursor, **Shift+letter** adds a chord tone, **0** or **R** a rest. Number keys choose the length (**7** whole … **5** quarter, **4** eighth … **2** 32nd), **.** dots, **Ctrl+3** triplets, **+** ties. **↑/↓** move a semitone, **Ctrl+↑/↓** an octave, **←/→** move the cursor, **Backspace** removes, **S** switches staff, **Esc** leaves input. The on-screen keyboard enters notes too. Notes that cross a barline are split and tied; typing past the last bar adds a measure. Everything else in the editor (dynamics, tempo, repeats, playback, export) works on composed scores.

## Large orchestral scores

Recognition reads up to four pages at once, so a long score takes a fraction of the time it used to (a 14-page score went from about 37 to 12 minutes).

The engine names parts after whatever text it read and starts new parts page by page, so a full score used to arrive as hundreds of fragments. `instrument_assembly.py` rebuilds it from the page geometry in the checkpoint:

- every staff on every page is matched to the fullest system using its printed label (Italian, German, French or English names and abbreviations, tolerant of OCR errors such as “Tromhoni” or “Viollni”), its clef and its position in standard score order;
- a name that breaks score order is rejected; an unlabeled staff is identified by order, clef and bracket group (so the string group is always Violin I, Violin II, Viola, Cello, Double Bass, top to bottom);
- a printed system the engine split in two (winds / timpani and strings) is rejoined so all instruments share the same bars;
- printed keys set the transposition (“Clarinetti (B)” → B♭, “Corni (D)”, “Trombe (D)”; piccolo, double bass and contrabassoon by octave). When the key is not legible it is assumed and flagged;
- every recognized note is placed; staves that match no instrument stay visible in “Unplaced staves (review)” parts.

The review notice lists each instrument identified only by order and clef, placed by position, or with an assumed transposition. **▤ Show scan** opens the original page holding the selected measure beside the notation (it follows the selection; arrows turn pages). Imports finished before this existed can be rebuilt with **Rebuild with current processing** in the recognition panel, without recognizing again (earlier saved edits to that import are set aside in its folder, not deleted).

Limits: one-line percussion staves (triangle, cymbals, bass drum…) are not detected by the engine and are missing. Pitches and rhythms are only as good as the engine's reading of the scan; overfull bars are marked for review.

## Cadenzas, garbled bars and empty parts

After recognition the pipeline checks every bar against the engine's own page geometry (`bar_rebuild.py`):

- **What counts as garbled:** far fewer notes were exported than noteheads were seen, or a voice still runs well past the time signature after rhythm repair.
- **How it is rebuilt:** straight from the noteheads, using the stems, beams (a beam detected twice counts once), flags, dots, accidentals, tuplet brackets and clefs printed inside the bar. When recognition ran twice (for example the small-note pass and its fallback), the pass that saw the most heads in that bar is used.
- **When the rebuild is kept:**
  - The rebuilt bar fills the time signature, if necessary by splitting a staff into two voices by stem direction.
  - Or it is a cadenza: mostly cue-size notes running past the bar line. Such a bar is marked **free length**. It shows a small "cadenza · free length" label instead of a review notice and plays all its notes.
- **Otherwise:** the export is kept and the bar stays marked for review. This also happens when rebuilding an overfull bar would leave fewer noteheads than the engine exported, which usually means a courtesy clef or other symbol was read as notes.

**Stray systems:** the engine sometimes reads a cadenza printed on two cue-size staves as two extra one-staff parts. `part_cleanup.py` folds such a system back into the main part where that part is silent.

**Empty parts:** parts without a single pitched note are removed. The app also hides them when opening older recognised imports; a score you write yourself keeps its empty parts.

**Known gap:** 8va lines are not applied to playback anywhere in the app yet.

**Misread time signatures:** when nearly every bar under a time signature holds the same number of beats and that number differs from the signature, the signature is corrected (`meter_recovery.correct_meter`). If the PDF prints a matching meter, the printed form is used: Can-can's 1/2 rather than 2/4. A review note names the change.

**Untimed bars:** when the engine writes a bar with zero divisions, the bar keeps its notes, and their lengths come from the printed note shapes, dots and tuplets.

**Pages the engine cannot finish:** if one or two pages of a long score still fail after the one-page-at-a-time retry, they are left out so the rest of the score can still be assembled. A review note names them, and the saved checkpoint is kept beside the score as `*.before-skipping-pages.omr`.

Review notes give bar numbers as the studio shows them, counted from the first bar. They are not the engine's printed numbers.

## Recording into the score (🎤 Record)

Sing, whistle or play an instrument into the microphone, and the take becomes notes you can place in the score.

1. **🎤 Record** in the toolbar. Choose the source (**Voice**, **Whistle** or **Instrument**) and the timing:
   - **With the score:** a one- or two-bar count-in at the tempo of the bar you start from, and optionally the score playing along. The metronome is **visual**: a large count-in number, then the beats of the bar lighting up in turn, with the downbeat in red and the current bar number. No click reaches the microphone.
   - **Free:** no beat; the tempo is worked out from the rhythm you recorded.
2. A live readout shows the level, the pitch you are on (in cents), and how loud the background is.
3. When you stop, the preview shows the result two ways. You can show both or either one:
   - the **pitch graph**: the detected pitch (grey dots) and the notes it becomes (green);
   - the **sheet music**: the bars exactly as they will be inserted, in the destination's clef, key and time signature, ties and rests included.

   Every change updates the preview immediately:
   - **Snap rhythm to** quarter, eighth, sixteenth or 32nd notes, with or without **Triplets**.
   - **Pitch:** nearest semitone, or **Quarter tones**.
   - **Tempo:** with ÷2 and ×2 for when the estimate is off by an octave.
   - **Noise filter:** Light (quiet room, soft playing), Normal, or Strong (noisy room).
   - **▶ Recording**, **▶ Notes** and **▶ Both** compare the take with its transcription.
4. **Insert into score**, into this part or a new part ("Voice (sung)", "Whistle" or "Recorded instrument"), starting at any bar:
   - Notes split at bar lines with ties, and gaps become rests.
   - If the bars already hold notes, the take goes into a free voice so nothing is overwritten.
   - Undo removes the whole insert.

**Background noise.** Several things keep the background out of the notes:
- the browser's echo cancellation (and its noise suppression, for voice);
- a frequency band suited to the source;
- subtraction of the background, learnt from the count-in (or the quiet moments of a free take) and kept up to date during the take, so a fan, traffic or a TV that starts halfway is removed too;
- a test that a sound is clearly pitched, plus a tonality test that rejects claps, knocks and breath noise;
- a loudness gate that needs a clear rise to start a note and a clear fall to end it, so notes don't break into fragments;
- a foreground test: notes far quieter than your own, such as someone talking or a distant instrument, are dropped;
- smoothing, and a minimum note length.

The noise filter setting scales all of these. If the score plays along through speakers, headphones still help most.

**Keeping the take.** With **Keep the recording with the score** on, the audio is stored in this browser and plays in time with the score from its bar. Under **Recordings** in the edit panel you can switch it on or off, move it to another bar, change its volume, download it as WAV or remove it. **Save project** writes the audio into the project file, so the recordings open with it on another computer.

**Quarter tones.** The whole app supports quarter tones:
- Notes can carry ±¼ and ±¾-tone accidentals: in the note editor, in the quick Accidental menu, and from recordings in quarter-tone mode.
- They draw as one-stroke and three-stroke sharps and mirrored flats.
- Notes above or below the staff get ledger lines everywhere in the app.
- They play at their true pitch, and they import and export as MusicXML `<alter>` ±0.5 or ±1.5 with matching accidentals.

## Printing a part

Choose the instrument in **Part**, then **🖨 Print part**. The part is laid out on its own pages with the instrument name, real bar numbers and, by default, runs of empty bars combined into numbered multi-bar rests. Print it or save it as PDF from the print dialog, or download that part alone as MusicXML. Parts print at written pitch, as players read them.

## Setup on another machine

Install Python 3.10+ and [Audiveris](https://github.com/Audiveris/audiveris/releases). Put its native executable at `.runtime/audiveris/Audiveris/Audiveris.exe` or set `AUDIVERIS_PATH`. Install English data from [Tesseract's full tessdata repository](https://github.com/tesseract-ocr/tessdata/blob/main/eng.traineddata) in Audiveris's configured tessdata folder; `tessdata_fast` lacks the legacy OCR components this release uses.

```powershell
$env:PIP_USER = '0'
python -m pip install --target .runtime/audio-tools soundfile
python server.py
```

For a Java-only installation, `AUDIVERIS_COMMAND` can be a JSON argv array of the documented Java invocation. The adapter uses Audiveris's [batch transcription/export CLI](https://audiveris.github.io/audiveris/_pages/guides/advanced/cli/). Do not point `AUDIVERIS_PATH` at a batch script. This service binds localhost and is not designed for public hosting.

## Development and verification

Long PDF/image imports run as persistent background jobs. The recognition panel shows completed pages, the current stage, Pause/Resume, logs, and Open score when finished. Refreshing or closing the browser does not stop recognition. Keep the computer awake. Jobs and original uploads are retained under `.runtime/jobs`; completed transcriptions are cached. There is no total 15-minute recognition cutoff. A 15-minute period without any engine log output stops a stalled process and keeps its checkpoint. A failed import never deletes a live engine's temporary log. Pause takes effect at a page boundary. Resuming after a crash uses the last saved page checkpoint.

PDF uploads remain limited to 25 MB; expanded MusicXML supports 128 MB, 512 parts, and 250,000 notes. The editor still shows one selected part at a time; playback includes every part unless Solo is enabled. Very large projects can exceed browser storage: use Save project to retain edits. Audio export remains limited to 15 minutes per movement.

The bundled Audiveris 5.11.0 has a reproducible `StemBuilder.getLength` missing-profile crash on page 3 of the supplied Night on the Bare Mountain PDF. A local conservative guard uses the nearest already-computed stricter profile, or zero when none exists. The original vendor jar is unchanged; `server.py` loads the generated overlay from `.runtime/engine-patch`. Patch source: `tools/PatchStemBuilder.java`; rebuild with `tools/build-engine-patch.ps1` using the project-local JDK. Based on [Audiveris's AGPL-3.0 source](https://github.com/Audiveris/audiveris/blob/5.11.0/app/src/main/java/org/audiveris/omr/sheet/stem/StemBuilder.java). This prevents that crash, but does not guarantee accurate recognition. The 300-DPI three-page test exports MusicXML; the 450-DPI test encounters a separate rhythm-engine failure. Measure-export errors are surfaced as review warnings, not hidden. Full orchestral transcription still requires comparison with the original.

`tools/recover_import.py` can copy a retained legacy `.omr` checkpoint and relink its source PDF into persistent storage. It leaves the original checkpoint untouched.

For the supplied orchestral PDF, `tools/patch_orchestra.py` compiles three additional local Audiveris 5.11.0 fixes from its AGPL source: restrict ending-bar searches to the relevant staff and deduplicate ending legs, guard an absent side-stem set, and skip missing measures during voice refinement with a review warning. All 14 previously crashing music pages passed the full checkpoint retry; the final instrument-list page is excluded by the engine. These guards prevent crashes, but do not repair missing or misread notation.

The raw export contains 1,076 fragmented parts and exceeds the editor's XML size limit. `orchestra_recovery.py` recovers oversized generated MXL exports into explicitly named **review tracks (mixed instruments)**. It packs nonoverlapping fragment ranges, aligns repeated measure numbers by occurrence, restores inherited notation attributes, preserves source voice identities, and checks that every recognized pitched/unpitched note is retained. It does **not** infer the original instrument assignments. The tested recovery has 105 tracks, 561 measure positions, and 32,501 recognized pitched/unpitched notes; missing measures and export warnings still require review. The raw `.mxl` and original checkpoint are retained. `tools/adopt_repaired_import.py` publishes a verified offline repair without repeating recognition.

Unpitched percussion is currently imported as rests; pitched percussion uses the same simple tones as other parts. Full percussion synthesis is not implemented. Large edited scores may exceed browser storage; a persistent notice asks you to Save project. JSON/MusicXML project imports support 128 MB so saved large projects can be reopened.

- `music.js`: model, beaming, MusicXML, tempo maps, and playback timelines.
- `notation.js`: page layout, note geometry, stems, beams, and playback-line positions.
- `app.js`: interaction, drag editing, undo/redo, movement management, and live playback.
- `audio-export.js`: offline tone rendering, WAV encoding, and ZIP packaging.
- `synth.js`: shared live/offline tone shaping and mix dynamics.
- `server.py` / `recognition.py`: Audiveris integration, metadata recovery, local caching, and Ogg encoding.

```powershell
python -m unittest discover -s tests -p "test_*.py"
python tests/e2e.py
```

The browser workflow suite uses the existing Edge installation and Playwright from `.runtime/test-tools`. Model/MusicXML tests can also be opened from `tests/browser.html` or run with `node tests/music.test.js` (XML checks require a browser). `node tests/pitch-detect.test.js` checks microphone transcription with generated sound: a sung scale in hiss and mains hum, a background that gets louder halfway, claps, a quieter second voice, a long held note, whistling, a bass line, quarter tones, repeated notes, background-only takes, tempo estimation and bar layout. `tests/mic_record.py` drives the whole Record workflow in Edge with a generated melody as the microphone. The end-to-end suite checks real dragging, keyboard undo/redo, the moving cursor, movement names and tempo units, persisted edits, downloadable WAV/Ogg, and valid per-movement ZIP files.

Reexamine · grace notes (in Saved import) makes a separate recognition job from the retained source, at least 450 DPI for PDFs, with Audiveris smallHeads and smallBeams enabled. It does not reuse the original checkpoint or overwrite the working score. Open the reexamined result after processing completes; recognition may still miss ornaments or introduce other errors. Resolution affects PDF rasterization; raster images retain their original pixels. The original import remains available for comparison.

Delete score removes the current working score/movement from the browser collection and supports Undo. Delete saved score removes the selected import from the saved list, retaining its files for restoration; Restore deleted score restores the last deletion, including after a tab refresh. Active imports must finish pausing before deletion. Re-uploading the same original source also restores its archived import. This is reversible removal, not disk-space cleanup.


Multi-note grace repair: the MusicXML importer now checks complete beamed ornament groups against source horizontal positions and the other staff. Three-note slurred groups that exactly explain an overfull measure and have only matching forward gaps in the other voices are collapsed to zero beats across the part. Ambiguous cases remain unchanged and recovered groups carry a review warning. The saved Rondo reexamination recovers 13 additional groups (39 notes), bringing imported grace notes from 37 to 76. Reopen that saved import to apply this parser repair; no engine rerun is necessary. To retain existing edits, select a note and use Make beamed group grace notes; Undo restores the group and its timing. Grace groups display small connecting beams. Tests: python tests/grace_groups.py.


The supplied Bach Suite I Prelude now uses a separate manually reviewed 42-measure pitch/rhythm edition. The original OMR omitted measure 18, damaged the later repeated-string passage, and lost the ending. Open recognized Bach PDF loads the correction; existing browser edits are preserved until you explicitly reopen it. See corrected/PRELUDE-REVIEW.md for the source scope, findings, and validation. The original recognition files remain intact.


Logical voice timing: an imported voice whose notes/rests (counting a chord once) exactly fill the meter but extend past its end because of gaps is repacked sequentially from beat zero. Pitch, durations, real rests, chord simultaneity, partial-voice offsets and overlapping polyphony are preserved. Horizontal positions are not used by this timing repair. Repair timing gaps applies the same check to existing working projects, with Undo. Separate scan-verified corrections restore grace groups and main chords in measures 4 and 6 of the supplied Schubert Moments Musicaux PDF; they apply only to its exact source hash. Other recognition errors remain for review.

Click a printed time signature (or focus it and press Enter) to edit its numerator and denominator. Supported meters include 1/2; the denominator is a whole/half/quarter/eighth/sixteenth/32nd note value. Changes apply across all parts until the next existing meter change, preserve note data, and support Undo. Text-bearing PDFs using SMuFL time-signature digits (including the supplied Can-Can's 1/2) now support the same two-staff meter fallback as ordinary printed numerals. Tests: python tests/click_meter.py and python -m unittest discover -s tests -p test_meter_recovery.py.
Toolbar expression tools: Insert measure inserts a blank before the active measure across all parts, with Undo. Fermata toggles the selected notes; playback holds their written span twice as long, synchronizing all parts. Text / tempo adds a direction at the selected note; clicking rendered text edits it. All imported MusicXML words are retained and exported, including unknown instructions. Rit./ritardando/rallentando and accel./accelerando approximate a 30% tempo change over the remainder of the measure (1/8-quarter-beat playback steps), retaining the resulting tempo until another change. A tempo restores the main score tempo. These are playback conventions, not exact inferred performance instructions. Fermata and text round-trip through MusicXML and affect live and exported audio through the shared timeline.
New recognition jobs now enable Audiveris smallHeads and smallBeams just like reexamination. Existing cached imports are preserved: use Reexamine for those. This improves grace-note detection but cannot guarantee every ornament or text symbol is recognized. Text preservation covers words emitted by recognition; it cannot recover words the OCR omitted. Tests: tests/expression_insert.py, tests/ornaments.py, tests/test_reexamine.py.

## Recognition speed

Scanned scores are recognized several pages at a time in one engine run. Pages are analysed in parallel and then finished strictly in page order, so instruments connect across pages exactly as in a one-page-at-a-time run (verified identical output on a 9-page piano score). The number of pages in flight is set from installed memory and processor count: 4 at 300 DPI on a 16 GB, 8-thread machine, 2 at 450 DPI, 1 at 600 DPI. The engine gets about 60% of installed RAM. Progress shows "Analysing pages in parallel" and then "Finishing pages in order".

- A page that fails while others run alongside it is retried automatically in a one-page-at-a-time pass; only pages that still fail are reported. Like Resume, that retry recognizes the page without its neighbours in memory, so check its instrument assignment.
- When small-note (grace-note) detection damages measures, the whole score is recognized again without it, as before, but now with pages in parallel. Reprocessing only the damaged pages was tried and rejected: a page recognized on its own loses its link to the previous page, and its staves were attached to new, wrong instruments (verified on FIGARO and Liebestraum).
- Per-step time limits scale with resolution and parallel load (10 minutes at 300 DPI on one page, up to 60 minutes). A run is stopped as stalled only when it writes no log output and uses no processor time for 15 minutes.
- Pause takes effect when the next page has been saved. While pages are still being analysed in parallel, that can take until the analysis phase ends.
- Scan uploads may be up to 200 MB; saved edits up to 64 MB.

Parallel pages need two local engine guards built by `tools/build-engine-patch.ps1` (source: `tools/PatchParallelStubs.java`): a fix for an Audiveris 5.11.0 race in which saving one finished page briefly removed the settings of pages still being processed, and a bounded page pool (Audiveris otherwise starts every page at once). Without that patch, or with `AUDIVERIS_PATH`/`AUDIVERIS_COMMAND`, pages are processed one at a time.

If the launcher reports that port 8765 is already in use, it names the program holding it; close that program and start the studio again. `STUDIO_PORT` runs the server on another port for testing.

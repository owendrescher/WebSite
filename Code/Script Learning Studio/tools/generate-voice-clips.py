"""Regenerate the bundled voice clips and audio-manifest.js.

Run this after changing a letter's name or sound, the word lists, or the words to trace:
    pip install edge-tts
    python tools/generate-voice-clips.py

Existing clips are reused, and clips nothing refers to any more are deleted.
"""
import asyncio
import hashlib
import json
import pathlib
import re
import unicodedata

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICES = {
    "arabic": ("arabic-data.js", {"female": "ar-SA-ZariyahNeural", "male": "ar-SA-HamedNeural"}),
    "korean": ("korean-data.js", {"female": "ko-KR-SunHiNeural", "male": "ko-KR-HyunsuMultilingualNeural"}),
    "cyrillic": ("cyrillic-data.js", {"female": "ru-RU-SvetlanaNeural", "male": "ru-RU-DmitryNeural"}),
}
RATE = "-12%"
CONCURRENCY = 3


def spoken_texts(source, script):
    texts = [item["word"] for item in json.loads((ROOT / "tools/stroke-words.json").read_text(encoding="utf-8"))[script]]
    # Matches runtime.getSpokenName: a one-character native name is read as its speechText.
    for name, speech in re.findall(r'nativeName: "([^"]+)"[^}]*?speechText: "([^"]+)"', source):
        texts.append(name if len(name) > 1 else speech)
    words_block = source[: source.index("([symbol, pronunciation, translation]")]
    texts += re.findall(r'\["([^"]+)",\s*"[^"]*",\s*"[^"]*"\]', words_block)
    return sorted({unicodedata.normalize("NFC", text) for text in texts})


async def synthesize(semaphore, text, voice, path):
    async with semaphore:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voice, rate=RATE).save(str(path))
                if path.stat().st_size > 500:
                    return
            except Exception as error:
                print(f"retry {attempt + 1} for {text}: {error}")
            await asyncio.sleep(1 + attempt)
        path.unlink(missing_ok=True)
        print(f"FAILED: {text}")


async def main():
    semaphore = asyncio.Semaphore(CONCURRENCY)
    manifest = {}
    jobs = []
    for script, (data_file, voices) in VOICES.items():
        texts = spoken_texts((ROOT / data_file).read_text(encoding="utf-8"), script)
        names = {text: hashlib.sha1(text.encode("utf-8")).hexdigest()[:12] + ".mp3" for text in texts}
        manifest[script] = names
        for gender, voice in voices.items():
            folder = ROOT / "assets" / "audio" / script / gender
            folder.mkdir(parents=True, exist_ok=True)
            for text, name in names.items():
                path = folder / name
                if not (path.exists() and path.stat().st_size > 500):
                    jobs.append(synthesize(semaphore, text, voice, path))
            for stale in {p.name for p in folder.glob("*.mp3")} - set(names.values()):
                (folder / stale).unlink()
    await asyncio.gather(*jobs)
    # A text stays listed only if every voice has its clip, so switching voice can't hit a gap.
    for script, names in manifest.items():
        for text, name in list(names.items()):
            if not all((ROOT / "assets" / "audio" / script / gender / name).exists() for gender in VOICES[script][1]):
                print(f"MISSING: {script} {text}")
                del names[text]
    body = json.dumps(manifest, ensure_ascii=False, indent=0, sort_keys=True)
    (ROOT / "audio-manifest.js").write_text(f"window.ScriptLearningVoiceClips = {body};\n", encoding="utf-8")
    print({script: len(names) for script, names in manifest.items()})


asyncio.run(main())

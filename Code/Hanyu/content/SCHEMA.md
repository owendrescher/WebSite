# Curriculum content schema

Each file in `content/` is a classic script (no modules) that registers one or more
stages with the global `HY.stage(...)`. Files are loaded by `index.html` in order.

```js
HY.stage({
  id: "s1",                 // unique, short
  n: 1,                     // order on the path (0–6); character track uses n: "C"
  title: "Survival",        // English
  zh: "入门",               // 2-char Chinese label
  band: "HSK 1",            // level label shown on the path
  hours: "60–90 h",         // rough study-time estimate for the stage
  goal: "One sentence: what you can do after this stage.",
  lessons: [ /* Lesson objects, in teaching order */ ]
});
```

## Lesson

```js
{
  id: "s1-shi",                     // unique across the whole app: "<stageId>-<slug>"
  title: "是 links nouns",          // short (≤ 32 chars)
  kind: "grammar",                  // grammar | sound | vocab | skill | culture | chars
  summary: "One line, ≤ 90 chars.",
  vocab: ["是", "老师", "学生"],    // words added to spaced-repetition review on completion.
                                    // Plain strings are looked up in the HSK word list.
                                    // Words that may not be there: ["词", "cí", "word"].
  slides: [ /* 3–6 Slide objects */ ],
  quiz:   [ /* 3–5 Quiz objects */ ]
}
```

## Slides — every slide must fit on one screen without scrolling

Keep `body` ≤ 70 words. ≤ 5 examples per slide. ≤ 6 table rows, ≤ 4 columns.
Inline HTML allowed in `body`/`note`: `<b>`, `<i>`, `<br>`. Chinese in body text is
automatically made clickable for audio. Pinyin uses tone marks, words joined per standard
orthography (e.g. "Wǒ shì xuésheng."), and reflects tone sandhi only where the slide is
*about* sandhi (otherwise write citation tones, except 一/不 which follow normal spoken
changes: yí ge, bú shì).

```js
{ t: "text", h: "Heading", body: "Explanation…" }

{ t: "pattern", h: "Heading",
  parts: [["Subject","s"], ["是","k"], ["Noun","o"]],   // role: s=subject v=verb o=object
                                                       // k=key word (the grammar point) m=modifier
                                                       // t=time p=place x=other
  note: "Optional one-line note." }

{ t: "examples", h: "Heading",
  items: [["我是学生。", "Wǒ shì xuésheng.", "I am a student."], …] }

{ t: "contrast", h: "Heading",
  bad:  ["她是很漂亮。", "Why it's wrong (short)."],
  good: ["她很漂亮。", "Tā hěn piàoliang.", "She is (very) pretty."] }

{ t: "table", h: "Heading", head: ["Col", "Col"], rows: [["…","…"], …] }

{ t: "tip", h: "Heading", body: "A memorable rule of thumb, a learner trap, or a culture note." }
```

## Quiz

```js
{ type: "choice", q: "Which is correct?", options: ["她很高。", "她是高。"], answer: 0,
  explain: "Adjectives don't take 是." }

{ type: "fill", zh: "我___中国人。", en: "I am Chinese.", options: ["是","很","有"], answer: 0,
  explain: "…" }

{ type: "order", en: "I am not a teacher.", tokens: ["我","不","是","老师"] }
  // tokens are given in the CORRECT order; the app shuffles them. 3–7 tokens.
```

# Writing Math Quiz content

One file per class, `data/<class id>.js`; class and topic ids are in `catalog.js`. Copy the shape of the `limits` topic in `calc1.js`. Engine: `js/math.js`. Diagrams: `js/fig.js` (signatures are in its comments). Check with `tests.html?id=<class id>`.

```js
(function () {
  const { f, fig, num } = MQ, R = String.raw;
  MQ.add("calc1", { limits: { guide: {...}, qs: [ ... ] }, rules: {...} });
})();
```

## Text
- Always use `` R`...` `` for text with LaTeX. `$...$` inline, `$$...$$` display, `**bold**`, `*italic*`. Never use `$` for money: write "dollars".
- A literal `$` just before `${...}` is fine: `` R`$${a}x$` ``. Don't write `\${`.
- KaTeX only. `\begin{cases}`, `pmatrix`, `array`, `aligned` work. Macros available: `\R \C \Z \Q \N \F \P \E \id \im \rank \tr \Hom \Ext \Tor \Gal \Aut \End \Spec \Var \Cov \Res \ord \lcm \sgn \diag \spn \supp \coker \ch`. Use `\operatorname{...}` for others.
- Everything is shown without scrolling, so be brief: question under about 300 characters, each step/bullet under about 250, options under about 120.
- Plain, direct wording. Write original questions and explanations; don't copy from textbooks or sites.

## Guide (per topic)
`ideas` (3-5 bullets: definitions and the theorems that matter), `approach` (3-5 steps: how to actually attack this topic's questions), `ex` (one worked example, or an array of two: `{q, s:[steps], a, fig?}`), `traps` (2-3 common mistakes), and `fig` + `figcap` wherever a picture genuinely helps.

## Questions
`qs` is an array of 5 or more per topic (6+ for undergraduate and graduate), ordered easy to hard, covering the whole topic rather than variations on one idea. An item is an object, or `r => object` for randomized ones (`r.int(a,b)`, `r.nz(a,b)` nonzero, `r.pick(arr)`, `r.bool(p)`, `r.shuffle`, `r.sample(arr,k)`; never `Math.random`). For computational topics make most items randomized. For theory topics a randomized item can pick from an array of cases.

Fields: `q` text; `why` array of worked steps specific to this question's numbers (the final one lands on the answer; the app prints the answer separately); optional `hint` (defaults to the first `why` step, so add one if that step gives the answer away); `lv` 1-3 difficulty; `fig` with the question; `whyfig` with the explanation; `show` overrides the displayed answer text.

Exactly one answer kind:

| Field | Meaning |
|---|---|
| `a: "2x*cos(x^2)"` or `a: 12` | Typed expression or number, checked for equivalence. Also accepts `"DNE"`, `"inf"`, complex numbers (`3+4i`) |
| `a: [1, "2/3"], labels: ["x", "y"]` | One labelled box per entry (labels are LaTeX) |
| `set: [2, -3]` | Unordered comma-separated list, with repeats as listed; `[]` = no solutions |
| `mat: [[1,0],[0,"1/2"]]` | Matrix grid |
| `iv: "(-inf,3)U[5,inf)"` | Interval/inequality (learner may type `x<3 or x>=5`); also `"all reals"`, `"none"` |
| `mc: [correct, wrong, wrong, wrong]` | Multiple choice, correct one first (it gets shuffled). Wrong options must be plausible mistakes and definitely wrong. At least 3 options; for yes/no style use `keep: true, ans: index` (not shuffled) |
| `multi: [["text", true], ["text", false]]` | Select all that apply, 3-6 options |
| `order: ["step 1", "step 2"]` | Put proof steps in order (3-7). The order must be forced by logic |
| `proof: {model: [...], rubric: [...]}` | Learner writes it on paper, then compares with the model proof and self-marks against the rubric. Give a complete correct proof. `why` not needed |

"Which step fails?" questions: `q` introduces a bogus argument, `mc` lists the steps, `keep: true, ans: index`.

Modifiers: `plusC: true` antiderivative up to a constant; `form: "expanded" | "factored" | "simple" | "any"`; `exact: true` refuse decimals; `tol: 0.01` absolute tolerance; `dom: "pos"` or `"unit"` test variables only on positive / (0,1) values (needed when the answer is undefined or branchy elsewhere).
Plain rational answers automatically must be a single reduced number. Any numeric answer rounded to 2+ decimals is accepted unless `exact`.

Answer syntax: `2x`, `x^2`, `sqrt(x)`, `cbrt(x)`, `e^(2x)`, `ln(x)`, `log_2(x)`, `sin(x)^2`, `abs(x)`, `pi`, `inf`, `n!`, `binom(n,k)`, `arctan(x)`, `sinh(x)`, `gamma(x)`, `x_1`, Greek names. Single letters are variables, except `e` and `i`. `log` is base 10, but natural in graduate classes; prefer `ln`.

`v`: independent check of the answer, strongly encouraged on randomized items. A number, an array, `true/false`, or a function of the variable (compared with `a` at x = 0.6, 1.1, 1.7; override with `at: [...]`, and variable name with `in: "t"`; with `plusC` it is compared with the answer's derivative). Compute it a *different way* from `a`: numeric derivative `num.d(fn, x)`, `num.int(fn, a, b)`, `num.sum(fn, a, b)`, brute-force enumeration, or substituting the answer back in. Repeating the same formula proves nothing.

Formatting helpers: `f.poly([1,-5,6])` LaTeX polynomial, `f.polyA` as a typed answer, `f.frac(n,d)` reduced LaTeX fraction, `f.fr(n,d)` as a typed answer, `f.sg(n)` " + 3"/" - 3", `f.co(n)` coefficient (1 -> "", -1 -> "-"), `f.par(n)` brackets negatives, `f.lc([2,-1],["x","y"])`, `f.mat`, `f.vec`, `f.root(n)`/`f.rootA(n)` simplified square root, `f.table(head, rows)`, `f.gcd lcm fact binom mod isPrime factor det mmul polyV polyMul num`.

Guard randomized items against degenerate draws (zero denominators, coefficient 1 or 0 shown, equal roots, trivial answers, wrong options that coincide with the right one).

# Links to science

`science-school.js`, `science-ug.js`, `science-grad1.js` and `science-grad2.js` hold the "In science" pages: 3 to 5 links per class. Copy the shape of `complexvars` in `science-ug.js`. Check with `tests.html?only=science&id=<class id>`.

```js
MQ.sci("complexvars", [{ id, title, field, uses, tags, sum, what, fig, cap, ex, src }, ...]);
```

- `title`: the scientific thing, plain text, under 48 characters ("Wind around a cylinder", not "Applications of conformal maps"). `id`: short slug.
- `field`: a key of `MQ.FIELDS` in `catalog.js`. Give a class different fields where that is honest.
- `uses`: ids of this class's topics that the link really relies on, most important first.
- `tags`: space-separated words people might search that aren't in the title or field: key terms, scientists, devices, everyday words ("schrodinger wavefunction tunnel diode"). Only words the page is really about: every tag is a promise to the searcher.
- `sum`: one sentence for the list and the search, under 130 characters.
- `what`: 2-4 short paragraphs: what happens in nature, then exactly which mathematical object is which physical thing, then what the maths buys. Include the key formula and say what each symbol means. State the assumptions of the model. Put the key formula in `$$...$$` so it doesn't break across lines.
- `fig` (a function returning an `MQ.fig` string) with `cap`, wherever a picture helps; aim for at least half of the links.
- `ex`: `{q, s: [steps], a, v}`: a small worked example with realistic numbers and units that uses the class's own maths at its own level. `v: () => [[computed, quoted], ...]` recomputes every number quoted, from the inputs, by a different route if possible. Agreement within 1%; a third entry sets another relative tolerance.
- `src`: one or two `[title, https link]` to free, reputable reading on this exact science (open textbooks, lecture notes, NASA, NIST, NIH, arXiv). Open each link to make sure it exists and covers the subject.
- `research: true` when the use is a proposal or active research and not established science. Never oversell: if the maths is only a convenient language for the science, say so.

`sciences.js` sorts these pages for the Science side of the site: science, subject, smaller topic. List every new page there exactly once (`tests.html` checks).

# Videos

`videos-*.js` hold up to 3 videos per topic: `id` (from the YouTube address), `title` and `by` exactly as YouTube gives them, and optionally `len` and `at` (length and start, in seconds) and `note` (one plain sentence on what it covers). Choose by searching, never from memory, and only videos whose title or description shows they teach that topic. `python check_videos.py` finds ones that have been removed or can no longer be played on other sites.

## Words and people
`words-school.js`, `words-ug.js`, `words-grad.js` and `words-science.js` hold the definitions, one per line:

`name; other form; other form :: where :: definition :: drawing`

- **Forms** are the words to look for, in any case; plurals are added by themselves. The first is the name shown in the index. Start it with `!` if it is too common to mark on its own (`!group; a group; finite group`). A formula can be part of a form: `$p$-value`.
- **Where** is empty for everywhere, or a list of class ids, stage ids (`found hs ug grad`), `sci` (all science pages) or `sci:<class id>` (one class's science pages). The closest match wins, so `kernel` can mean one thing in linear algebra and another in group theory. Words with a class or stage do not show on science pages unless `sci` is there too.
- **Definition** is one to three short plain sentences, under 260 characters.
- **Drawing** is optional and names a function in `words-figs.js` (120 by 90).

`people.js` holds one person per line:

`key | name | name to sort by | forms | where | dates | degrees | summary | Commons file | credit`

- Forms are separated by `;` and match capitals exactly. `Neyman-Pearson:Pearson` marks only `Pearson`, and only inside `Neyman-Pearson`; use this for surnames shared by two people on the list. **Where** works as above, and is also how two people with one surname are told apart.
- At most two sentences in the summary. In degrees, say so plainly when there was none or no record survives.
- The photo is `img/people/<key>.jpg`, 184 by 232, about 8 KB. Use only freely licensed pictures from Wikimedia Commons, and fill in the credit unless the picture is public domain. With no photo, leave both fields empty and the card shows initials.

A term is marked the first time it appears on each screen, never inside links, and never on a question that is still open. `js/words.js` does the matching and draws the cards. Check with `tests.html?id=words` and `layout.html?only=words`.

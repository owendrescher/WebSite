(function registerHelp() {
  const runtime = window.ScriptLearningRuntime;
  const toggle = document.getElementById("help-toggle");
  const menu = document.getElementById("help-menu");

  const ARABIC_SOURCES = [
    { text: "Mamoun Sakkal, Arabic Alphabet Chart (In Naskh Style)", href: "https://www.sakkal.com/articles/sakkal_arabic_alphabet.pdf", detail: "the pen path of each letter." },
    { text: "Wightwick & Gaafar, Mastering Arabic Script (Palgrave, 2005)", detail: "joined letters right to left, then the dots." }
  ];
  const KOREAN_SOURCES = [
    { text: "G. Shin, Hangeul, Unit 2 (UNSW Canberra, 2008)", href: "https://unsw.edu.au/content/dam/pdfs/unsw-canberra/research/2022-10-korean-research-initiatives/2022-10-B1Unit02.pdf", detail: "the prescribed stroke order. It has no direction arrows, so direction follows the usual left to right, top to bottom rules." }
  ];
  const RUSSIAN_WORD_SOURCES = [
    { text: "BYU Script Tutorial, Russian handwriting", href: "https://script.byu.edu/russian-handwriting/alphabet/letters", detail: "how each cursive letter is drawn." },
    { text: "Marck Script", detail: "the cursive font the words are drawn in. It is a font, not an official school hand. Letters whose order varies (ж, ф, н, х) are never flagged." }
  ];
  const SOURCE_LIMITS = "These sources set the rules for letters and joining. No source gives pen paths for these exact words, so the word strokes apply those rules and have not been reviewed by a native writer.";

  const getTraceSources = () => {
    const script = runtime.getActiveScript();
    const isWord = Boolean(runtime.getCurrentTraceLetter?.()?.isWord);
    if (script?.id === "arabic") {
      return { items: ARABIC_SOURCES, note: isWord ? SOURCE_LIMITS : "" };
    }
    if (script?.id === "korean") {
      return { items: KOREAN_SOURCES, note: isWord ? SOURCE_LIMITS : "" };
    }
    if (isWord) {
      return { items: RUSSIAN_WORD_SOURCES, note: SOURCE_LIMITS };
    }
    return { items: [], note: "No source was found for these printed capitals, so the animation shows one common way and only a mark added before its letter is flagged." };
  };

  const PAGES = {
    scripts: () => ({
      title: "Script Learning",
      sections: [{ items: ["Pick Arabic, Korean or Cyrillic to start.", "Each script has three ways to practise: Speed Match, Quick Choice and Trace."] }]
    }),
    modes: () => ({
      title: "Ways to practise",
      sections: [{
        items: [
          "Speed Match: a race to pair characters with their sounds.",
          "Quick Choice: one character or word, four answers.",
          "Trace: draw letters and whole words with the pen strokes shown."
        ]
      }]
    }),
    match: () => ({
      title: "Speed Match",
      sections: [{
        items: [
          "Sounds: drag each character onto its sound. Words: drag each word onto its pronunciation.",
          `Pairs sets the size of the board, up to ${runtime.getMatchPairLimit()} here.`,
          "The stopwatch starts on your first drag. Best times are kept for each set and number of pairs.",
          "Every third correct match in a row earns a bonus.",
          "Tab resets the round, and any key starts the next one."
        ]
      }]
    }),
    choice: () => ({
      title: "Quick Choice",
      sections: [{
        items: [
          "Choose Sounds, Names or Words, then pick the answer with a click or the 1 to 4 keys.",
          "Press Space or click the page to move on.",
          "A wrong answer is shuffled back in, so the round ends when everything has been answered correctly.",
          "Tab resets the round, and any key starts the next one. Best times are kept for each set."
        ]
      }]
    }),
    trace: () => {
      const sources = getTraceSources();
      const tip = runtime.getCurrentTraceLetter?.()?.note;
      return {
        title: "Trace",
        sections: [
          {
            items: [
              "Follow the faint shape on the board. It is judged when you lift the pen.",
              "The animation plays the strokes in order. The map opposite keeps a number at the start of each stroke and a thin line showing its direction.",
              "Ctrl+Z takes back your last stroke. Clear wipes the board.",
              "If the order or direction differs from the usual one, it still counts as complete and a note says what differed."
            ]
          },
          ...(tip ? [{ heading: "This one", items: [tip] }] : []),
          { heading: "Sources", items: sources.items, note: sources.note }
        ]
      };
    }
  };

  const appendItem = (list, item) => {
    const row = document.createElement("li");
    if (typeof item === "string") {
      row.textContent = item;
    } else {
      const label = document.createElement(item.href ? "a" : "cite");
      label.textContent = item.text;
      if (item.href) {
        label.href = item.href;
        label.target = "_blank";
        label.rel = "noopener noreferrer";
      }
      row.append(label, `: ${item.detail}`);
    }
    list.append(row);
  };

  const renderHelp = () => {
    const page = (PAGES[runtime.uiState.stage] || PAGES.scripts)();
    const title = document.createElement("h2");
    title.textContent = page.title;
    menu.replaceChildren(title);
    page.sections.forEach(({ heading, items, note }) => {
      if (heading) {
        const label = document.createElement("p");
        label.className = "sound-menu-label";
        label.textContent = heading;
        menu.append(label);
      }
      if (items.length) {
        const list = document.createElement("ul");
        items.forEach((item) => appendItem(list, item));
        menu.append(list);
      }
      if (note) {
        const copy = document.createElement("p");
        copy.className = "help-note";
        copy.textContent = note;
        menu.append(copy);
      }
    });
  };

  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "open") {
      return;
    }
    renderHelp();
    const button = toggle.getBoundingClientRect();
    const width = Math.min(360, window.innerWidth - 16);
    menu.style.width = `${width}px`;
    menu.style.top = `${button.bottom + 8}px`;
    menu.style.left = `${Math.max(8, Math.min(button.left, window.innerWidth - width - 8))}px`;
  });
})();

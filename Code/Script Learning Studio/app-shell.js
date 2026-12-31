(function registerShell() {
  const runtime = (window.ScriptLearningRuntime = {
    BUILD_ID: window.ScriptLearningData.BUILD_ID,
    HOME_VIEW: window.ScriptLearningData.HOME_VIEW,
    SCRIPTS: window.ScriptLearningData.SCRIPTS,
    SCRIPT_LIST: Object.values(window.ScriptLearningData.SCRIPTS),
    STORAGE_PREFIX: "script-learning-studio",
    MATCH_PAIR_COUNT: 6,
    MATCH_PAIR_MIN: 2,
    MATCH_WORD_LIMIT: 20,
    KEY_START_DELAY: 700,
    CHOICE_QUESTION_COUNT: 10,
    CHOICE_OPTION_COUNT: 4,
    CHOICE_SPEECH_DELAY: 350,
    TRACE_SIZE: 200,
    TRACE_COVERAGE_THRESHOLD: 0.7,
    TRACE_ACCURACY_THRESHOLD: 0.85,
    TRACE_COVERAGE_BRUSH: 22,
    TRACE_ACCURACY_TOLERANCE: 6,
    TRACE_STROKE_STEP: 1.5,
    TRACE_STROKE_COVERAGE: 0.85,
    TRACE_STROKE_MAX_GAP: 12,
    SVG_NS: "http://www.w3.org/2000/svg"
  });

  runtime.SCRIPT_LIST.forEach((script) => {
    script.letterById = Object.fromEntries(script.letters.map((entry) => [entry.id, entry]));
  });

  runtime.elements = {
    scriptPanel: document.getElementById("script-panel"),
    scriptGrid: document.getElementById("script-grid"),
    scriptToolbar: document.getElementById("script-toolbar"),
    scriptSwitcher: document.getElementById("script-switcher"),
    toolbarTitle: document.getElementById("toolbar-title"),
    crumbMode: document.getElementById("crumb-mode"),
    browseScripts: document.getElementById("browse-scripts"),
    modePanel: document.getElementById("mode-panel"),
    modeMatch: document.getElementById("mode-match"),
    modeChoice: document.getElementById("mode-choice"),
    modeTrace: document.getElementById("mode-trace"),
    modeMatchArt: document.getElementById("mode-match-art"),
    modeChoiceArt: document.getElementById("mode-choice-art"),
    modeTraceArt: document.getElementById("mode-trace-art"),
    matchPanel: document.getElementById("match-panel"),
    matchTypeLetters: document.getElementById("match-type-letters"),
    matchTypeWords: document.getElementById("match-type-words"),
    matchPairs: document.getElementById("match-pairs"),
    matchPairsLess: document.getElementById("match-pairs-less"),
    matchPairsMore: document.getElementById("match-pairs-more"),
    matchPairsMax: document.getElementById("match-pairs-max"),
    matchBestSet: document.getElementById("match-best-set"),
    choiceBestSet: document.getElementById("choice-best-set"),
    matchReset: document.getElementById("match-reset"),
    matchPromptLabel: document.getElementById("match-prompt-label"),
    matchLetter: document.getElementById("match-letter"),
    matchLetterName: document.getElementById("match-letter-name"),
    matchCopy: document.getElementById("match-copy"),
    answerGrid: document.getElementById("answer-grid"),
    timeLeft: document.getElementById("time-left"),
    scoreValue: document.getElementById("score-value"),
    streakValue: document.getElementById("streak-value"),
    accuracyValue: document.getElementById("accuracy-value"),
    timeMeterFill: document.getElementById("time-meter-fill"),
    matchFeedback: document.getElementById("match-feedback"),
    matchSummary: document.getElementById("match-summary"),
    summaryCopy: document.getElementById("summary-copy"),
    leaderboardList: document.getElementById("leaderboard-list"),
    choicePanel: document.getElementById("choice-panel"),
    choiceReset: document.getElementById("choice-reset"),
    choiceTypeLetters: document.getElementById("choice-type-letters"),
    choiceTypeNames: document.getElementById("choice-type-names"),
    choiceTypeWords: document.getElementById("choice-type-words"),
    choicePromptLabel: document.getElementById("choice-prompt-label"),
    choiceSymbolPair: document.getElementById("choice-symbol-pair"),
    choiceSymbol: document.getElementById("choice-symbol"),
    choiceContextSample: document.getElementById("choice-context-sample"),
    choiceContextSymbol: document.getElementById("choice-context-symbol"),
    choiceReveal: document.getElementById("choice-reveal"),
    choiceCopy: document.getElementById("choice-copy"),
    choiceOptions: document.getElementById("choice-options"),
    choiceTime: document.getElementById("choice-time"),
    choiceScore: document.getElementById("choice-score"),
    choiceStreak: document.getElementById("choice-streak"),
    choiceAccuracy: document.getElementById("choice-accuracy"),
    choiceProgressFill: document.getElementById("choice-progress-fill"),
    choiceFeedback: document.getElementById("choice-feedback"),
    choiceSummary: document.getElementById("choice-summary"),
    choiceSummaryCopy: document.getElementById("choice-summary-copy"),
    choiceLeaderboardList: document.getElementById("choice-leaderboard-list"),
    tracePanel: document.getElementById("trace-panel"),
    traceRandom: document.getElementById("trace-random"),
    traceNext: document.getElementById("trace-next"),
    tracePronounce: document.getElementById("trace-pronounce"),
    traceClear: document.getElementById("trace-clear"),
    traceDemo: document.getElementById("trace-demo"),
    traceBoard: document.getElementById("trace-board-svg"),
    traceSymbol: document.getElementById("trace-symbol"),
    traceName: document.getElementById("trace-name"),
    traceSound: document.getElementById("trace-sound"),
    traceStatus: document.getElementById("trace-status"),
    traceCompleteBadge: document.getElementById("trace-complete-badge"),
    traceMessage: document.getElementById("trace-message"),
    traceNoteCopy: document.getElementById("trace-note-copy"),
    traceDemoCanvas: document.getElementById("trace-demo-canvas"),
    traceDemoCaption: document.getElementById("trace-demo-caption"),
    traceTypeLetters: document.getElementById("trace-type-letters"),
    traceTypeWords: document.getElementById("trace-type-words"),
    traceMap: document.getElementById("trace-map"),
    traceMapHost: document.getElementById("trace-map-host"),
    letterSelectLabel: document.getElementById("letter-select-label"),
    letterSelect: document.getElementById("letter-select"),
    masteryCount: document.getElementById("mastery-count")
  };

  runtime.matchState = {
    mode: "letters",
    pairWish: runtime.MATCH_PAIR_COUNT,
    active: false,
    elapsedMs: 0,
    score: 0,
    streak: 0,
    correct: 0,
    attempts: 0,
    totalPairs: 0,
    currentTiles: [],
    selectedTileId: "",
    pendingTileIds: [],
    pendingResult: "",
    draggingTileId: "",
    draggingPointerId: null,
    clockStarted: false,
    startedAt: 0,
    intervalId: null,
    locked: false,
    leaderboard: []
  };

  runtime.choiceState = {
    mode: "letters",
    active: false,
    elapsedMs: 0,
    score: 0,
    streak: 0,
    correct: 0,
    attempts: 0,
    totalQuestions: runtime.CHOICE_QUESTION_COUNT,
    completedQuestions: 0,
    questionIndex: 0,
    questions: [],
    currentQuestion: null,
    selectedOptionId: "",
    pendingResult: "",
    awaitingAdvance: false,
    revealed: false,
    clockStarted: false,
    startedAt: 0,
    intervalId: null,
    locked: false,
    leaderboard: []
  };

  runtime.traceState = {
    currentLetterId: "",
    traceMode: "letters",
    boardW: 0,
    boardH: 0,
    penScale: 1,
    inkWidth: 8,
    isDrawing: false,
    currentPointerId: null,
    currentStrokePoints: [],
    committedStrokePoints: {},
    coverage: 0,
    rowCoverage: 0,
    colCoverage: 0,
    spanCoverage: 0,
    targetReady: false,
    targetSamples: [],
    targetRows: [],
    targetCols: [],
    dominantAxis: "balanced",
    targetGlyph: { fontSize: 140, x: 100, y: 112 },
    accuracyMask: null,
    accuracy: 0,
    inkLength: 0,
    inkOnTarget: 0,
    completed: false,
    masteredIds: new Set(),
    strokes: [],
    demo: null,
    demoPending: false,
    demoPlaying: false,
    demoFrame: 0
  };

  runtime.uiState = {
    stage: "scripts",
    activeScriptId: ""
  };

  runtime.getActiveScript = () =>
    runtime.uiState.activeScriptId ? runtime.SCRIPTS[runtime.uiState.activeScriptId] || null : null;

  runtime.getActiveLetters = () => {
    const script = runtime.getActiveScript();
    return script ? script.letters : [];
  };

  runtime.storageKey = (kind, scriptId = runtime.uiState.activeScriptId) =>
    `${runtime.STORAGE_PREFIX}:${scriptId}:${kind}`;

  runtime.loadStoredArray = (key) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  runtime.saveStoredArray = (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  };

  runtime.shuffle = (items) => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  };

  runtime.clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  runtime.formatElapsed = (elapsedMs) => {
    const totalTenths = Math.max(0, Math.round(elapsedMs / 100));
    const minutes = Math.floor(totalTenths / 600);
    const seconds = Math.floor((totalTenths % 600) / 10);
    const tenths = totalTenths % 10;
    return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths}`;
  };

  runtime.applyTheme = (theme) => {
    Object.entries(theme).forEach(([token, value]) => {
      document.documentElement.style.setProperty(`--${token}`, value);
    });
  };

  runtime.applyActiveTheme = (script) => {
    document.body.dataset.script = script ? script.id : "none";
    runtime.applyTheme(script ? script.theme : runtime.HOME_VIEW.theme);
    if (script) {
      document.documentElement.style.setProperty("--glyph-font", script.glyphFont);
    }
  };

  runtime.renderScriptGrid = () => {
    const { elements, uiState, SCRIPT_LIST } = runtime;
    elements.scriptGrid.innerHTML = "";
    SCRIPT_LIST.forEach((script) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `script-card${uiState.activeScriptId === script.id ? " is-active" : ""}`;
      button.dataset.script = script.id;
      Object.entries(script.theme).forEach(([token, value]) => button.style.setProperty(`--${token}`, value));
      button.style.setProperty("--glyph-font", script.glyphFont);
      button.innerHTML = `<span class="script-glyph" dir="${script.textDirection}" aria-hidden="true">${script.heroGlyph}</span><span class="script-foot"><strong>${script.name}</strong><span>${script.countLabel}</span></span>`;
      button.addEventListener("click", () => runtime.selectScript(script.id, "modes"));
      elements.scriptGrid.append(button);
    });
  };

  runtime.renderScriptSwitcher = () => {
    const { elements, uiState, SCRIPT_LIST } = runtime;
    elements.scriptSwitcher.innerHTML = "";
    SCRIPT_LIST.forEach((script) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `script-pill${uiState.activeScriptId === script.id ? " is-active" : ""}`;
      button.textContent = script.name;
      button.addEventListener("click", () => {
        const targetStage = uiState.stage === "scripts" ? "modes" : uiState.stage;
        runtime.selectScript(script.id, targetStage);
      });
      elements.scriptSwitcher.append(button);
    });
  };

  runtime.renderToolbar = () => {
    const script = runtime.getActiveScript();
    runtime.elements.toolbarTitle.textContent = script ? script.name : "";
  };

  runtime.renderModePanel = () => {
    const script = runtime.getActiveScript();
    if (!script) {
      return;
    }

    const { elements } = runtime;
    const [first, second] = script.letters;
    const sample = second || first;
    const glyphAttrs = `class="art-glyph" dir="${script.textDirection}"`;
    elements.modeMatchArt.innerHTML = `<span class="art-tile art-tile-symbol"><span ${glyphAttrs}>${sample.symbol}</span></span><span class="art-tile art-tile-cue">${sample.soundLabel}</span>`;
    elements.modeChoiceArt.innerHTML = `<span ${glyphAttrs}>${script.heroGlyph}</span><span class="art-options"><i></i><i></i><i></i><i></i></span>`;
    elements.modeTraceArt.innerHTML = `<span ${glyphAttrs.replace("art-glyph", "art-glyph art-glyph-outline")}>${script.heroGlyph}</span>`;
    elements.letterSelectLabel.textContent = `Pick a ${script.unitSingular}`;
  };

  runtime.refreshShell = () => {
    runtime.applyActiveTheme(runtime.getActiveScript());
    runtime.renderScriptGrid();
    runtime.renderScriptSwitcher();
    runtime.renderToolbar();
    runtime.renderModePanel();
  };

  runtime.setStage = (stage) => {
    runtime.uiState.stage = stage;
    const { elements } = runtime;
    elements.scriptPanel.classList.toggle("is-hidden", stage !== "scripts");
    document.body.dataset.stage = stage;
    elements.crumbMode.textContent = { match: "Speed Match", choice: "Quick Choice", trace: "Trace" }[stage] || "";
    elements.modePanel.classList.toggle("is-hidden", stage !== "modes");
    elements.matchPanel.classList.toggle("is-hidden", stage !== "match");
    elements.choicePanel.classList.toggle("is-hidden", stage !== "choice");
    elements.tracePanel.classList.toggle("is-hidden", stage !== "trace");
    if (stage === "match" && runtime.renderCurrentPrompt) {
      runtime.renderCurrentPrompt();
    }
    if (stage === "choice" && runtime.renderChoiceRound) {
      runtime.renderChoiceRound();
    }
    if (stage === "trace" && runtime.renderTracePanel) {
      runtime.renderTracePanel();
    }
  };

  runtime.clearDemoTimers = () => {
    runtime.stopStrokeDemo?.();
  };

  runtime.showScriptSelection = () => {
    if (runtime.matchState.active && runtime.resetRound) {
      runtime.resetRound();
    }
    if (runtime.choiceState.active && runtime.resetChoiceRound) {
      runtime.resetChoiceRound();
    }
    runtime.clearDemoTimers();
    runtime.stopAllLetterAudio();
    runtime.setStage("scripts");
  };

  runtime.showModeSelection = () => {
    if (!runtime.getActiveScript()) {
      runtime.showScriptSelection();
      return;
    }
    if (runtime.matchState.active && runtime.resetRound) {
      runtime.resetRound();
    }
    if (runtime.choiceState.active && runtime.resetChoiceRound) {
      runtime.resetChoiceRound();
    }
    runtime.clearDemoTimers();
    runtime.stopAllLetterAudio();
    runtime.setStage("modes");
  };

  runtime.initializeScript = (scriptId) => {
    runtime.uiState.activeScriptId = scriptId;
    const script = runtime.getActiveScript();
    runtime.matchState.leaderboard = runtime.loadStoredArray(runtime.storageKey("match-leaderboard", scriptId));
    runtime.choiceState.leaderboard = runtime.loadStoredArray(runtime.storageKey("choice-leaderboard", scriptId));
    runtime.traceState.masteredIds = new Set(runtime.loadStoredArray(runtime.storageKey("mastery", scriptId)));
    runtime.traceState.currentLetterId = script.letters[0]?.id || "";
    if (runtime.resetTraceSession) {
      runtime.resetTraceSession();
    }
    if (runtime.primeFont) {
      runtime.primeFont(script);
    }
    if (runtime.hydrateLetterSelect) {
      runtime.hydrateLetterSelect();
    }
    if (runtime.renderLeaderboard) {
      runtime.renderLeaderboard();
    }
    if (runtime.renderChoiceLeaderboard) {
      runtime.renderChoiceLeaderboard();
    }
    runtime.refreshShell();
    if (runtime.resetRound) {
      runtime.resetRound();
    }
    if (runtime.resetChoiceRound) {
      runtime.resetChoiceRound();
    }
  };

  runtime.selectScript = (scriptId, targetStage = "modes") => {
    if (!runtime.SCRIPTS[scriptId]) {
      return;
    }
    runtime.stopAllLetterAudio();
    runtime.clearDemoTimers();
    runtime.initializeScript(scriptId);
    if (targetStage === "match") {
      runtime.setStage("match");
      return;
    }
    if (targetStage === "choice") {
      runtime.setStage("choice");
      return;
    }
    if (targetStage === "trace") {
      runtime.setStage("trace");
      if (runtime.selectTraceLetter) {
        runtime.selectTraceLetter(runtime.traceState.currentLetterId);
      }
      return;
    }
    runtime.setStage("modes");
  };
})();

(function () {
  const runtime = window.ScriptLearningRuntime;
  const { elements, choiceState } = runtime;

  runtime.getChoiceEntries = () => {
    const script = runtime.getActiveScript();
    return choiceState.mode === "words" ? (script?.words || []) : runtime.getActiveLetters();
  };

  runtime.getChoiceCompletedCount = () => choiceState.completedQuestions;

  runtime.updateChoiceStats = () => {
    elements.choiceTime.textContent = runtime.formatElapsed(choiceState.elapsedMs);
    elements.choiceScore.textContent = String(choiceState.score);
    elements.choiceStreak.textContent = String(choiceState.streak);
    elements.choiceAccuracy.textContent = runtime.formatAccuracy(choiceState.correct, choiceState.attempts);
    const completion = choiceState.totalQuestions
      ? (choiceState.completedQuestions / choiceState.totalQuestions) * 100
      : 0;
    elements.choiceProgressFill.style.width = `${completion}%`;
  };

  const isSameChoiceSet = (entry) => (entry.mode || "letters") === choiceState.mode;

  runtime.renderChoiceLeaderboard = () => {
    const runs = choiceState.leaderboard.filter(isSameChoiceSet);
    elements.choiceBestSet.textContent = { letters: "Sounds", names: "Names", words: "Words" }[choiceState.mode];
    elements.choiceLeaderboardList.innerHTML = "";
    if (!runs.length) {
      const placeholder = document.createElement("li");
      placeholder.textContent = "No runs yet.";
      elements.choiceLeaderboardList.append(placeholder);
      return;
    }
    runs.forEach((entry, index) => {
      const item = document.createElement("li");
      item.textContent = `#${index + 1} ${runtime.formatElapsed(entry.elapsedMs || 0)} | ${entry.accuracy} | ${entry.correct}/${entry.attempts}`;
      elements.choiceLeaderboardList.append(item);
    });
  };

  runtime.setChoiceFeedback = (message, tone = "info") => {
    elements.choiceFeedback.textContent = message;
    elements.choiceFeedback.className = `feedback ${tone}`;
  };
  runtime.hideChoiceSummary = () => elements.choiceSummary.classList.add("is-hidden");
  runtime.showChoiceSummary = (message) => {
    elements.choiceSummaryCopy.textContent = message;
    elements.choiceSummary.classList.remove("is-hidden");
  };

  const measureCtx = document.createElement("canvas").getContext("2d");

  runtime.makeChoiceQuestion = (entry, serial) => {
    const entries = runtime.getChoiceEntries();
    const isWord = choiceState.mode === "words";
    const isName = choiceState.mode === "names";
    const labelOf = (candidate) => (isWord ? candidate.pronunciation : isName ? candidate.name : candidate.soundLabel);
    // Й and Ы are both "y", so the four labels are kept different from one another.
    const used = new Set([labelOf(entry)]);
    const distractors = runtime.shuffle([...entries])
      .filter((candidate) => !used.has(labelOf(candidate)) && used.add(labelOf(candidate)))
      .slice(0, Math.min(runtime.CHOICE_OPTION_COUNT - 1, entries.length - 1));
    const options = runtime.shuffle([entry, ...distractors]).map((candidate, optionIndex) => ({
      optionId: `${entry.id}-${serial}-option-${optionIndex}`,
      entryId: candidate.id,
      label: labelOf(candidate),
      hint: isWord ? "Choose this pronunciation" : isName ? (candidate.nativeName || "Letter name") : candidate.soundHint,
      isCorrect: candidate.id === entry.id
    }));
    return {
      questionId: `${entry.id}-${serial}`,
      entryId: entry.id,
      symbol: entry.symbol,
      revealName: isWord ? entry.pronunciation : entry.name,
      answerLabel: labelOf(entry),
      translation: isWord ? entry.translation : "",
      options,
      revealed: false,
      selectedOptionId: ""
    };
  };

  runtime.buildChoiceQuestions = () => {
    const entries = runtime.shuffle(runtime.getChoiceEntries());
    choiceState.totalQuestions = entries.length;
    return entries.map((entry, index) => runtime.makeChoiceQuestion(entry, index));
  };

  runtime.renderChoiceRound = () => {
    const script = runtime.getActiveScript();
    const question = choiceState.currentQuestion;
    const isWord = choiceState.mode === "words";
    const isName = choiceState.mode === "names";
    if (!script) return;

    const hasWords = Boolean(script.words?.length);
    elements.choiceTypeWords.disabled = !hasWords;
    elements.choiceTypeWords.title = hasWords ? "Practice word pronunciation" : "Word practice is not available for this script yet";
    elements.choiceTypeLetters.classList.toggle("is-active", choiceState.mode === "letters");
    elements.choiceTypeNames.classList.toggle("is-active", isName);
    elements.choiceTypeWords.classList.toggle("is-active", isWord);
    elements.choicePanel.dataset.choiceMode = choiceState.mode;
    elements.choiceSymbol.style.fontFamily = script.glyphFont;
    elements.choiceSymbol.dir = script.textDirection;
    elements.choiceContextSymbol.style.fontFamily = script.glyphFont;
    elements.choiceOptions.innerHTML = "";

    if (!choiceState.active || !question) {
      const count = runtime.getChoiceEntries().length;
      elements.choicePromptLabel.textContent = "";
      elements.choiceSymbol.textContent = "?";
      elements.choiceContextSymbol.textContent = "?";
      elements.choiceSymbolPair.classList.remove("show-context");
      elements.choiceReveal.textContent = "";
      elements.choiceCopy.textContent = `${count} ${isWord ? "words" : script.unitPlural}${isName ? " by name" : ""}. Misses come back later in the round.`;
      const placeholder = document.createElement("div");
      placeholder.className = "choice-placeholder";
      placeholder.textContent = "Press any key or click to start";
      elements.choiceOptions.append(placeholder);
      return;
    }

    elements.choicePromptLabel.textContent = `${choiceState.completedQuestions} of ${choiceState.totalQuestions} mastered · Attempt ${choiceState.questionIndex + 1}`;
    elements.choiceSymbol.textContent = question.symbol;
    measureCtx.font = `100px ${script.glyphFont}`;
    elements.choiceSymbol.style.setProperty("--word-ems", measureCtx.measureText(question.symbol).width / 100);
    const showArabicContext = script.id === "arabic" && !isWord;
    elements.choiceSymbolPair.classList.toggle("show-context", showArabicContext);
    elements.choiceContextSymbol.textContent = showArabicContext ? `${question.symbol}ا` : "";
    elements.choiceContextSymbol.setAttribute("aria-label", showArabicContext ? `${question.revealName} before alif` : "");
    if (question.revealed) {
      const correct = choiceState.pendingResult === "correct";
      elements.choiceReveal.textContent = isWord
        ? `${question.revealName}: ${question.translation}`
        : isName ? question.revealName : `${question.revealName}: ${question.answerLabel}`;
      elements.choiceCopy.textContent = correct
        ? "Press Space to continue"
        : `Press Space to continue. This ${isWord ? "word" : script.unitSingular} will come back.`;
    } else {
      elements.choiceReveal.textContent = isWord ? "Which pronunciation?" : isName ? "What is it called?" : "Which sound?";
      elements.choiceCopy.textContent = "Click an answer or press 1–4";
    }

    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-option";
      button.dataset.optionId = option.optionId;
      button.disabled = choiceState.locked || question.revealed;
      if (question.revealed && option.isCorrect) button.classList.add("is-correct");
      if (question.revealed && question.selectedOptionId === option.optionId && !option.isCorrect) button.classList.add("is-wrong");
      button.innerHTML = `<span class="choice-key" aria-hidden="true">${index + 1}</span><strong>${option.label}</strong>${isWord ? "" : `<span class="answer-detail">${option.hint}</span>`}`;
      button.setAttribute("aria-label", `${index + 1}: ${option.label}`);
      button.addEventListener("click", runtime.onChoiceOptionClick);
      elements.choiceOptions.append(button);
    });
  };

  runtime.stopChoiceClock = () => {
    if (choiceState.clockStarted) choiceState.elapsedMs = Date.now() - choiceState.startedAt;
    window.clearInterval(choiceState.intervalId);
    choiceState.intervalId = null;
    choiceState.clockStarted = false;
    runtime.updateChoiceStats();
  };
  runtime.beginChoiceClockIfNeeded = () => {
    if (!choiceState.active || choiceState.clockStarted) return;
    choiceState.clockStarted = true;
    choiceState.startedAt = Date.now() - choiceState.elapsedMs;
    choiceState.intervalId = window.setInterval(() => {
      choiceState.elapsedMs = Date.now() - choiceState.startedAt;
      runtime.updateChoiceStats();
    }, 100);
  };

  runtime.finishChoiceRound = () => {
    choiceState.active = false;
    choiceState.locked = false;
    choiceState.awaitingAdvance = false;
    choiceState.finishedAt = Date.now();
    runtime.stopChoiceClock();
    runtime.playEffect("complete");
    const accuracy = runtime.formatAccuracy(choiceState.correct, choiceState.attempts);
    const entry = { elapsedMs: choiceState.elapsedMs, score: choiceState.score, correct: choiceState.correct, attempts: choiceState.attempts, accuracy, date: new Date().toLocaleDateString(), mode: choiceState.mode };
    const otherSets = choiceState.leaderboard.filter((run) => !isSameChoiceSet(run));
    const best = [...choiceState.leaderboard.filter(isSameChoiceSet), entry]
      .sort((a, b) => (a.elapsedMs || Number.MAX_SAFE_INTEGER) - (b.elapsedMs || Number.MAX_SAFE_INTEGER) || b.score - a.score)
      .slice(0, 5);
    choiceState.leaderboard = [...otherSets, ...best];
    runtime.saveStoredArray(runtime.storageKey("choice-leaderboard"), choiceState.leaderboard);
    runtime.renderChoiceLeaderboard();
    runtime.renderChoiceRound();
    runtime.showChoiceSummary(`Round finished in ${runtime.formatElapsed(choiceState.elapsedMs)} with ${accuracy} accuracy.`);
    runtime.setChoiceFeedback("Round complete: every item was answered correctly.", "success");
    elements.choicePromptLabel.textContent = "Round Complete";
  };

  runtime.startChoiceRound = () => {
    runtime.stopChoiceClock();
    Object.assign(choiceState, { active: true, elapsedMs: 0, score: 0, streak: 0, correct: 0, attempts: 0, completedQuestions: 0, questionIndex: 0, selectedOptionId: "", pendingResult: "", awaitingAdvance: false, revealed: false, locked: false, clockStarted: false, startedAt: 0 });
    choiceState.questions = runtime.buildChoiceQuestions();
    choiceState.currentQuestion = choiceState.questions[0] || null;
    runtime.hideChoiceSummary();
    runtime.updateChoiceStats();
    runtime.renderChoiceRound();
    if (choiceState.currentQuestion) {
      runtime.beginChoiceClockIfNeeded();
      runtime.setChoiceFeedback("Round ready. Use the mouse or keys 1–4.", "info");
    }
  };

  runtime.resetChoiceRound = () => {
    runtime.stopChoiceClock();
    runtime.stopAllLetterAudio();
    if (choiceState.mode === "words" && !runtime.getActiveScript()?.words?.length) {
      choiceState.mode = "letters";
    }
    Object.assign(choiceState, { active: false, elapsedMs: 0, score: 0, streak: 0, correct: 0, attempts: 0, completedQuestions: 0, totalQuestions: runtime.getChoiceEntries().length, questionIndex: 0, questions: [], currentQuestion: null, selectedOptionId: "", pendingResult: "", awaitingAdvance: false, revealed: false, locked: false, clockStarted: false, startedAt: 0 });
    runtime.hideChoiceSummary();
    runtime.updateChoiceStats();
    runtime.renderChoiceRound();
    runtime.renderChoiceLeaderboard();
    runtime.setChoiceFeedback("Choose an answer with a click or the 1–4 keys.", "info");
  };

  runtime.setChoiceMode = (mode) => {
    if (mode === "words" && !runtime.getActiveScript()?.words?.length) return;
    if (choiceState.mode === mode) return;
    choiceState.mode = mode;
    runtime.resetChoiceRound();
  };

  runtime.answerChoiceOption = (optionId) => {
    if (!choiceState.active || choiceState.locked || !choiceState.currentQuestion) return;
    const question = choiceState.currentQuestion;
    const selected = question.options.find((option) => option.optionId === optionId);
    if (!selected) return;
    choiceState.locked = true;
    choiceState.awaitingAdvance = true;
    choiceState.attempts += 1;
    choiceState.selectedOptionId = optionId;
    choiceState.pendingResult = selected.isCorrect ? "correct" : "wrong";
    question.selectedOptionId = optionId;
    question.revealed = true;
    if (selected.isCorrect) {
      const bonus = choiceState.streak > 0 && (choiceState.streak + 1) % 3 === 0 ? 4 : 0;
      choiceState.correct += 1;
      choiceState.completedQuestions += 1;
      choiceState.streak += 1;
      choiceState.score += 10 + bonus;
      const translation = choiceState.mode === "words" ? ` It means “${question.translation}.”` : "";
      runtime.setChoiceFeedback(`Correct.${translation} Press Space for the next one.`, "success");
    } else {
      choiceState.streak = 0;
      choiceState.score = Math.max(0, choiceState.score - 2);
      const entry = runtime.getChoiceEntries().find((candidate) => candidate.id === question.entryId);
      const retry = runtime.makeChoiceQuestion(entry, `${Date.now()}-retry`);
      const earliest = choiceState.questionIndex + 2;
      const insertionIndex = Math.min(choiceState.questions.length, earliest + Math.floor(Math.random() * Math.max(1, choiceState.questions.length - earliest + 1)));
      choiceState.questions.splice(insertionIndex, 0, retry);
      const translation = choiceState.mode === "words" ? ` It means “${question.translation}.”` : "";
      runtime.setChoiceFeedback(`Not quite. The correct answer is ${question.answerLabel}.${translation} It has been shuffled back into the round.`, "warning");
    }
    runtime.stopChoiceClock();
    runtime.renderChoiceRound();
    runtime.playEffect(selected.isCorrect ? "right" : "wrong");
    const answer = runtime.getChoiceEntries().find((candidate) => candidate.id === question.entryId);
    runtime.speak(choiceState.mode === "words" ? answer.symbol : runtime.getSpokenName(answer), {
      delay: runtime.CHOICE_SPEECH_DELAY
    });
  };

  runtime.onChoiceOptionClick = (event) => {
    event.stopPropagation();
    runtime.answerChoiceOption(event.currentTarget.dataset.optionId);
  };
  runtime.selectChoiceOption = (index) => {
    const option = choiceState.currentQuestion?.options[index];
    if (option) runtime.answerChoiceOption(option.optionId);
  };

  runtime.advanceChoiceRound = () => {
    if (!choiceState.active || !choiceState.awaitingAdvance) return;
    runtime.stopAllLetterAudio();
    const nextIndex = choiceState.questionIndex + 1;
    if (nextIndex >= choiceState.questions.length) {
      runtime.finishChoiceRound();
      return;
    }
    Object.assign(choiceState, { questionIndex: nextIndex, currentQuestion: choiceState.questions[nextIndex], selectedOptionId: "", pendingResult: "", awaitingAdvance: false, revealed: false, locked: false, clockStarted: false });
    runtime.updateChoiceStats();
    runtime.renderChoiceRound();
    runtime.beginChoiceClockIfNeeded();
  };
})();

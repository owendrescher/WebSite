(function () {
  const runtime = window.ScriptLearningRuntime;
  const { elements, matchState } = runtime;

  runtime.formatAccuracy = (correct, attempts) => (attempts ? `${Math.round((correct / attempts) * 100)}%` : "--");

  runtime.getMatchedPairCount = () => {
    if (!matchState.totalPairs) {
      return 0;
    }
    return Math.round((matchState.totalPairs * 2 - runtime.getVisibleTiles().length) / 2);
  };

  runtime.updateGameStats = () => {
    elements.timeLeft.textContent = runtime.formatElapsed(matchState.elapsedMs);
    elements.scoreValue.textContent = String(matchState.score);
    elements.streakValue.textContent = String(matchState.streak);
    elements.accuracyValue.textContent = runtime.formatAccuracy(matchState.correct, matchState.attempts);
    const completion = matchState.totalPairs ? (runtime.getMatchedPairCount() / matchState.totalPairs) * 100 : 0;
    elements.timeMeterFill.style.width = `${completion}%`;
  };

  runtime.getMatchEntries = () => (matchState.mode === "words" ? runtime.getActiveScript()?.words || [] : runtime.getActiveLetters());

  runtime.getMatchPairLimit = () => {
    const available = runtime.getMatchEntries().length;
    return matchState.mode === "words" ? Math.min(runtime.MATCH_WORD_LIMIT, available) : available;
  };

  // The wish is kept as it was set, so a full Cyrillic board survives a visit to a shorter alphabet.
  runtime.getMatchPairCount = () => runtime.clamp(matchState.pairWish, runtime.MATCH_PAIR_MIN, Math.max(runtime.MATCH_PAIR_MIN, runtime.getMatchPairLimit()));

  const settingsKey = `${runtime.STORAGE_PREFIX}:match-settings`;

  const saveMatchSettings = () => {
    try {
      window.localStorage.setItem(settingsKey, JSON.stringify({ pairs: matchState.pairWish, mode: matchState.mode }));
    } catch {
      // The choice then lasts until the page closes.
    }
  };

  const loadMatchSettings = () => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(settingsKey)) || {};
      if (Number.isInteger(saved.pairs)) {
        matchState.pairWish = Math.max(runtime.MATCH_PAIR_MIN, saved.pairs);
      }
      if (saved.mode === "words") {
        matchState.mode = "words";
      }
    } catch {
      // Keep the defaults.
    }
  };
  loadMatchSettings();

  runtime.renderMatchControls = () => {
    const pairs = runtime.getMatchPairCount();
    const limit = runtime.getMatchPairLimit();
    elements.matchTypeLetters.classList.toggle("is-active", matchState.mode === "letters");
    elements.matchTypeWords.classList.toggle("is-active", matchState.mode === "words");
    elements.matchPairs.value = String(pairs);
    elements.matchPairs.max = String(limit);
    elements.matchPairsLess.disabled = pairs <= runtime.MATCH_PAIR_MIN;
    elements.matchPairsMore.disabled = pairs >= limit;
    elements.matchPairsMax.disabled = pairs >= limit;
    elements.matchPairsMax.title = `${limit} pairs`;
  };

  runtime.setMatchPairs = (count) => {
    if (Number.isFinite(count)) {
      const next = runtime.clamp(Math.round(count), runtime.MATCH_PAIR_MIN, runtime.getMatchPairLimit());
      if (next !== runtime.getMatchPairCount()) {
        matchState.pairWish = next;
        saveMatchSettings();
        runtime.resetRound();
      }
    }
    runtime.renderMatchControls();
  };

  runtime.setMatchMode = (mode) => {
    if (matchState.mode === mode) {
      return;
    }
    matchState.mode = mode;
    saveMatchSettings();
    runtime.resetRound();
  };

  // Runs saved before sizes and sets existed were all six pairs of sounds.
  const isSameMatchBoard = (entry) =>
    (entry.pairs || runtime.MATCH_PAIR_COUNT) === runtime.getMatchPairCount() && (entry.mode || "letters") === matchState.mode;

  runtime.renderLeaderboard = () => {
    const runs = matchState.leaderboard.filter(isSameMatchBoard);
    elements.matchBestSet.textContent = `${matchState.mode === "words" ? "Words" : "Sounds"}, ${runtime.getMatchPairCount()} pairs`;
    elements.leaderboardList.innerHTML = "";
    if (!runs.length) {
      const placeholder = document.createElement("li");
      placeholder.textContent = "No runs yet.";
      elements.leaderboardList.append(placeholder);
      return;
    }

    runs.forEach((entry, index) => {
      const item = document.createElement("li");
      item.textContent = `#${index + 1} ${runtime.formatElapsed(entry.elapsedMs || 0)} | ${entry.accuracy} | ${entry.correct}/${entry.attempts}`;
      elements.leaderboardList.append(item);
    });
  };

  runtime.setMatchFeedback = (message, tone = "info") => {
    elements.matchFeedback.textContent = message;
    elements.matchFeedback.className = `feedback ${tone}`;
  };

  runtime.hideSummary = () => {
    elements.matchSummary.classList.add("is-hidden");
  };

  runtime.showSummary = (message) => {
    elements.summaryCopy.textContent = message;
    elements.matchSummary.classList.remove("is-hidden");
  };

  // Picks the grid that gives the largest tiles, so any number of pairs starts without overlaps.
  const measureMatchGrid = (count) => {
    const { clientWidth: width, clientHeight: height } = elements.answerGrid;
    const isWords = matchState.mode === "words";
    let best = null;
    for (let columns = 1; columns <= count; columns += 1) {
      const rows = Math.ceil(count / columns);
      const cellW = width / columns;
      const cellH = height / rows;
      const size = Math.min(cellW / 1.5, cellH);
      if (!best || size > best.size) {
        best = { columns, rows, cellW, cellH, size };
      }
    }
    const cueW = Math.min(best.cellW * 0.9, 240);
    const cueH = Math.min(best.cellH * 0.82, 116);
    const square = Math.min(best.cellW * 0.86, best.cellH * 0.82, 150);
    return { ...best, width, height, cueW, cueH, symbolW: isWords ? cueW : square, symbolH: isWords ? cueH : square };
  };

  const measureCtx = document.createElement("canvas").getContext("2d");
  // The largest size up to the limit at which the text stays on one line.
  const fitFont = (text, family, weight, limit, width) => {
    measureCtx.font = `${weight} 100px ${family}`;
    const measured = measureCtx.measureText(text);
    const wide = Math.max(measured.width, measured.actualBoundingBoxLeft + measured.actualBoundingBoxRight, 1);
    return Math.max(8, Math.min(limit, (width / wide) * 100));
  };

  // Centers the drawn shape itself, since deep letters such as خ hang far below their line.
  const fitGlyph = (text, family, limit, width, height) => {
    const size = fitFont(text, family, 400, limit, width);
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down, fontBoundingBoxAscent: lineUp, fontBoundingBoxDescent: lineDown } = measureCtx.measureText(text);
    const fontSize = Math.min(size, (height / Math.max(1, up + down)) * 100);
    return { fontSize, shiftY: ((up - down - lineUp + lineDown) / 200) * fontSize };
  };

  // Sizes and places every tile from its grid slot.
  runtime.layoutMatchTiles = () => {
    const tiles = matchState.currentTiles;
    if (!tiles.length || !elements.answerGrid.clientWidth) {
      return;
    }
    const grid = measureMatchGrid(tiles.length);
    const slots = grid.columns * grid.rows;
    if (matchState.slotCount !== slots) {
      const order = runtime.shuffle(Array.from({ length: slots }, (_, index) => index));
      tiles.forEach((tile, index) => {
        tile.slot = order[index];
      });
      matchState.slotCount = slots;
    }
    const script = runtime.getActiveScript();
    const bodyFont = window.getComputedStyle(document.body).fontFamily;
    const isWords = matchState.mode === "words";
    const hintSize = runtime.clamp(grid.cueH * 0.15, 10.5, 13.5);
    tiles.forEach((tile) => {
      const isSymbol = tile.kind === "symbol";
      tile.w = isSymbol ? grid.symbolW : grid.cueW;
      tile.h = isSymbol ? grid.symbolH : grid.cueH;
      const inner = tile.w - Math.max(8, tile.w * 0.12);
      if (isSymbol) {
        Object.assign(tile, fitGlyph(tile.primary, script.glyphFont, tile.h * (isWords ? 0.56 : 0.72), inner, tile.h * 0.68));
      } else {
        tile.fontSize = fitFont(tile.primary, bodyFont, 650, runtime.clamp(tile.h * 0.34, 12, 28), inner);
      }
      const room = tile.h - tile.fontSize * 1.1 - 14;
      tile.hintSize = hintSize;
      tile.hintLines = isSymbol || tile.w < (isWords ? 62 : 96) ? 0 : Math.min(3, Math.floor(room / (hintSize * 1.3)));
      const spareX = Math.max(0, Math.min(grid.cellW - tile.w - 6, grid.cellW * 0.3));
      const spareY = Math.max(0, Math.min(grid.cellH - tile.h - 10, grid.cellH * 0.3));
      const column = tile.slot % grid.columns;
      const row = Math.floor(tile.slot / grid.columns);
      tile.x = (((column + 0.5) * grid.cellW + tile.jitterX * spareX) / grid.width) * 100;
      tile.y = (((row + 0.5) * grid.cellH + tile.jitterY * spareY) / grid.height) * 100;
    });
  };

  runtime.buildMatchTiles = () => {
    const script = runtime.getActiveScript();
    const isWords = matchState.mode === "words";
    const entries = runtime.getMatchEntries();
    if (!script || !entries.length) {
      return [];
    }

    const selected = runtime.shuffle(entries).slice(0, runtime.getMatchPairCount());
    matchState.totalPairs = selected.length;
    matchState.slotCount = 0;

    const tiles = selected.flatMap((entry) => {
      const answer = isWords ? entry.pronunciation : entry.soundLabel;
      const name = isWords ? entry.pronunciation : entry.name;
      return [
        {
          tileId: `${entry.id}-symbol`,
          kind: "symbol",
          primary: entry.symbol,
          secondary: "",
          answer,
          revealName: name,
          meaning: entry.translation || "",
          ariaLabel: `${script.name} ${isWords ? "word" : script.unitSingular} ${entry.symbol}`
        },
        {
          tileId: `${entry.id}-cue`,
          kind: "cue",
          primary: answer,
          secondary: isWords ? entry.translation : entry.soundHint,
          answer,
          revealName: name,
          ariaLabel: isWords ? `${answer}, ${entry.translation}` : `Sound cue ${answer}`
        }
      ];
    });
    return runtime.shuffle(tiles).map((tile, index) => ({
      ...tile,
      matched: false,
      layer: index + 1,
      jitterX: Math.random() - 0.5,
      jitterY: Math.random() - 0.5
    }));
  };

  runtime.getTileById = (tileId) => matchState.currentTiles.find((tile) => tile.tileId === tileId) || null;
  runtime.getVisibleTiles = () => matchState.currentTiles.filter((tile) => !tile.matched);

  runtime.applyPromptValue = (value, isGlyph) => {
    const script = runtime.getActiveScript();
    elements.matchLetter.textContent = value;
    elements.matchLetter.classList.toggle("is-glyph", isGlyph);
    elements.matchLetter.style.fontFamily = isGlyph && script ? script.glyphFont : "";
    elements.matchLetter.dir = isGlyph && script ? script.textDirection : "ltr";
  };

  runtime.renderCurrentPrompt = () => {
    const script = runtime.getActiveScript();
    const selectedTile = runtime.getTileById(matchState.selectedTileId);
    if (!script) {
      elements.answerGrid.replaceChildren();
      runtime.applyPromptValue("Choose a script", false);
      return;
    }

    if (!matchState.active) {
      elements.matchPromptLabel.textContent = "Warm-up";
      runtime.applyPromptValue("Pick a tile", false);
      elements.matchLetterName.textContent = "";
      elements.matchCopy.textContent = "";
    } else if (matchState.pendingResult && matchState.resultRevealName) {
      elements.matchPromptLabel.textContent = matchState.pendingResult === "correct" ? "Correct" : "Not Quite";
      runtime.applyPromptValue(matchState.resultRevealSymbol, true);
      elements.matchLetterName.textContent = "";
      elements.matchCopy.textContent = "";
    } else if (selectedTile) {
      elements.matchPromptLabel.textContent = selectedTile.kind === "symbol" ? `${script.name} Tile Selected` : "Sound Tile Selected";
      runtime.applyPromptValue(selectedTile.primary, selectedTile.kind === "symbol");
      elements.matchLetterName.textContent = "";
      elements.matchCopy.textContent = "";
    } else {
      const remainingPairs = Math.ceil(runtime.getVisibleTiles().length / 2) || matchState.totalPairs;
      elements.matchPromptLabel.textContent = "Board Live";
      runtime.applyPromptValue(`${remainingPairs} pairs left`, false);
      elements.matchLetterName.textContent = "";
      elements.matchCopy.textContent = "";
    }

    if (!matchState.active) {
      const placeholder = document.createElement("div");
      placeholder.className = "match-board-placeholder";
      placeholder.innerHTML = "<strong>Press any key or click to start</strong>";
      elements.answerGrid.replaceChildren(placeholder);
      return;
    }
    runtime.updateMatchTiles();
  };

  const placeTileElement = (element, tile) => {
    element.style.left = `${tile.x}%`;
    element.style.top = `${tile.y}%`;
  };

  const createTileElement = (tile) => {
    const isSymbol = tile.kind === "symbol";
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.tileId = tile.tileId;
    button.setAttribute("aria-label", tile.ariaLabel);
    const label = document.createElement("strong");
    label.className = isSymbol ? "answer-symbol" : "answer-sound";
    label.textContent = tile.primary;
    button.append(label);
    if (isSymbol) {
      label.dir = runtime.getActiveScript().textDirection;
    } else {
      const detail = document.createElement("span");
      detail.className = "answer-detail";
      detail.textContent = tile.secondary;
      button.append(detail);
    }
    button.addEventListener("pointerdown", runtime.onMatchTilePointerDown);
    return button;
  };

  // Each tile keeps one element for the whole round, so a result never reorders the board.
  runtime.updateMatchTiles = () => {
    const leftover = new Map(Array.from(elements.answerGrid.querySelectorAll("[data-tile-id]")).map((element) => [element.dataset.tileId, element]));
    if (!leftover.size) {
      elements.answerGrid.replaceChildren();
    }
    runtime.getVisibleTiles().forEach((tile) => {
      let button = leftover.get(tile.tileId);
      leftover.delete(tile.tileId);
      if (!button) {
        button = createTileElement(tile);
        elements.answerGrid.append(button);
      }
      const isPending = matchState.pendingTileIds.includes(tile.tileId);
      button.className = `answer-card ${tile.kind === "symbol" ? "is-symbol" : "is-cue"}`;
      button.classList.toggle("is-selected", matchState.selectedTileId === tile.tileId);
      button.classList.toggle("is-dragging", matchState.draggingTileId === tile.tileId && !matchState.locked);
      button.classList.toggle("is-correct", isPending && matchState.pendingResult === "correct");
      button.classList.toggle("is-wrong", isPending && matchState.pendingResult === "wrong");
      button.style.width = `${tile.w}px`;
      button.style.height = `${tile.h}px`;
      button.style.zIndex = String(tile.layer);
      button.firstElementChild.style.fontSize = `${tile.fontSize}px`;
      if (tile.kind === "symbol") {
        button.firstElementChild.style.transform = `translateY(${tile.shiftY}px)`;
      } else {
        const detail = button.lastElementChild;
        detail.hidden = tile.hintLines < 1;
        detail.style.fontSize = `${tile.hintSize}px`;
        detail.style.webkitLineClamp = String(Math.max(1, tile.hintLines));
      }
      placeTileElement(button, tile);
    });
    leftover.forEach((element) => element.remove());
  };

  // A resized board is laid out again, because the old spots could overlap.
  runtime.relayoutMatchBoard = () => {
    if (runtime.uiState.stage !== "match" || !matchState.active) {
      return;
    }
    if (!matchState.locked) {
      matchState.draggingTileId = "";
      matchState.draggingPointerId = null;
    }
    runtime.layoutMatchTiles();
    runtime.updateMatchTiles();
  };

  runtime.queueNextPrompt = () => {
    matchState.currentTiles = runtime.buildMatchTiles();
    elements.answerGrid.replaceChildren();
    runtime.layoutMatchTiles();
    matchState.selectedTileId = "";
    matchState.pendingTileIds = [];
    matchState.pendingResult = "";
    matchState.draggingTileId = "";
    matchState.draggingPointerId = null;
    matchState.resultRevealName = "";
    matchState.resultRevealCopy = "";
    matchState.resultRevealSymbol = "";
    runtime.renderCurrentPrompt();
  };

  runtime.stopMatchClock = () => {
    if (matchState.clockStarted) {
      matchState.elapsedMs = Date.now() - matchState.startedAt;
    }
    window.clearInterval(matchState.intervalId);
    matchState.intervalId = null;
    matchState.clockStarted = false;
  };

  runtime.finishRound = () => {
    matchState.active = false;
    matchState.locked = false;
    matchState.finishedAt = Date.now();
    runtime.stopMatchClock();
    runtime.updateGameStats();
    runtime.renderCurrentPrompt();
    runtime.playEffect("complete");

    const accuracy = runtime.formatAccuracy(matchState.correct, matchState.attempts);
    if (matchState.attempts) {
      const entry = {
        elapsedMs: matchState.elapsedMs,
        score: matchState.score,
        correct: matchState.correct,
        attempts: matchState.attempts,
        accuracy,
        pairs: matchState.totalPairs,
        mode: matchState.mode,
        date: new Date().toLocaleDateString()
      };
      const otherBoards = matchState.leaderboard.filter((run) => !isSameMatchBoard(run));
      const best = [...matchState.leaderboard.filter(isSameMatchBoard), entry]
        .sort((left, right) => (left.elapsedMs || Number.MAX_SAFE_INTEGER) - (right.elapsedMs || Number.MAX_SAFE_INTEGER) || right.score - left.score || right.correct - left.correct)
        .slice(0, 5);
      matchState.leaderboard = [...otherBoards, ...best];
      runtime.saveStoredArray(runtime.storageKey("match-leaderboard"), matchState.leaderboard);
      runtime.renderLeaderboard();
    }

    runtime.showSummary(`Board cleared in ${runtime.formatElapsed(matchState.elapsedMs)} with ${accuracy} accuracy.`);
    runtime.setMatchFeedback("Round complete. Start again when you want to chase a faster clear.", "success");
    elements.matchPromptLabel.textContent = "Round Complete";
    elements.matchLetterName.textContent = "Your final time is locked in.";
    elements.matchCopy.textContent = "Best times are kept for each script, set and number of pairs.";
  };

  runtime.beginMatchClockIfNeeded = () => {
    if (!matchState.active || matchState.clockStarted) {
      return;
    }
    matchState.clockStarted = true;
    matchState.startedAt = Date.now() - matchState.elapsedMs;
    window.clearInterval(matchState.intervalId);
    matchState.intervalId = window.setInterval(() => {
      matchState.elapsedMs = Date.now() - matchState.startedAt;
      runtime.updateGameStats();
    }, 100);
    runtime.setMatchFeedback("Stopwatch live. Drag each tile onto its match.", "info");
  };

  runtime.startRound = () => {
    window.clearTimeout(matchState.resultTimer);
    runtime.stopMatchClock();
    matchState.active = true;
    matchState.elapsedMs = 0;
    matchState.score = 0;
    matchState.streak = 0;
    matchState.correct = 0;
    matchState.attempts = 0;
    matchState.locked = false;
    matchState.clockStarted = false;
    matchState.startedAt = 0;
    runtime.hideSummary();
    runtime.queueNextPrompt();
    runtime.updateGameStats();
    runtime.setMatchFeedback("Board ready. The stopwatch starts when you drag your first tile.", "info");
  };

  runtime.resetRound = () => {
    const script = runtime.getActiveScript();
    // Without this, a result still on show would carry over into the next round.
    window.clearTimeout(matchState.resultTimer);
    runtime.stopMatchClock();
    matchState.active = false;
    matchState.elapsedMs = 0;
    matchState.score = 0;
    matchState.streak = 0;
    matchState.correct = 0;
    matchState.attempts = 0;
    matchState.totalPairs = 0;
    matchState.locked = false;
    matchState.currentTiles = [];
    matchState.selectedTileId = "";
    matchState.pendingTileIds = [];
    matchState.pendingResult = "";
    matchState.draggingTileId = "";
    matchState.draggingPointerId = null;
    matchState.clockStarted = false;
    matchState.startedAt = 0;
    matchState.resultRevealName = "";
    matchState.resultRevealCopy = "";
    matchState.resultRevealSymbol = "";
    runtime.hideSummary();
    runtime.updateGameStats();
    runtime.renderCurrentPrompt();
    if (script) {
      runtime.renderMatchControls();
      runtime.renderLeaderboard();
      runtime.setMatchFeedback(`Drag each ${matchState.mode === "words" ? "word onto its pronunciation" : "character onto its sound"}. The stopwatch starts on your first drag.`, "info");
    }
  };

  runtime.attemptMatchPair = (firstTileId, secondTileId) => {
    const firstTile = runtime.getTileById(firstTileId);
    const secondTile = runtime.getTileById(secondTileId);
    if (!firstTile || !secondTile || firstTile.tileId === secondTile.tileId) {
      matchState.locked = false;
      matchState.pendingTileIds = [];
      matchState.pendingResult = "";
      runtime.renderCurrentPrompt();
      return;
    }
    if (firstTile.kind === secondTile.kind) {
      matchState.locked = false;
      runtime.renderCurrentPrompt();
      return;
    }

    const symbolTile = firstTile.kind === "symbol" ? firstTile : secondTile;
    const cueTile = firstTile.kind === "cue" ? firstTile : secondTile;

    matchState.attempts += 1;
    matchState.pendingTileIds = [firstTile.tileId, secondTile.tileId];
    matchState.resultRevealName = symbolTile.revealName;
    matchState.resultRevealSymbol = symbolTile.primary;

    const about = matchState.mode === "words"
      ? `${symbolTile.primary} is ${symbolTile.revealName}, “${symbolTile.meaning}”.`
      : `${symbolTile.primary} is ${symbolTile.revealName} and matches ${symbolTile.answer}.`;
    // Compared by label, because two letters can share one: Й and Ы are both "y".
    if (symbolTile.answer === cueTile.answer) {
      const streakBonus = matchState.streak > 0 && (matchState.streak + 1) % 3 === 0 ? 5 : 0;
      matchState.pendingResult = "correct";
      matchState.correct += 1;
      matchState.streak += 1;
      matchState.score += 12 + streakBonus;
      matchState.resultRevealCopy = `${symbolTile.revealName} matches ${cueTile.primary}.`;
      runtime.playEffect("right");
      runtime.setMatchFeedback(
        `Correct. ${about}${streakBonus ? ` Bonus +${streakBonus}.` : ""}`,
        "success"
      );
      runtime.renderCurrentPrompt();
      runtime.updateGameStats();

      matchState.resultTimer = window.setTimeout(() => {
        if (!matchState.active) {
          return;
        }
        matchState.currentTiles = matchState.currentTiles.map((tile) => (
          matchState.pendingTileIds.includes(tile.tileId) ? { ...tile, matched: true } : tile
        ));
        matchState.selectedTileId = "";
        matchState.pendingTileIds = [];
        matchState.pendingResult = "";
        matchState.draggingTileId = "";
        matchState.draggingPointerId = null;
        matchState.locked = false;
        matchState.resultRevealName = "";
        matchState.resultRevealCopy = "";
        matchState.resultRevealSymbol = "";
        runtime.updateGameStats();
        if (!runtime.getVisibleTiles().length) {
          runtime.finishRound();
          return;
        }
        runtime.renderCurrentPrompt();
      }, 320);
      return;
    }

    matchState.pendingResult = "wrong";
    matchState.streak = 0;
    matchState.score = Math.max(0, matchState.score - 3);
    matchState.resultRevealCopy = `${symbolTile.revealName} matches ${symbolTile.answer}, not ${cueTile.primary}.`;
    runtime.playEffect("wrong");
    runtime.setMatchFeedback(
      `Not quite. ${about}`,
      "warning"
    );
    runtime.renderCurrentPrompt();
    runtime.updateGameStats();
    matchState.resultTimer = window.setTimeout(() => {
      if (!matchState.active) {
        return;
      }
      matchState.selectedTileId = "";
      matchState.pendingTileIds = [];
      matchState.pendingResult = "";
      matchState.draggingTileId = "";
      matchState.draggingPointerId = null;
      matchState.locked = false;
      matchState.resultRevealName = "";
      matchState.resultRevealCopy = "";
      matchState.resultRevealSymbol = "";
      runtime.renderCurrentPrompt();
    }, 420);
  };

  runtime.getBoardPositionFromEvent = (event, tile) => {
    const rect = elements.answerGrid.getBoundingClientRect();
    const halfW = tile.w / 2;
    const halfH = tile.h / 2;
    return {
      x: (runtime.clamp(event.clientX - rect.left - matchState.grabX, halfW, rect.width - halfW) / rect.width) * 100,
      y: (runtime.clamp(event.clientY - rect.top - matchState.grabY, halfH, rect.height - halfH) / rect.height) * 100
    };
  };

  runtime.getTileElement = (tileId) =>
    Array.from(elements.answerGrid.querySelectorAll("[data-tile-id]"))
      .find((element) => element.dataset.tileId === tileId) || null;

  runtime.findDropTarget = (sourceTileId) => {
    const sourceTile = runtime.getTileById(sourceTileId);
    if (!sourceTile) {
      return null;
    }
    const sourceElement = runtime.getTileElement(sourceTileId);
    const sourceRect = sourceElement?.getBoundingClientRect();
    if (!sourceRect) {
      return null;
    }
    let bestTarget = null;
    // On a full board a tile touches several others, so the one it covers most wins and a light brush is ignored.
    let bestShare = 0.12;
    runtime.getVisibleTiles().forEach((tile) => {
      if (tile.tileId === sourceTile.tileId || tile.kind === sourceTile.kind) {
        return;
      }
      const rect = runtime.getTileElement(tile.tileId)?.getBoundingClientRect();
      if (!rect) {
        return;
      }
      const overlapX = Math.min(sourceRect.right, rect.right) - Math.max(sourceRect.left, rect.left);
      const overlapY = Math.min(sourceRect.bottom, rect.bottom) - Math.max(sourceRect.top, rect.top);
      if (overlapX <= 0 || overlapY <= 0) {
        return;
      }
      const share = (overlapX * overlapY) / Math.min(sourceRect.width * sourceRect.height, rect.width * rect.height);
      if (share > bestShare) {
        bestShare = share;
        bestTarget = tile;
      }
    });
    return bestTarget;
  };

  runtime.onMatchTilePointerDown = (event) => {
    if (!matchState.active || matchState.locked || matchState.draggingTileId || event.button > 0) {
      return;
    }
    const tile = runtime.getTileById(event.currentTarget.dataset.tileId);
    if (!tile) {
      return;
    }
    event.preventDefault();
    runtime.beginMatchClockIfNeeded();
    const rect = elements.answerGrid.getBoundingClientRect();
    matchState.grabX = event.clientX - rect.left - (tile.x / 100) * rect.width;
    matchState.grabY = event.clientY - rect.top - (tile.y / 100) * rect.height;
    matchState.pressX = event.clientX;
    matchState.pressY = event.clientY;
    matchState.hasDragged = false;
    matchState.draggingTileId = tile.tileId;
    matchState.draggingPointerId = event.pointerId;
    matchState.selectedTileId = tile.tileId;
    // The tile in hand goes on top and stays there, so letting go never reorders the pile.
    tile.layer = Math.max(...matchState.currentTiles.map(({ layer }) => layer)) + 1;
    runtime.renderCurrentPrompt();
  };

  runtime.onMatchTilePointerMove = (event) => {
    if (!matchState.draggingTileId || event.pointerId !== matchState.draggingPointerId || matchState.locked) {
      return;
    }
    if (!matchState.hasDragged && Math.hypot(event.clientX - matchState.pressX, event.clientY - matchState.pressY) < 4) {
      return;
    }
    matchState.hasDragged = true;
    const tile = runtime.getTileById(matchState.draggingTileId);
    Object.assign(tile, runtime.getBoardPositionFromEvent(event, tile));
    placeTileElement(runtime.getTileElement(tile.tileId), tile);
  };

  runtime.onMatchTilePointerEnd = (event) => {
    if (!matchState.draggingTileId || event.pointerId !== matchState.draggingPointerId || matchState.locked) {
      return;
    }
    const draggingTileId = matchState.draggingTileId;
    const isDrop = matchState.hasDragged && event.type !== "pointercancel";
    const dropTarget = isDrop ? runtime.findDropTarget(draggingTileId) : null;
    if (!dropTarget) {
      matchState.draggingTileId = "";
      matchState.draggingPointerId = null;
      runtime.renderCurrentPrompt();
      return;
    }
    matchState.locked = true;
    runtime.attemptMatchPair(draggingTileId, dropTarget.tileId);
  };
})();

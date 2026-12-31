(function registerTrace() {
  const runtime = window.ScriptLearningRuntime;
  const { elements, traceState } = runtime;

  let traceTargetCanvas = null;
  let traceTargetCtx = null;
  let traceInkCanvas = null;
  let traceInkCtx = null;
  let fontReadyPromise = Promise.resolve();

  const WORD_BOARD = { width: 400, height: 200 };
  const LETTER_DEMO_SCALE = 2;
  const WORD_DEMO_SCALE = 1;
  const WORD_DEMO_SPEED = 240;
  const DEMO_LEAD_IN = 350;
  const DEMO_UNITS_PER_SECOND = 130;
  const DEMO_MIN_STROKE_MS = 320;
  const DEMO_DAB_MS = 240;
  const DEMO_PAUSE_MS = 240;
  const DEMO_FEATHER = 0.03;
  const ORDER_MIN_VISITED = 0.25;
  const PEN_TO_SCRIPT = 0.75;
  const MAP_PADDING = 16;
  const MAP_WRAP_STROKES = 8;
  const wordCache = {};

  const wordNotes = {
    arabic: "Write the joined letters right to left without lifting the pen, then add the dots and any top strokes.",
    korean: "Write each block in order: first consonant, vowel, then final consonant.",
    cyrillic: "Part of the Russian pangram that uses all 33 letters: Съешь же ещё этих мягких французских булок да выпей чаю."
  };

  runtime.getTraceWords = () => {
    const script = runtime.getActiveScript();
    if (!script) {
      return [];
    }
    if (!wordCache[script.id]) {
      wordCache[script.id] = (window.ScriptLearningTraceWords?.[script.id] || []).map((item) => ({
        id: `w:${item.translit}`,
        isWord: true,
        symbol: item.word,
        name: item.translit,
        nativeName: item.word,
        speechText: item.word,
        meaning: item.meaning,
        note: wordNotes[script.id],
        path: item.path,
        box: item.box,
        scale: item.scale,
        strokes: item.strokes,
        rules: { before: item.before, dir: item.dir, marks: item.marks }
      }));
    }
    return wordCache[script.id];
  };

  runtime.getTraceItems = () => (traceState.traceMode === "words" ? runtime.getTraceWords() : runtime.getActiveLetters());

  runtime.hydrateLetterSelect = () => {
    const items = runtime.getTraceItems();
    elements.letterSelect.innerHTML = "";
    items.forEach((entry) => {
      const option = document.createElement("option");
      option.value = entry.id;
      option.textContent = entry.isWord ? `${entry.symbol} - ${entry.name} (${entry.meaning})` : `${entry.symbol} - ${entry.name}`;
      elements.letterSelect.append(option);
    });
    if (!items.some((entry) => entry.id === traceState.currentLetterId)) {
      traceState.currentLetterId = items[0]?.id || "";
    }
    elements.letterSelect.value = traceState.currentLetterId;
    elements.traceTypeLetters.classList.toggle("is-active", traceState.traceMode !== "words");
    elements.traceTypeWords.classList.toggle("is-active", traceState.traceMode === "words");
  };

  runtime.setTraceMode = (mode) => {
    if (traceState.traceMode === mode) {
      return;
    }
    traceState.traceMode = mode;
    traceState.currentLetterId = "";
    runtime.hydrateLetterSelect();
    runtime.selectTraceLetter(traceState.currentLetterId);
  };

  runtime.primeFont = (script) => {
    if (document.fonts && document.fonts.load) {
      fontReadyPromise = document.fonts.load(script.fontLoad).catch(() => undefined);
      return;
    }
    fontReadyPromise = Promise.resolve();
  };

  runtime.getCurrentTraceLetter = () => {
    const script = runtime.getActiveScript();
    if (!script) {
      return null;
    }
    return traceState.currentLetterId.startsWith("w:")
      ? runtime.getTraceWords().find((entry) => entry.id === traceState.currentLetterId) || null
      : script.letterById[traceState.currentLetterId] || null;
  };

  runtime.updateMasteryChip = () => {
    const items = runtime.getTraceItems();
    elements.masteryCount.textContent = `${items.filter((entry) => traceState.masteredIds.has(entry.id)).length} / ${items.length}`;
  };

  runtime.setTraceMessage = (message, tone = "info") => {
    elements.traceMessage.textContent = message;
    elements.traceMessage.className = `feedback ${tone}`;
  };

  runtime.clearTraceInkBuffers = () => {
    if (traceInkCtx) {
      traceInkCtx.clearRect(0, 0, traceState.boardW, traceState.boardH);
    }
  };

  runtime.resetPenRecord = () => {
    traceState.inkLength = 0;
    traceState.inkOnTarget = 0;
    traceState.penClock = 0;
    traceState.strokeVisits = traceState.strokes.map(({ points }) => ({
      first: new Float64Array(points.length).fill(-1),
      last: new Float64Array(points.length).fill(-1)
    }));
  };

  runtime.resetTraceSession = () => {
    runtime.clearDemoTimers();
    traceState.completed = false;
    traceState.isDrawing = false;
    traceState.currentPointerId = null;
    traceState.currentStrokePoints = [];
    traceState.committedStrokePoints = {};
    traceState.coverage = 0;
    traceState.rowCoverage = 0;
    traceState.colCoverage = 0;
    traceState.spanCoverage = 0;
    traceState.accuracy = 0;
    traceState.inkLength = 0;
    traceState.inkOnTarget = 0;
    traceState.accuracyMask = null;
    traceState.strokes = [];
    traceState.strokeVisits = [];
    elements.traceMap.replaceChildren();
    traceState.mapStrokes = [];
    traceState.penClock = 0;
    traceState.rules = null;
    traceState.demo = null;
    traceState.targetReady = false;
    traceState.targetSamples = [];
    traceState.targetRows = [];
    traceState.targetCols = [];
    traceState.dominantAxis = "balanced";
    traceState.targetGlyph = { fontSize: 140, x: 100, y: 112 };
    runtime.clearTraceInkBuffers();
  };

  runtime.setupTraceBoard = () => {
    elements.traceBoard.style.touchAction = "none";
    traceTargetCanvas = document.createElement("canvas");
    traceTargetCtx = traceTargetCanvas.getContext("2d", { willReadFrequently: true });
    traceInkCanvas = document.createElement("canvas");
    traceInkCtx = traceInkCanvas.getContext("2d", { willReadFrequently: true });
    runtime.sizeTraceBoard(null);
  };

  // Words get a wide board. Their thinner strokes get a finer pen, in proportion.
  runtime.sizeTraceBoard = (entry) => {
    const isWord = Boolean(entry?.isWord);
    const width = isWord ? WORD_BOARD.width : runtime.TRACE_SIZE;
    const height = isWord ? WORD_BOARD.height : runtime.TRACE_SIZE;
    traceState.penScale = isWord ? entry.scale : 1;
    elements.tracePanel.classList.toggle("is-words", isWord);
    if (traceState.boardW === width && traceState.boardH === height) {
      return;
    }
    traceState.boardW = width;
    traceState.boardH = height;
    [traceTargetCanvas, traceInkCanvas].forEach((canvas) => {
      canvas.width = width;
      canvas.height = height;
    });
    elements.traceBoard.setAttribute("viewBox", `0 0 ${width} ${height}`);
  };

  // Marks every point close enough to the glyph for ink there to count as accurate.
  // Samples are 2 units apart, so the radius gets one extra unit to close the gaps.
  runtime.buildAccuracyMask = (samples) => {
    const { boardW: width, boardH: height } = traceState;
    const radius = Math.max(3, Math.round(runtime.TRACE_ACCURACY_TOLERANCE * traceState.penScale)) + 1;
    const offsets = [];
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (dx * dx + dy * dy <= radius * radius) {
          offsets.push([dx, dy]);
        }
      }
    }
    const mask = new Uint8Array(width * height);
    samples.forEach(({ x, y }) => {
      offsets.forEach(([dx, dy]) => {
        const px = x + dx;
        const py = y + dy;
        if (px >= 0 && px < width && py >= 0 && py < height) {
          mask[py * width + px] = 1;
        }
      });
    });
    return mask;
  };

  // Pen paths are stored as fractions of the letter's ink box, so they still fit a substituted font.
  runtime.buildTraceStrokes = (script, entry, imageData) => {
    const { boardW: width, boardH: height } = traceState;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (imageData[(y * width + x) * 4 + 3] > 24) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    traceState.inkBox = { minX, minY, maxX, maxY };
    const authored = entry.strokes || window.ScriptLearningStrokes?.[script.id]?.[entry.id] || [];
    return authored.map((stroke) => {
      const corners = stroke.map(([u, v]) => ({ x: minX + u * (maxX - minX), y: minY + v * (maxY - minY) }));
      const points = [corners[0]];
      let length = 0;
      corners.slice(1).forEach((corner, index) => {
        const from = corners[index];
        const span = Math.hypot(corner.x - from.x, corner.y - from.y);
        const steps = Math.max(1, Math.ceil(span / runtime.TRACE_STROKE_STEP));
        for (let step = 1; step <= steps; step += 1) {
          points.push({ x: from.x + ((corner.x - from.x) * step) / steps, y: from.y + ((corner.y - from.y) * step) / steps });
        }
        length += span;
      });
      return { points, length };
    });
  };

  // How thick the script usually is, measured across the ink at the points along its strokes.
  runtime.measureScriptThickness = (imageData) => {
    const { boardW: width, boardH: height } = traceState;
    const isInk = (x, y) => x >= 0 && y >= 0 && x < width && y < height && imageData[(Math.round(y) * width + Math.round(x)) * 4 + 3] > 96;
    const rayLength = (x, y, dx, dy) => {
      let length = 0;
      while (length < 60 && isInk(x + dx * (length + 1), y + dy * (length + 1))) {
        length += 1;
      }
      return length;
    };
    const axes = [[1, 0], [0, 1], [Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]];
    const widths = [];
    traceState.strokes.forEach(({ points }) => {
      if (points.length === 1) {
        return;
      }
      points.forEach((point, index) => {
        if (index % 3 === 0 && isInk(point.x, point.y)) {
          widths.push(Math.min(...axes.map(([dx, dy]) => rayLength(point.x, point.y, dx, dy) + rayLength(point.x, point.y, -dx, -dy) + 1)));
        }
      });
    });
    widths.sort((a, b) => a - b);
    return widths.length ? widths[Math.floor(widths.length / 2)] : 8;
  };

  runtime.prepareTraceTarget = () => {
    const script = runtime.getActiveScript();
    const entry = runtime.getCurrentTraceLetter();
    const targetLetterId = entry?.id;
    if (!script || !entry || !traceTargetCtx) {
      return Promise.resolve();
    }

    traceState.targetReady = false;
    traceState.targetSamples = [];
    traceState.coverage = 0;
    traceState.rowCoverage = 0;
    traceState.colCoverage = 0;
    traceState.spanCoverage = 0;
    traceTargetCtx.clearRect(0, 0, traceState.boardW, traceState.boardH);

    return fontReadyPromise.catch(() => undefined).then(() => {
      if (traceState.currentLetterId !== targetLetterId) {
        return;
      }

      const { boardW, boardH } = traceState;
      const isWord = Boolean(entry.isWord);
      traceTargetCtx.clearRect(0, 0, boardW, boardH);
      traceTargetCtx.fillStyle = "#143f3d";

      if (entry.path) {
        traceState.targetGlyph = { path: entry.path };
        traceTargetCtx.fill(new Path2D(entry.path));
      } else {
        let fontSize = isWord ? 190 : 168;
        const minSize = isWord ? 40 : 78;
        const widthLimit = isWord ? 360 : 130;
        const heightLimit = isWord ? 150 : 122;
        let metrics = null;
        let width = 0;
        let height = 0;
        traceTargetCtx.textAlign = "center";
        traceTargetCtx.textBaseline = "alphabetic";
        traceTargetCtx.direction = script.textDirection;

        while (fontSize >= minSize) {
          traceTargetCtx.font = `${fontSize}px ${script.glyphFont}`;
          metrics = traceTargetCtx.measureText(entry.symbol);
          width = (metrics.actualBoundingBoxLeft || 0) + (metrics.actualBoundingBoxRight || 0) || metrics.width;
          height = (metrics.actualBoundingBoxAscent || 0) + (metrics.actualBoundingBoxDescent || 0) || fontSize * 0.9;
          if (width <= widthLimit && height <= heightLimit) {
            break;
          }
          fontSize -= isWord ? 4 : 6;
        }

        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.6;
        const descent = metrics.actualBoundingBoxDescent || fontSize * 0.2;
        const x = boardW / 2;
        const y = boardH / 2 + (isWord ? 0 : 8) + (ascent - descent) / 2;
        traceState.targetGlyph = { fontSize, x, y };
        traceTargetCtx.font = `${fontSize}px ${script.glyphFont}`;
        traceTargetCtx.fillText(entry.symbol, x, y);
      }

      const imageData = traceTargetCtx.getImageData(0, 0, boardW, boardH).data;
      const samples = [];
      const rowSet = new Set();
      const colSet = new Set();
      let minX = boardW;
      let minY = boardH;
      let maxX = 0;
      let maxY = 0;

      for (let yIndex = 0; yIndex < boardH; yIndex += 2) {
        for (let xIndex = 0; xIndex < boardW; xIndex += 2) {
          const alpha = imageData[(yIndex * boardW + xIndex) * 4 + 3];
          if (alpha > 24) {
            samples.push({ x: xIndex, y: yIndex });
            rowSet.add(yIndex);
            colSet.add(xIndex);
            minX = Math.min(minX, xIndex);
            minY = Math.min(minY, yIndex);
            maxX = Math.max(maxX, xIndex);
            maxY = Math.max(maxY, yIndex);
          }
        }
      }

      traceState.accuracyMask = runtime.buildAccuracyMask(samples);
      traceState.strokes = runtime.buildTraceStrokes(script, entry, imageData);
      traceState.inkWidth = Math.max(3, runtime.measureScriptThickness(imageData) * PEN_TO_SCRIPT);
      traceState.rules = entry.rules || window.ScriptLearningStrokeRules?.[script.id]?.[entry.id] || null;
      traceState.ownStrokePoints = runtime.findOwnStrokePoints();
      runtime.resetPenRecord();
      traceState.targetSamples = runtime.shuffle(samples).slice(0, Math.min(isWord ? 1800 : 900, samples.length));
      traceState.targetRows = [...rowSet];
      traceState.targetCols = [...colSet];
      traceState.dominantAxis = maxY - minY > (maxX - minX) * 1.25 ? "vertical" : maxX - minX > (maxY - minY) * 1.25 ? "horizontal" : "balanced";
      traceState.targetReady = true;
      runtime.renderTracePanel();
    });
  };

  runtime.renderTraceGuide = () => {
    const script = runtime.getActiveScript();
    const entry = runtime.getCurrentTraceLetter();
    elements.traceBoard.innerHTML = "";
    if (!script || !entry) {
      return;
    }

    const { boardW, boardH } = traceState;
    const guideFrame = document.createElementNS(runtime.SVG_NS, "rect");
    guideFrame.setAttribute("x", "18");
    guideFrame.setAttribute("y", "18");
    guideFrame.setAttribute("width", String(boardW - 36));
    guideFrame.setAttribute("height", String(boardH - 36));
    guideFrame.setAttribute("rx", "24");
    guideFrame.setAttribute("fill", "none");
    guideFrame.setAttribute("stroke", "#ffffff");
    guideFrame.setAttribute("stroke-opacity", "0.14");
    guideFrame.setAttribute("stroke-width", "1.5");
    guideFrame.setAttribute("stroke-dasharray", "5 7");
    elements.traceBoard.append(guideFrame);

    const guideLayer = document.createElementNS(runtime.SVG_NS, "g");
    const inkLayer = document.createElementNS(runtime.SVG_NS, "g");
    const inkWidth = String(traceState.inkWidth);
    const glyphFill = traceState.completed ? "rgba(61, 220, 151, 0.32)" : "rgba(255, 255, 255, 0.2)";
    if (traceState.targetGlyph.path) {
      const outline = document.createElementNS(runtime.SVG_NS, "path");
      outline.setAttribute("class", "trace-guide-glyph");
      outline.setAttribute("d", traceState.targetGlyph.path);
      outline.setAttribute("fill", glyphFill);
      guideLayer.append(outline);
    } else {
      const glyph = document.createElementNS(runtime.SVG_NS, "text");
      glyph.setAttribute("class", "trace-guide-glyph");
      glyph.setAttribute("x", traceState.targetGlyph.x);
      glyph.setAttribute("y", traceState.targetGlyph.y);
      glyph.setAttribute("text-anchor", "middle");
      glyph.setAttribute("direction", script.textDirection);
      glyph.setAttribute("font-family", script.glyphFont);
      glyph.setAttribute("font-size", String(traceState.targetGlyph.fontSize));
      glyph.setAttribute("fill", glyphFill);
      glyph.textContent = entry.symbol;
      guideLayer.append(glyph);
    }

    const appendInkPath = (points) => {
      if (!points || points.filter(Boolean).length < 2) {
        return;
      }
      const path = document.createElementNS(runtime.SVG_NS, "path");
      const segments = [];
      let shouldMove = true;
      points.forEach((point) => {
        if (!point) {
          shouldMove = true;
          return;
        }
        segments.push(`${shouldMove ? "M" : "L"} ${point.x} ${point.y}`);
        shouldMove = false;
      });
      path.setAttribute("d", segments.join(" "));
      path.setAttribute("class", "trace-ink");
      path.style.strokeWidth = inkWidth;
      inkLayer.append(path);
    };

    Object.values(traceState.committedStrokePoints).forEach((points) => appendInkPath(points));
    if (traceState.currentStrokePoints.length) {
      appendInkPath(traceState.currentStrokePoints);
    }
    elements.traceBoard.append(guideLayer, inkLayer);
  };

  runtime.renderTracePanel = () => {
    const script = runtime.getActiveScript();
    const entry = runtime.getCurrentTraceLetter();
    if (!script || !entry) {
      return;
    }

    if (entry.path) {
      const [left, top, width, height] = entry.box;
      const svg = document.createElementNS(runtime.SVG_NS, "svg");
      svg.setAttribute("viewBox", `${left} ${top} ${width} ${height}`);
      svg.setAttribute("class", "trace-word-outline");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", entry.symbol);
      const outline = document.createElementNS(runtime.SVG_NS, "path");
      outline.setAttribute("d", entry.path);
      outline.setAttribute("fill", "currentColor");
      svg.append(outline);
      elements.traceSymbol.replaceChildren(svg);
    } else {
      elements.traceSymbol.textContent = entry.symbol;
    }
    elements.traceSymbol.style.fontFamily = script.glyphFont;
    elements.traceSymbol.dir = script.textDirection;
    elements.traceName.textContent = entry.nativeName ? `${entry.name} • ${entry.nativeName}` : entry.name;
    elements.traceSound.textContent = entry.isWord ? entry.meaning : `${entry.speechText} - ${entry.soundLabel} - ${entry.soundHint}`;
    elements.traceNoteCopy.textContent = entry.note;

    if (traceState.completed) {
      elements.traceStatus.textContent = "Character complete";
      elements.traceCompleteBadge.classList.remove("is-hidden");
    } else if (!traceState.targetReady) {
      elements.traceStatus.textContent = "Preparing trace guide";
      elements.traceCompleteBadge.classList.add("is-hidden");
    } else {
      elements.traceStatus.textContent = `Coverage ${Math.round(traceState.coverage * 100)}% • Span ${Math.round(traceState.spanCoverage * 100)}%`;
      elements.traceCompleteBadge.classList.add("is-hidden");
    }

    runtime.renderTraceGuide();
    runtime.updateMasteryChip();
    runtime.updateTraceStatus();
  };

  runtime.updateTraceStatus = () => {
    if (traceState.completed) {
      elements.traceStatus.textContent = "Complete";
      elements.traceCompleteBadge.classList.remove("is-hidden");
      return;
    }
    if (!traceState.targetReady) {
      elements.traceStatus.textContent = "Preparing";
      elements.traceCompleteBadge.classList.add("is-hidden");
      return;
    }
    elements.traceStatus.textContent = `Coverage ${Math.round(traceState.coverage * 100)}% | Accuracy ${traceState.inkLength ? `${Math.round(traceState.accuracy * 100)}%` : "--"}`;
    elements.traceCompleteBadge.classList.add("is-hidden");
  };

  runtime.resetTracingForCurrentLetter = () => {
    const script = runtime.getActiveScript();
    const letterId = traceState.currentLetterId;
    if (!script || !letterId) {
      return;
    }

    const entry = runtime.getCurrentTraceLetter();
    const noun = entry?.isWord ? "word" : "letter";
    runtime.resetTraceSession();
    runtime.sizeTraceBoard(entry);
    runtime.renderTracePanel();
    runtime.setTraceMessage(`Loading the ${script.name} glyph for tracing.`, "info");
    runtime.prepareTraceTarget().then(() => {
      if (traceState.currentLetterId !== letterId) {
        return;
      }
      runtime.setTraceMessage(traceState.masteredIds.has(letterId) ? `Already mastered. Trace this ${noun} again to reinforce the shape.` : `Trace the ${noun}. Replay strokes shows the order again.`, "info");
      runtime.renderStrokeMap();
      const animate = traceState.demoPending && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      traceState.demoPending = false;
      if (animate) {
        runtime.playStrokeDemo();
      } else {
        runtime.showStrokeDemoStill();
      }
    });
  };

  runtime.selectTraceLetter = (letterId) => {
    if (!letterId) {
      return;
    }
    runtime.stopAllLetterAudio();
    traceState.currentLetterId = letterId;
    traceState.demoPending = true;
    elements.letterSelect.value = letterId;
    runtime.resetTracingForCurrentLetter();
  };

  runtime.getPointFromPointerEvent = (event) => {
    const rect = elements.traceBoard.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * traceState.boardW,
      y: ((event.clientY - rect.top) / rect.height) * traceState.boardH
    };
  };

  runtime.drawToInkCanvas = (from, to) => {
    if (!from || !to || !traceInkCtx) {
      return;
    }
    traceInkCtx.strokeStyle = "#104e6f";
    traceInkCtx.lineWidth = runtime.TRACE_COVERAGE_BRUSH * traceState.penScale;
    traceInkCtx.lineCap = "round";
    traceInkCtx.lineJoin = "round";
    traceInkCtx.beginPath();
    traceInkCtx.moveTo(from.x, from.y);
    traceInkCtx.lineTo(to.x, to.y);
    traceInkCtx.stroke();
  };

  runtime.measureInkAccuracy = (from, to) => {
    const { accuracyMask } = traceState;
    if (!accuracyMask || !from || !to) {
      return;
    }
    const { boardW: size, boardH } = traceState;
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y)));
    for (let step = 1; step <= steps; step += 1) {
      const px = Math.round(from.x + ((to.x - from.x) * step) / steps);
      const py = Math.round(from.y + ((to.y - from.y) * step) / steps);
      traceState.inkLength += 1;
      if (px >= 0 && px < size && py >= 0 && py < boardH && accuracyMask[py * size + px]) {
        traceState.inkOnTarget += 1;
      }
    }
    traceState.accuracy = traceState.inkOnTarget / traceState.inkLength;
  };

  // Times when the pen reached each point of each stroke, which is all the order check needs.
  runtime.recordStrokeVisits = (from, to) => {
    const reach = (runtime.TRACE_COVERAGE_BRUSH * traceState.penScale) / 2;
    const reachSquared = reach * reach;
    const span = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(span / 2));
    for (let step = 1; step <= steps; step += 1) {
      const x = from.x + ((to.x - from.x) * step) / steps;
      const y = from.y + ((to.y - from.y) * step) / steps;
      const clock = traceState.penClock + (span * step) / steps;
      traceState.strokes.forEach(({ points }, strokeIndex) => {
        const { first, last } = traceState.strokeVisits[strokeIndex];
        points.forEach((point, index) => {
          const dx = point.x - x;
          const dy = point.y - y;
          if (dx * dx + dy * dy <= reachSquared) {
            if (first[index] < 0) {
              first[index] = clock;
            }
            last[index] = clock;
          }
        });
      });
    }
    traceState.penClock += span + 1;
  };

  runtime.applyPenSegment = (from, to) => {
    runtime.drawToInkCanvas(from, to);
    runtime.measureInkAccuracy(from, to);
    runtime.recordStrokeVisits(from, to);
  };

  // Points of a stroke that no other stroke's pen would touch. Only these can show when it was
  // really drawn: where a tick leaves a stem, drawing the stem already "reaches" the tick.
  runtime.findOwnStrokePoints = () => {
    // A hand wobbles, so a little more than the pen's own width counts as shared.
    const reach = runtime.TRACE_COVERAGE_BRUSH * traceState.penScale * 0.8;
    const reachSquared = reach * reach;
    return traceState.strokes.map(({ points }, strokeIndex) => {
      const own = [];
      points.forEach((point, index) => {
        const shared = traceState.strokes.some((other, otherIndex) => otherIndex !== strokeIndex && other.points.some((near) => {
          const dx = near.x - point.x;
          const dy = near.y - point.y;
          return dx * dx + dy * dy <= reachSquared;
        }));
        if (!shared) {
          own.push(index);
        }
      });
      return own;
    });
  };

  const sortedVisits = (values) => [...values].filter((value) => value >= 0).sort((a, b) => a - b);
  const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

  // Compares the pen's timing with the stroke order rules. A rule is skipped when too little of
  // its stroke was reached, because then the timing says nothing about it.
  runtime.findOrderIssue = () => {
    const { rules, strokes, strokeVisits } = traceState;
    if (!rules) {
      return null;
    }
    const firsts = strokeVisits.map(({ first }) => sortedVisits(first));
    const reached = strokes.map(({ points }, index) => firsts[index].length / points.length >= ORDER_MIN_VISITED);
    const ownTimes = traceState.ownStrokePoints.map((own, index) => own.map((point) => strokeVisits[index].first[point]));
    const ownSorted = ownTimes.map(sortedVisits);
    const median = (index) => ownSorted[index][Math.floor(ownSorted[index].length / 2)];
    const isMark = (index) => strokes[index].points.length === 1 || rules.marks?.includes(index);
    const marks = [];
    const sequence = [];
    (rules.before || []).forEach((pair) => (isMark(pair[1]) ? marks : sequence).push(pair));

    for (const [body, mark] of marks) {
      if (reached[body] && reached[mark]) {
        // The dot's last touch, since drawing the body can brush past a dot that sits close to it.
        const markTime = sortedVisits(strokeVisits[mark].last).pop();
        if (markTime < firsts[body][Math.floor(firsts[body].length * 0.1)]) {
          return { type: "mark", dab: strokes[mark].points.length === 1 };
        }
      }
    }
    for (const [earlier, later] of sequence) {
      if (reached[earlier] && reached[later] && ownSorted[earlier].length && ownSorted[later].length && median(earlier) > median(later)) {
        return { type: "order", earlier, later };
      }
    }
    for (const index of rules.dir || []) {
      if (reached[index]) {
        const times = ownTimes[index];
        const third = Math.floor(times.length / 3);
        if (!third) {
          continue;
        }
        const opening = sortedVisits(times.slice(0, third));
        const closing = sortedVisits(times.slice(times.length - third));
        if (opening.length && closing.length && average(opening) > average(closing)) {
          return { type: "direction", index };
        }
      }
    }
    return null;
  };

  runtime.describeOrderIssue = (issue, entry) => {
    if (issue.type === "mark") {
      return issue.dab ? "Complete, but the dots normally come after the main stroke." : "Complete, but that mark normally comes after the main stroke.";
    }
    if (issue.type === "order") {
      return `Complete, but stroke ${issue.earlier + 1} normally comes before stroke ${issue.later + 1}.`;
    }
    if (entry.isWord && runtime.getActiveScript().id === "arabic") {
      return "Complete, but Arabic is normally written from right to left.";
    }
    return `Complete, but stroke ${issue.index + 1} normally runs the other way.`;
  };

  runtime.updateTraceCoverage = () => {
    if (!traceState.targetSamples.length || !traceInkCtx) {
      traceState.coverage = 0;
      traceState.rowCoverage = 0;
      traceState.colCoverage = 0;
      traceState.spanCoverage = 0;
      return;
    }
    const inkData = traceInkCtx.getImageData(0, 0, traceState.boardW, traceState.boardH).data;
    let covered = 0;
    const coveredRows = new Set();
    const coveredCols = new Set();
    traceState.targetSamples.forEach((sample) => {
      const index = (Math.round(sample.y) * traceState.boardW + Math.round(sample.x)) * 4 + 3;
      if (inkData[index] > 10) {
        covered += 1;
        coveredRows.add(sample.y);
        coveredCols.add(sample.x);
      }
    });
    traceState.coverage = covered / traceState.targetSamples.length;
    traceState.rowCoverage = traceState.targetRows.length ? coveredRows.size / traceState.targetRows.length : 0;
    traceState.colCoverage = traceState.targetCols.length ? coveredCols.size / traceState.targetCols.length : 0;
    traceState.spanCoverage = traceState.dominantAxis === "vertical" ? traceState.rowCoverage : traceState.dominantAxis === "horizontal" ? traceState.colCoverage : (traceState.rowCoverage + traceState.colCoverage) / 2;
    runtime.updateTraceStatus();
  };

  runtime.finalizeTraceCompletion = () => {
    traceState.completed = true;
    traceState.masteredIds.add(traceState.currentLetterId);
    runtime.saveStoredArray(runtime.storageKey("mastery"), [...traceState.masteredIds]);
    runtime.renderTracePanel();
    const entry = runtime.getCurrentTraceLetter();
    const issue = runtime.findOrderIssue();
    if (issue) {
      runtime.setTraceMessage(`${runtime.describeOrderIssue(issue, entry)} Watch the strokes beside the board.`, "warning");
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        runtime.playStrokeDemo();
      }
    } else {
      runtime.setTraceMessage("Complete! Keep drawing, or clear the board to go again.", "success");
    }
    runtime.playEffect("right");
    runtime.playLetterSound(entry, { delay: runtime.CHOICE_SPEECH_DELAY });
  };

  // A dot needs a dab on it; a line needs the pen along most of it, with no long stretch skipped.
  runtime.hasUntracedStroke = () => {
    const size = traceState.boardW;
    const maxGap = runtime.TRACE_STROKE_MAX_GAP * Math.max(0.6, traceState.penScale);
    const ink = traceInkCtx.getImageData(0, 0, size, traceState.boardH).data;
    const isInked = ({ x, y }) => ink[(Math.round(y) * size + Math.round(x)) * 4 + 3] > 10;
    return traceState.strokes.some(({ points }) => {
      if (points.length === 1) {
        return !isInked(points[0]);
      }
      let visited = 0;
      let gap = 0;
      let longestGap = 0;
      points.forEach((point) => {
        if (isInked(point)) {
          visited += 1;
          gap = 0;
        } else {
          gap += 1;
          longestGap = Math.max(longestGap, gap);
        }
      });
      return visited / points.length < runtime.TRACE_STROKE_COVERAGE || longestGap * runtime.TRACE_STROKE_STEP > maxGap;
    });
  };

  // Returns what is still missing, or null when the trace passes.
  runtime.findTraceProblem = () => {
    const noun = runtime.getCurrentTraceLetter()?.isWord ? "word" : "letter";
    runtime.updateTraceCoverage();
    if (traceState.coverage < runtime.TRACE_COVERAGE_THRESHOLD) {
      return { message: "Keep tracing the highlighted shape.", tone: "info" };
    }
    if (runtime.hasUntracedStroke()) {
      return { message: `Keep going, part of this ${noun} is still untraced.`, tone: "info" };
    }
    if (traceState.accuracy < runtime.TRACE_ACCURACY_THRESHOLD) {
      return { message: "The shape is covered, but too much ink is outside it. Clear and try again.", tone: "warning" };
    }
    return null;
  };

  // Judged only when the pen lifts, so finishing never interrupts a stroke.
  runtime.evaluateTrace = () => {
    if (traceState.completed || !traceState.targetReady) {
      return;
    }
    const problem = runtime.findTraceProblem();
    if (problem) {
      runtime.setTraceMessage(problem.message, problem.tone);
    } else {
      runtime.finalizeTraceCompletion();
    }
  };

  // Takes back the last pen stroke by redrawing all the others. A letter already mastered stays mastered.
  runtime.undoTraceStroke = () => {
    const keys = Object.keys(traceState.committedStrokePoints).map(Number).sort((a, b) => a - b);
    if (traceState.isDrawing || !traceState.targetReady) {
      return;
    }
    if (!keys.length) {
      runtime.setTraceMessage("Nothing to undo.", "info");
      return;
    }
    delete traceState.committedStrokePoints[keys[keys.length - 1]];
    runtime.clearTraceInkBuffers();
    runtime.resetPenRecord();
    keys.slice(0, -1).forEach((key) => {
      const points = traceState.committedStrokePoints[key];
      points.slice(1).forEach((point, index) => {
        if (point && points[index]) {
          runtime.applyPenSegment(points[index], point);
        }
      });
    });
    traceState.accuracy = traceState.inkLength ? traceState.inkOnTarget / traceState.inkLength : 0;
    traceState.completed = !runtime.findTraceProblem() && traceState.completed;
    runtime.renderTracePanel();
    runtime.setTraceMessage(traceState.completed ? "Last stroke undone. Still complete." : "Last stroke undone.", "info");
  };

  runtime.onTracePointerDown = (event) => {
    if (!traceState.targetReady) {
      runtime.setTraceMessage("The trace guide is still loading.", "warning");
      return;
    }
    const point = runtime.getPointFromPointerEvent(event);
    traceState.isDrawing = true;
    traceState.currentPointerId = event.pointerId;
    if (traceState.currentStrokePoints.length) {
      traceState.currentStrokePoints.push(null);
    }
    // A second, nearly identical point lets a single tap draw and count as a dot.
    const tapEnd = { x: point.x + 0.01, y: point.y };
    traceState.currentStrokePoints.push(point, tapEnd);
    runtime.applyPenSegment(point, tapEnd);
    elements.traceBoard.setPointerCapture(event.pointerId);
    runtime.renderTraceGuide();
  };

  runtime.onTracePointerMove = (event) => {
    if (!traceState.isDrawing || event.pointerId !== traceState.currentPointerId) {
      return;
    }
    const point = runtime.getPointFromPointerEvent(event);
    const previousPoint = [...traceState.currentStrokePoints].reverse().find(Boolean);
    traceState.currentStrokePoints.push(point);
    runtime.applyPenSegment(previousPoint, point);
    runtime.updateTraceCoverage();
    runtime.renderTraceGuide();
  };

  runtime.onTracePointerEnd = (event) => {
    if (!traceState.isDrawing || event.pointerId !== traceState.currentPointerId) {
      return;
    }
    if (elements.traceBoard.hasPointerCapture(event.pointerId)) {
      elements.traceBoard.releasePointerCapture(event.pointerId);
    }
    traceState.isDrawing = false;
    traceState.currentPointerId = null;
    if (traceState.currentStrokePoints.length) {
      traceState.committedStrokeSerial = (traceState.committedStrokeSerial || 0) + 1;
      traceState.committedStrokePoints[traceState.committedStrokeSerial] = [...traceState.currentStrokePoints];
      traceState.currentStrokePoints = [];
    }
    runtime.renderTraceGuide();
    runtime.evaluateTrace();
  };

  // Works out when each pixel of the real letter appears: each belongs to its nearest point on a
  // pen path, so the fill keeps the font's exact shape and a dot cannot appear before its turn.
  runtime.buildStrokeDemo = () => {
    const script = runtime.getActiveScript();
    const entry = runtime.getCurrentTraceLetter();
    const { boardW, boardH, targetGlyph } = traceState;
    const scale = entry.isWord ? WORD_DEMO_SCALE : LETTER_DEMO_SCALE;
    const width = boardW * scale;
    const height = boardH * scale;
    const canvas = elements.traceDemoCanvas;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = width;
    canvas.height = height;

    const paintGlyph = (target, fill) => {
      target.fillStyle = fill;
      if (targetGlyph.path) {
        target.setTransform(scale, 0, 0, scale, 0, 0);
        target.fill(new Path2D(targetGlyph.path));
        target.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        target.textAlign = "center";
        target.textBaseline = "alphabetic";
        target.direction = script.textDirection;
        target.font = `${targetGlyph.fontSize * scale}px ${script.glyphFont}`;
        target.fillText(entry.symbol, targetGlyph.x * scale, targetGlyph.y * scale);
      }
    };

    const base = document.createElement("canvas");
    base.width = width;
    base.height = height;
    paintGlyph(base.getContext("2d"), "rgba(255, 255, 255, 0.2)");
    paintGlyph(ctx, getComputedStyle(canvas).getPropertyValue("--accent"));
    const image = ctx.getImageData(0, 0, width, height);

    const sampleX = [];
    const sampleY = [];
    const sampleStroke = [];
    const sampleShare = [];
    traceState.strokes.forEach(({ points }, strokeIndex) => {
      points.forEach((point, index) => {
        sampleX.push(point.x * scale);
        sampleY.push(point.y * scale);
        sampleStroke.push(strokeIndex);
        sampleShare.push(points.length > 1 ? index / (points.length - 1) : 0);
      });
    });

    const pixels = [];
    const alphas = [];
    const strokeOf = [];
    const shareOf = [];
    const dabReach = traceState.strokes.map(() => 1);
    for (let py = 0; py < height; py += 1) {
      for (let px = 0; px < width; px += 1) {
        const alpha = image.data[(py * width + px) * 4 + 3];
        if (!alpha) {
          continue;
        }
        let best = 0;
        let bestDistance = Infinity;
        for (let sample = 0; sample < sampleX.length; sample += 1) {
          const dx = sampleX[sample] - px;
          const dy = sampleY[sample] - py;
          const distance = dx * dx + dy * dy;
          if (distance < bestDistance) {
            bestDistance = distance;
            best = sample;
          }
        }
        const strokeIndex = sampleStroke[best];
        const isDab = traceState.strokes[strokeIndex].points.length === 1;
        const share = isDab ? Math.sqrt(bestDistance) : sampleShare[best];
        if (isDab) {
          dabReach[strokeIndex] = Math.max(dabReach[strokeIndex], share);
        }
        pixels.push(py * width + px);
        alphas.push(alpha);
        strokeOf.push(strokeIndex);
        shareOf.push(share);
      }
    }
    // Dabs grow outward from their centre.
    shareOf.forEach((share, index) => {
      const strokeIndex = strokeOf[index];
      if (traceState.strokes[strokeIndex].points.length === 1) {
        shareOf[index] = share / dabReach[strokeIndex];
      }
    });

    const speed = entry.isWord ? WORD_DEMO_SPEED : DEMO_UNITS_PER_SECOND;
    let clock = DEMO_LEAD_IN;
    const timeline = traceState.strokes.map(({ length, points }) => {
      const duration = points.length === 1 ? DEMO_DAB_MS : Math.max(DEMO_MIN_STROKE_MS, (length / speed) * 1000);
      const span = { start: clock, duration };
      clock += duration + DEMO_PAUSE_MS;
      return span;
    });
    return { ctx, image, base, scale, pixels, alphas, strokeOf, shareOf, timeline, end: clock - DEMO_PAUSE_MS };
  };

  const easeStroke = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

  runtime.drawStrokeDemoFrame = (demo, elapsed) => {
    const { ctx, image, base, scale, pixels, alphas, strokeOf, shareOf, timeline } = demo;
    const progress = timeline.map(({ start, duration }) => easeStroke(Math.min(1, Math.max(0, (elapsed - start) / duration))));
    const data = image.data;
    pixels.forEach((pixel, index) => {
      const reveal = Math.min(1, Math.max(0, (progress[strokeOf[index]] - shareOf[index]) / DEMO_FEATHER + (progress[strokeOf[index]] >= 1 ? 1 : 0)));
      data[pixel * 4 + 3] = progress[strokeOf[index]] > 0 ? alphas[index] * reveal : 0;
    });
    ctx.putImageData(image, 0, 0);
    ctx.globalCompositeOperation = "destination-over";
    ctx.drawImage(base, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    const active = timeline.findIndex(({ start, duration }) => elapsed >= start && elapsed < start + duration);
    if (active < 0) {
      return active;
    }
    const { points } = traceState.strokes[active];
    const pen = points[Math.min(points.length - 1, Math.round(progress[active] * (points.length - 1)))];
    const penRadius = 4 * scale;
    ctx.beginPath();
    ctx.arc(pen.x * scale, pen.y * scale, penRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255, 255, 255, 0.7)";
    ctx.shadowBlur = penRadius;
    ctx.fill();
    ctx.shadowBlur = 0;
    return active;
  };

  const strokeCountCaption = () => {
    const total = traceState.strokes.length;
    return total === 1 ? "1 stroke" : `${total} strokes`;
  };

  runtime.stopStrokeDemo = () => {
    window.cancelAnimationFrame(traceState.demoFrame);
    traceState.demoPlaying = false;
  };

  const prepareDemo = () => {
    if (!traceState.demo) {
      traceState.demo = runtime.buildStrokeDemo();
    }
    return traceState.demo;
  };

  // Leaves the finished letter on show.
  runtime.showStrokeDemoStill = () => {
    runtime.stopStrokeDemo();
    if (!traceState.targetReady || !traceState.strokes.length) {
      return;
    }
    runtime.drawStrokeDemoFrame(prepareDemo(), Infinity);
    elements.traceDemoCaption.textContent = strokeCountCaption();
    runtime.highlightMapStroke(-1);
  };

  runtime.playStrokeDemo = () => {
    runtime.stopStrokeDemo();
    if (!traceState.targetReady || !traceState.strokes.length) {
      return;
    }
    const demo = prepareDemo();
    const total = traceState.strokes.length;
    let shown = -1;
    traceState.demoPlaying = true;
    const started = performance.now();
    const tick = (now) => {
      const elapsed = now - started;
      const active = runtime.drawStrokeDemoFrame(demo, elapsed);
      if (active >= 0 && active !== shown) {
        shown = active;
        elements.traceDemoCaption.textContent = total > 1 ? `Stroke ${active + 1} of ${total}` : "1 stroke";
        runtime.highlightMapStroke(active);
      }
      if (elapsed >= demo.end) {
        runtime.showStrokeDemoStill();
        return;
      }
      traceState.demoFrame = window.requestAnimationFrame(tick);
    };
    elements.traceDemoCaption.textContent = total > 1 ? `Stroke 1 of ${total}` : "1 stroke";
    traceState.demoFrame = window.requestAnimationFrame(tick);
  };

  const svgElement = (name, attributes = {}) => {
    const element = document.createElementNS(runtime.SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    return element;
  };

  // A smooth line through the pen path, thinned so its small corners don't show at this size.
  const smoothPathData = (points) => {
    const kept = [points[0]];
    points.slice(1, -1).forEach((point) => {
      const last = kept[kept.length - 1];
      if (Math.hypot(point.x - last.x, point.y - last.y) >= 5) {
        kept.push(point);
      }
    });
    kept.push(points[points.length - 1]);
    let data = `M${kept[0].x.toFixed(1)} ${kept[0].y.toFixed(1)}`;
    for (let index = 1; index < kept.length - 1; index += 1) {
      const point = kept[index];
      const next = kept[index + 1];
      data += `Q${point.x.toFixed(1)} ${point.y.toFixed(1)} ${((point.x + next.x) / 2).toFixed(1)} ${((point.y + next.y) / 2).toFixed(1)}`;
    }
    const end = kept[kept.length - 1];
    return `${data}L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  };

  // Spreads out numbers that would overlap, and keeps them inside the map.
  const spreadBadges = (badges, radius, width, height) => {
    const gap = radius * 2 + 1;
    for (let pass = 0; pass < 60; pass += 1) {
      badges.forEach((badge, index) => {
        badges.slice(index + 1).forEach((other) => {
          let dx = other.x - badge.x;
          let dy = other.y - badge.y;
          let distance = Math.hypot(dx, dy);
          if (distance >= gap) {
            return;
          }
          if (distance < 0.01) {
            dx = 0;
            dy = 1;
            distance = 1;
          }
          const push = (gap - distance) / 2;
          badge.x -= (dx / distance) * push;
          badge.y -= (dy / distance) * push;
          other.x += (dx / distance) * push;
          other.y += (dy / distance) * push;
        });
        badge.x = Math.max(radius + 1, Math.min(width - radius - 1, badge.x));
        badge.y = Math.max(radius + 1, Math.min(height - radius - 1, badge.y));
      });
    }
  };

  // A long Russian word would be tiny on one line, so it wraps at a place no stroke crosses,
  // when that makes the map clearly larger. Korean blocks and joined Arabic are never split.
  const splitMapRows = (box, width, heightLimit, padding, canWrap) => {
    const inkHeight = Math.max(1, box.maxY - box.minY);
    const span = box.maxX - box.minX;
    const spans = traceState.strokes.map(({ points }) => {
      const xs = points.map((point) => point.x);
      return [Math.min(...xs), Math.max(...xs)];
    });
    const cutNear = (target) => {
      let best = null;
      for (let x = target - span * 0.15; x <= target + span * 0.15; x += 1) {
        if (!spans.some(([low, high]) => low < x && x < high) && (best === null || Math.abs(x - target) < Math.abs(best - target))) {
          best = x;
        }
      }
      return best;
    };
    const rowsFor = (count) => {
      const cuts = [];
      for (let row = 1; row < count; row += 1) {
        const cut = cutNear(box.minX + (span * row) / count);
        if (cut !== null) {
          cuts.push(cut);
        }
      }
      const edges = [box.minX, ...cuts, box.maxX];
      return edges.slice(0, -1).map((minX, index) => ({ minX, maxX: edges[index + 1] }));
    };
    const scaleOf = (rows) => {
      const widest = Math.max(1, ...rows.map((row) => row.maxX - row.minX));
      const gaps = padding * 1.25 * (rows.length - 1);
      return Math.min((width - padding * 2) / widest, (heightLimit - padding * 2 - gaps) / (inkHeight * rows.length));
    };
    let chosen = rowsFor(1);
    (canWrap ? [2, 3] : []).forEach((count) => {
      const rows = rowsFor(count);
      if (rows.length === count && scaleOf(rows) > scaleOf(chosen) * 1.3) {
        chosen = rows;
      }
    });
    // Slanted letters lean over the cut, so each whole outline goes to one row and none gets sliced.
    chosen.forEach((row) => {
      row.from = row.minX;
      row.to = row.maxX;
    });
    const { path } = traceState.targetGlyph;
    if (chosen.length > 1 && path) {
      const outlines = path.match(/M[^M]+/g).map((d) => {
        const xs = d.match(/-?[\d.]+/g).map(Number).filter((value, index) => index % 2 === 0);
        return { d, minX: Math.min(...xs), maxX: Math.max(...xs) };
      });
      chosen.forEach((row, index) => {
        const own = outlines.filter(({ minX, maxX }) => {
          const middle = (minX + maxX) / 2;
          return (index === 0 || middle > row.from) && (index === chosen.length - 1 || middle <= row.to);
        });
        row.path = own.map(({ d }) => d).join("");
        row.minX = Math.min(row.from, ...own.map(({ minX }) => minX));
        row.maxX = Math.max(...own.map(({ maxX }) => maxX));
      });
    }
    return chosen;
  };

  // The reference that stays on screen: a number where each stroke starts and a thin line for its flow.
  runtime.renderStrokeMap = () => {
    const svg = elements.traceMap;
    const entry = runtime.getCurrentTraceLetter();
    const box = traceState.inkBox;
    const width = elements.traceMapHost.clientWidth;
    traceState.mapWidth = width;
    traceState.mapHostHeight = elements.traceMapHost.clientHeight;
    svg.replaceChildren();
    traceState.mapStrokes = [];
    svg.classList.remove("has-active");
    if (!width || !entry || !box || !traceState.targetReady || !traceState.strokes.length) {
      return;
    }
    const script = runtime.getActiveScript();
    const isNarrow = window.matchMedia("(max-width: 860px)").matches;
    const padding = isNarrow ? 9 : MAP_PADDING;
    const heightLimit = isNarrow ? Math.max(60, elements.traceMapHost.clientHeight) : Math.min(window.innerHeight * 0.46, 340);
    const rows = splitMapRows(box, width, heightLimit, padding, script.id === "cyrillic" && traceState.strokes.length >= MAP_WRAP_STROKES);
    const inkWidth = Math.max(1, ...rows.map((row) => row.maxX - row.minX));
    const inkHeight = Math.max(1, box.maxY - box.minY);
    const rowGap = padding * 1.25;
    const totalGap = rowGap * (rows.length - 1);
    const scale = Math.min((width - padding * 2) / inkWidth, (heightLimit - padding * 2 - totalGap) / (inkHeight * rows.length));
    const height = Math.round(inkHeight * scale * rows.length + totalGap + padding * 2);
    rows.forEach((row, index) => {
      row.left = (width - (row.maxX - row.minX) * scale) / 2;
      row.top = padding + index * (inkHeight * scale + rowGap);
    });
    const rowOf = ({ points }) => {
      const middle = points.reduce((sum, point) => sum + point.x, 0) / points.length;
      return rows.find((row) => middle >= row.from && middle <= row.to) || rows[0];
    };
    const placeIn = (row, { x, y }) => ({ x: row.left + (x - row.minX) * scale, y: row.top + (y - box.minY) * scale });
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    rows.forEach((row) => {
      const glyphLayer = svgElement("g", { transform: `translate(${row.left - row.minX * scale} ${row.top - box.minY * scale}) scale(${scale})`, class: "trace-map-glyph" });
      if (traceState.targetGlyph.path) {
        glyphLayer.append(svgElement("path", { d: row.path || traceState.targetGlyph.path }));
      } else {
        const glyph = svgElement("text", {
          x: traceState.targetGlyph.x,
          y: traceState.targetGlyph.y,
          "text-anchor": "middle",
          direction: script.textDirection,
          "font-family": script.glyphFont,
          "font-size": traceState.targetGlyph.fontSize
        });
        glyph.textContent = entry.symbol;
        glyphLayer.append(glyph);
      }
      svg.append(glyphLayer);
    });

    const lineLayer = svgElement("g", { class: "trace-map-lines" });
    const badgeLayer = svgElement("g", { class: "trace-map-badges" });
    const radius = Math.max(isNarrow ? 5 : 6.5, Math.min(9, ((width * rows.length) / traceState.strokes.length) * 0.42));
    const badges = traceState.strokes.map((stroke) => {
      const start = placeIn(rowOf(stroke), stroke.points[0]);
      return { x: start.x, y: start.y, startX: start.x, startY: start.y };
    });
    spreadBadges(badges, radius, width, height);

    traceState.strokes.forEach((stroke, index) => {
      const { points } = stroke;
      const row = rowOf(stroke);
      const parts = [];
      if (points.length > 1) {
        const placed = points.map((point) => placeIn(row, point));
        const line = svgElement("path", { d: smoothPathData(placed), class: "trace-map-line" });
        const end = placed[placed.length - 1];
        const back = [...placed].reverse().find((point) => Math.hypot(point.x - end.x, point.y - end.y) >= 6) || placed[0];
        const angle = Math.atan2(end.y - back.y, end.x - back.x);
        const arrowSize = isNarrow ? 4 : 6;
        const wing = (side) => `${(end.x + arrowSize * Math.cos(angle + side)).toFixed(1)} ${(end.y + arrowSize * Math.sin(angle + side)).toFixed(1)}`;
        const arrow = svgElement("path", { d: `M${wing(2.55)}L${end.x.toFixed(1)} ${end.y.toFixed(1)}L${wing(-2.55)}`, class: "trace-map-line" });
        lineLayer.append(line, arrow);
        parts.push(line, arrow);
      }
      const badge = badges[index];
      if (Math.hypot(badge.x - badge.startX, badge.y - badge.startY) > radius * 0.5) {
        const leader = svgElement("line", { x1: badge.startX, y1: badge.startY, x2: badge.x, y2: badge.y, class: "trace-map-leader" });
        lineLayer.append(leader);
        parts.push(leader);
      }
      const group = svgElement("g", { class: "trace-map-badge" });
      group.append(svgElement("circle", { cx: badge.x, cy: badge.y, r: radius }));
      const label = svgElement("text", { x: badge.x, y: badge.y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": (radius * (index >= 9 ? 1.1 : 1.3)).toFixed(1) });
      label.textContent = String(index + 1);
      group.append(label);
      badgeLayer.append(group);
      parts.push(group);
      traceState.mapStrokes.push(parts);
    });
    svg.append(lineLayer, badgeLayer);
  };

  // While the animation plays, the stroke being drawn stands out on the map.
  runtime.highlightMapStroke = (active) => {
    elements.traceMap.classList.toggle("has-active", active >= 0);
    (traceState.mapStrokes || []).forEach((parts, index) => {
      parts.forEach((part) => part.classList.toggle("is-active", index === active));
    });
  };

  runtime.playLetterSound = (entry, { delay = 0 } = {}) => {
    if (!entry) {
      return;
    }
    runtime.speak(runtime.getSpokenName(entry), {
      delay,
      onUnavailable: (message) => runtime.setTraceMessage(message, "warning")
    });
  };

  runtime.onRandomLetterClick = () => {
    const letters = runtime.getTraceItems();
    const remaining = letters.filter((entry) => entry.id !== traceState.currentLetterId);
    const nextEntry = runtime.shuffle(remaining)[0] || letters[0];
    if (nextEntry) {
      runtime.selectTraceLetter(nextEntry.id);
    }
  };

  runtime.onNextLetterClick = () => {
    const letters = runtime.getTraceItems();
    const index = letters.findIndex((entry) => entry.id === traceState.currentLetterId);
    const nextEntry = letters[(index + 1) % letters.length];
    if (nextEntry) {
      runtime.selectTraceLetter(nextEntry.id);
    }
  };

  runtime.initialize = () => {
    runtime.applyActiveTheme(null);
    runtime.renderScriptGrid();
    runtime.renderLeaderboard();
    runtime.renderChoiceLeaderboard();
    runtime.updateGameStats();
    runtime.updateChoiceStats();
    runtime.setupTraceBoard();
    new ResizeObserver(() => {
      if (runtime.uiState.stage === "trace" && (elements.traceMapHost.clientWidth !== traceState.mapWidth || elements.traceMapHost.clientHeight !== traceState.mapHostHeight)) {
        runtime.renderStrokeMap();
      }
    }).observe(elements.traceMapHost);

    new ResizeObserver(() => runtime.relayoutMatchBoard()).observe(elements.answerGrid);

    elements.browseScripts.addEventListener("click", runtime.showScriptSelection);
    elements.modeMatch.addEventListener("click", () => runtime.setStage("match"));
    elements.modeChoice.addEventListener("click", () => runtime.setStage("choice"));
    elements.modeTrace.addEventListener("click", () => {
      runtime.setStage("trace");
      runtime.selectTraceLetter(traceState.currentLetterId || runtime.getTraceItems()[0]?.id);
    });
    elements.toolbarTitle.addEventListener("click", runtime.showModeSelection);
    elements.matchReset.addEventListener("click", runtime.resetRound);
    elements.matchTypeLetters.addEventListener("click", () => runtime.setMatchMode("letters"));
    elements.matchTypeWords.addEventListener("click", () => runtime.setMatchMode("words"));
    elements.matchPairsLess.addEventListener("click", () => runtime.setMatchPairs(runtime.getMatchPairCount() - 1));
    elements.matchPairsMore.addEventListener("click", () => runtime.setMatchPairs(runtime.getMatchPairCount() + 1));
    elements.matchPairsMax.addEventListener("click", () => runtime.setMatchPairs(runtime.getMatchPairLimit()));
    elements.matchPairs.addEventListener("change", () => runtime.setMatchPairs(elements.matchPairs.value === "" ? NaN : Number(elements.matchPairs.value)));
    elements.matchPairs.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        elements.matchPairs.blur();
      }
    });
    // A clicked button would otherwise keep the focus and swallow the key that starts the round.
    document.querySelectorAll(".play-panel .hud-actions button").forEach((button) => {
      button.addEventListener("click", (event) => {
        if (event.detail) {
          button.blur();
        }
      });
    });
    elements.choiceReset.addEventListener("click", runtime.resetChoiceRound);
    elements.choiceTypeLetters.addEventListener("click", () => runtime.setChoiceMode("letters"));
    elements.choiceTypeNames.addEventListener("click", () => runtime.setChoiceMode("names"));
    elements.choiceTypeWords.addEventListener("click", () => runtime.setChoiceMode("words"));
    elements.answerGrid.addEventListener("click", () => {
      if (!runtime.matchState.active) {
        runtime.startRound();
      }
    });
    elements.choiceOptions.addEventListener("click", (event) => {
      if (event.target.closest(".choice-option")) {
        return;
      }
      if (runtime.choiceState.active && runtime.choiceState.awaitingAdvance) {
        runtime.advanceChoiceRound();
        return;
      }
      if (!runtime.choiceState.active) {
        runtime.startChoiceRound();
      }
    });
    elements.choicePanel.addEventListener("click", (event) => {
      if (event.target.closest("button:not(.choice-option), a, input, select, textarea")) {
        return;
      }
      if (runtime.choiceState.active && runtime.choiceState.awaitingAdvance) {
        runtime.advanceChoiceRound();
      }
    });
    document.addEventListener("keydown", (event) => {
      const isUndo = (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z";
      if (isUndo && runtime.uiState.stage === "trace" && !event.target.closest?.("input, textarea, #sound-menu")) {
        event.preventDefault();
        runtime.undoTraceStroke();
      }
    });
    // Tab goes back to the start screen, and from there any ordinary key begins the round.
    document.addEventListener("keydown", (event) => {
      const { stage } = runtime.uiState;
      if ((stage !== "match" && stage !== "choice") || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const isInGame = event.target === document.body || event.target.closest?.("#match-panel, #choice-panel, .topbar");
      if (!isInGame || document.querySelector("#sound-menu:popover-open")) {
        return;
      }
      if (event.key === "Tab" && !event.shiftKey) {
        event.preventDefault();
        if (!event.repeat) {
          document.activeElement?.blur();
          document.querySelectorAll(".best-pop:popover-open, #help-menu:popover-open").forEach((menu) => menu.hidePopover());
          (stage === "match" ? runtime.resetRound : runtime.resetChoiceRound)();
        }
        return;
      }
      const state = stage === "match" ? runtime.matchState : runtime.choiceState;
      const isOrdinaryKey = event.key.length === 1 || event.key === "Enter";
      const isForControl = event.target.closest?.("input") || (event.target.closest?.("button, a") && (event.key === " " || event.key === "Enter"));
      // The short wait keeps a hurried last key press from skipping the result.
      if (state.active || !isOrdinaryKey || isForControl || event.repeat || Date.now() - (state.finishedAt || 0) < runtime.KEY_START_DELAY) {
        return;
      }
      // Stops the same key press from also answering the first question.
      event.preventDefault();
      event.stopImmediatePropagation();
      (stage === "match" ? runtime.startRound : runtime.startChoiceRound)();
    });
    document.addEventListener("keydown", (event) => {
      if (runtime.uiState.stage !== "choice" || event.target.closest?.("#sound-menu")) {
        return;
      }
      if (event.code === "Space" && runtime.choiceState.awaitingAdvance) {
        event.preventDefault();
        runtime.advanceChoiceRound();
        return;
      }
      if (/^[1-4]$/.test(event.key) && runtime.choiceState.active && !runtime.choiceState.awaitingAdvance) {
        event.preventDefault();
        runtime.selectChoiceOption(Number(event.key) - 1);
      }
    });
    elements.traceTypeLetters.addEventListener("click", () => runtime.setTraceMode("letters"));
    elements.traceTypeWords.addEventListener("click", () => runtime.setTraceMode("words"));
    elements.letterSelect.addEventListener("change", (event) => runtime.selectTraceLetter(event.target.value));
    elements.traceRandom.addEventListener("click", runtime.onRandomLetterClick);
    elements.traceNext.addEventListener("click", runtime.onNextLetterClick);
    elements.tracePronounce.addEventListener("click", () => runtime.playLetterSound(runtime.getCurrentTraceLetter()));
    elements.traceClear.addEventListener("click", runtime.resetTracingForCurrentLetter);
    elements.traceDemo.addEventListener("click", runtime.playStrokeDemo);
    elements.traceBoard.addEventListener("pointerdown", runtime.onTracePointerDown);
    elements.traceBoard.addEventListener("pointermove", runtime.onTracePointerMove);
    elements.traceBoard.addEventListener("pointerup", runtime.onTracePointerEnd);
    elements.traceBoard.addEventListener("pointercancel", runtime.onTracePointerEnd);
    elements.traceBoard.addEventListener("pointerleave", runtime.onTracePointerEnd);
    window.addEventListener("pointermove", runtime.onMatchTilePointerMove);
    window.addEventListener("pointerup", runtime.onMatchTilePointerEnd);
    window.addEventListener("pointercancel", runtime.onMatchTilePointerEnd);
    runtime.showScriptSelection();
  };

  runtime.initialize();
})();

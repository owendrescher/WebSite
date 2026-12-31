(function registerAudio() {
  const runtime = window.ScriptLearningRuntime;
  const clips = window.ScriptLearningVoiceClips || {};
  const SETTINGS_KEY = `${runtime.STORAGE_PREFIX}:audio-settings`;

  /* ---------- Settings ---------- */

  const settings = { soundSet: "felt", volume: 80, voice: "female" };
  try {
    Object.assign(settings, JSON.parse(window.localStorage.getItem(SETTINGS_KEY)) || {});
  } catch {
    // Unreadable settings just fall back to the defaults.
  }
  const saveSettings = () => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Not being able to save only means the choice lasts for this visit.
    }
  };
  // Squared so the slider feels even to the ear rather than bunching up at the top.
  const getVolumeGain = () => (settings.volume / 100) ** 2;
  // Clips are mastered far louder than the effects, so they get pulled back to sit together.
  const getVoiceGain = () => getVolumeGain() * 0.75;

  /* ---------- Sound sets ---------- */

  // One soft note: a slow-enough start to avoid clicks, then an exponential fade.
  // `partials` adds quiet overtones as [frequency ratio, relative level] for timbre.
  const note = (context, output, { frequency, glideTo, at = 0, attack = 0.012, duration, volume, type = "sine", partials = [] }) => {
    const startAt = context.currentTime + at;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    gain.connect(output);
    [[1, 1], ...partials].forEach(([ratio, level]) => {
      const oscillator = context.createOscillator();
      const partialGain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency * ratio, startAt);
      if (glideTo) {
        oscillator.frequency.exponentialRampToValueAtTime(glideTo * ratio, startAt + duration);
      }
      partialGain.gain.value = level;
      oscillator.connect(partialGain).connect(gain);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration + 0.02);
    });
  };

  const felt = (frequency, at = 0, duration = 0.34, volume = 0.13) => ({ frequency, at, duration, volume, attack: 0.01, partials: [[2, 0.14]] });
  const kalimba = (frequency, at = 0, duration = 0.5, volume = 0.12) => ({ frequency, at, duration, volume, attack: 0.006, partials: [[3, 0.08]] });
  const swell = (frequency, glideTo, at = 0, duration = 0.85, volume = 0.1) => ({ frequency, glideTo, at, duration, volume, attack: 0.16 });
  const drop = (frequency, glideTo, at = 0, duration = 0.17, volume = 0.15) => ({ frequency, glideTo, at, duration, volume, attack: 0.012 });
  const bell = (frequency, at = 0, duration = 0.8, volume = 0.09) => ({ frequency, at, duration, volume, attack: 0.008, partials: [[2.01, 0.2], [2.76, 0.05]] });
  // "Wrong" notes need overtones: small speakers and many headphones can't reproduce their
  // low fundamentals well, and without overtones the sound all but vanishes on them.
  const audibleLow = (options, partials) => ({ ...options, partials });

  const playAll = (context, output, notes) => notes.forEach((options) => note(context, output, options));

  // `step` is the seconds from one sound to the next when sampling a set.
  const soundSets = {
    felt: {
      label: "Felt",
      description: "soft mallets",
      step: 0.85,
      right: (c, o) => playAll(c, o, [felt(293.66), felt(440, 0.11, 0.42)]),
      wrong: (c, o) => playAll(c, o, [
        audibleLow(felt(329.63, 0, 0.3, 0.12), [[2, 0.5]]),
        audibleLow(felt(261.63, 0.14, 0.46, 0.13), [[2, 0.6]])
      ]),
      complete: (c, o) => playAll(c, o, [
        felt(293.66), felt(369.99, 0.13), felt(440, 0.26), felt(587.33, 0.39),
        felt(440, 0.55, 1.1, 0.055), felt(587.33, 0.55, 1.1, 0.055), felt(739.99, 0.55, 1.1, 0.055)
      ])
    },
    kalimba: {
      label: "Kalimba",
      description: "warm plucks",
      step: 0.9,
      right: (c, o) => playAll(c, o, [kalimba(392), kalimba(587.33, 0.09, 0.6)]),
      wrong: (c, o) => playAll(c, o, [
        audibleLow(kalimba(277.18, 0, 0.3, 0.11), [[2, 0.6]]),
        audibleLow(kalimba(277.18, 0.14, 0.42, 0.12), [[2, 0.6]])
      ]),
      complete: (c, o) => playAll(c, o, [
        kalimba(392), kalimba(493.88, 0.09), kalimba(587.33, 0.18), kalimba(783.99, 0.27, 0.4, 0.1),
        kalimba(587.33, 0.42), kalimba(493.88, 0.51), kalimba(587.33, 0.6), kalimba(783.99, 0.69, 1.1, 0.1)
      ])
    },
    breath: {
      label: "Breath",
      description: "slow swells",
      step: 1.25,
      right: (c, o) => playAll(c, o, [swell(329.63, 392, 0, 0.85, 0.12)]),
      wrong: (c, o) => playAll(c, o, [audibleLow(swell(349.23, 261.63, 0, 0.9, 0.11), [[2, 0.5]])]),
      complete: (c, o) => playAll(c, o, [
        ...[349.23, 440, 523.25].map((frequency) => swell(frequency, null, 0, 0.95, 0.06)),
        ...[392, 523.25, 659.25].map((frequency) => swell(frequency, null, 0.65, 1.7, 0.06))
      ])
    },
    droplet: {
      label: "Droplet",
      description: "round blips",
      step: 0.7,
      right: (c, o) => playAll(c, o, [drop(330, 620)]),
      wrong: (c, o) => playAll(c, o, [drop(380, 190, 0, 0.22, 0.17)]),
      complete: (c, o) => playAll(c, o, [262, 330, 392, 494, 587, 659].map((frequency, index) => drop(frequency, frequency * 1.5, index * 0.1)))
    },
    bell: {
      label: "Low Bell",
      description: "mellow bells",
      step: 1.1,
      right: (c, o) => playAll(c, o, [bell(329.63), bell(440, 0.13, 0.9)]),
      wrong: (c, o) => playAll(c, o, [audibleLow(bell(261.63, 0, 0.6, 0.11), [[2.01, 0.55], [2.76, 0.12]])]),
      complete: (c, o) => playAll(c, o, [220, 277.18, 329.63, 440, 554.37].map((frequency, index) => bell(frequency, index * 0.12, 1.5, 0.055)))
    }
  };

  /* ---------- Output: every sound passes through the same softening chain ---------- */

  // A low-pass takes off any harsh top end. The soft clipper rounds off overlapping notes;
  // unlike a compressor it never changes the level of quiet or very short sounds.
  runtime.buildSoftChain = (context, destination) => {
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 2400;
    lowpass.Q.value = 0.5;
    const clipper = context.createWaveShaper();
    clipper.curve = Float32Array.from({ length: 1025 }, (_, index) => Math.tanh((index / 512 - 1) * 2) / 2);
    lowpass.connect(clipper).connect(destination);
    return lowpass;
  };
  runtime.SOUND_SETS = soundSets;

  let audioContext = null;
  let effectsInput = null;
  let volumeNode = null;
  let previewBus = null;
  let previewTimers = [];

  const getAudioContext = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    if (!audioContext) {
      audioContext = new AudioContextClass();
      volumeNode = audioContext.createGain();
      volumeNode.gain.value = getVolumeGain();
      volumeNode.connect(audioContext.destination);
      effectsInput = runtime.buildSoftChain(audioContext, volumeNode);
    }
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
    return audioContext;
  };

  const stopPreview = () => {
    previewTimers.forEach((timerId) => window.clearTimeout(timerId));
    previewTimers = [];
    if (previewBus) {
      const bus = previewBus;
      previewBus = null;
      bus.gain.setTargetAtTime(0, audioContext.currentTime, 0.015);
      window.setTimeout(() => bus.disconnect(), 120);
    }
  };

  // The one way games make a sound: "right", "wrong" or "complete" from the chosen set.
  runtime.playEffect = (name) => {
    const context = getAudioContext();
    if (context) {
      stopPreview();
      soundSets[settings.soundSet][name](context, effectsInput);
    }
  };

  const previewSoundSet = (setId) => {
    const context = getAudioContext();
    if (!context) {
      return;
    }
    stopPreview();
    runtime.stopAllLetterAudio();
    const set = soundSets[setId];
    const bus = context.createGain();
    bus.connect(effectsInput);
    previewBus = bus;
    ["right", "wrong", "complete"].forEach((name, index) => {
      previewTimers.push(window.setTimeout(() => set[name](context, bus), index * set.step * 1000));
    });
  };

  /* ---------- Speech: bundled clip first, then a device voice in the same language ---------- */

  let pendingTimer = null;
  let currentClip = null;
  let currentUtterance = null;

  const findDeviceVoice = (script) => {
    if (!("speechSynthesis" in window)) {
      return null;
    }
    const exact = script.speechLang.toLowerCase();
    const primary = exact.split("-")[0];
    const voices = window.speechSynthesis.getVoices();
    return voices.find((voice) => voice.lang.toLowerCase() === exact)
      || voices.find((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === primary)
      || null;
  };

  // Never speaks without a voice in the script's language: a browser left to choose
  // for itself may read the text with an English voice.
  const speakWithDeviceVoice = (text, script, onUnavailable) => {
    const voice = findDeviceVoice(script);
    if (!voice) {
      onUnavailable?.(`No ${script.name} voice is available on this device.`);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = script.speechRate;
    utterance.volume = getVoiceGain();
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        onUnavailable?.(`${script.name} speech failed in this browser.`);
      }
    };
    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  runtime.stopAllLetterAudio = () => {
    window.clearTimeout(pendingTimer);
    pendingTimer = null;
    if (currentClip) {
      currentClip.onerror = null;
      currentClip.pause();
      currentClip = null;
    }
    currentUtterance = null;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  runtime.speak = (rawText, { delay = 0, onUnavailable, script = runtime.getActiveScript() } = {}) => {
    if (!script || !rawText) {
      return;
    }
    runtime.stopAllLetterAudio();
    const text = rawText.normalize("NFC");
    pendingTimer = window.setTimeout(() => {
      const clipName = clips[script.id]?.[text];
      if (!clipName) {
        speakWithDeviceVoice(text, script, onUnavailable);
        return;
      }
      const clip = new Audio(`assets/audio/${script.id}/${settings.voice}/${clipName}`);
      clip.volume = getVoiceGain();
      const fallBack = () => {
        if (currentClip === clip) {
          currentClip = null;
          speakWithDeviceVoice(text, script, onUnavailable);
        }
      };
      currentClip = clip;
      clip.onerror = fallBack;
      clip.play().catch((error) => {
        if (error.name !== "AbortError") {
          fallBack();
        }
      });
    }, delay);
  };

  // Names are stored in native script, but a lone Cyrillic letter reads better as its
  // spoken form ("бэ" rather than "б").
  runtime.getSpokenName = (entry) =>
    (entry.nativeName && entry.nativeName.length > 1 ? entry.nativeName : entry.speechText) || entry.symbol;

  /* ---------- Sound menu ---------- */

  const toggle = document.getElementById("sound-toggle");
  const menu = document.getElementById("sound-menu");
  const setList = document.getElementById("sound-sets");
  const volumeSlider = document.getElementById("sound-volume");
  const voiceButtons = { female: document.getElementById("voice-female"), male: document.getElementById("voice-male") };

  const renderSoundMenu = () => {
    setList.querySelectorAll(".sound-set").forEach((button) => {
      const isActive = button.dataset.soundSet === settings.soundSet;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    Object.entries(voiceButtons).forEach(([voice, button]) => {
      button.classList.toggle("is-active", settings.voice === voice);
      button.setAttribute("aria-pressed", String(settings.voice === voice));
    });
    volumeSlider.value = String(settings.volume);
    toggle.classList.toggle("is-muted", settings.volume === 0);
  };

  Object.entries(soundSets).forEach(([setId, set]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sound-set";
    button.dataset.soundSet = setId;
    button.textContent = String(setList.children.length + 1);
    button.title = `${set.label}: ${set.description}`;
    button.setAttribute("aria-label", button.title);
    button.addEventListener("click", () => {
      settings.soundSet = setId;
      saveSettings();
      renderSoundMenu();
      previewSoundSet(setId);
    });
    setList.append(button);
  });

  volumeSlider.addEventListener("input", () => {
    settings.volume = Number(volumeSlider.value);
    saveSettings();
    renderSoundMenu();
    if (volumeNode) {
      volumeNode.gain.setTargetAtTime(getVolumeGain(), audioContext.currentTime, 0.015);
    }
    if (currentClip) {
      currentClip.volume = getVoiceGain();
    }
  });
  // A sound on release, so the new level can be judged without playing a round.
  volumeSlider.addEventListener("change", () => runtime.playEffect("right"));

  Object.entries(voiceButtons).forEach(([voice, button]) => {
    button.addEventListener("click", () => {
      settings.voice = voice;
      saveSettings();
      renderSoundMenu();
      stopPreview();
      // Sample the new voice, using the script in play or the first one on the home screen.
      const script = runtime.getActiveScript() || runtime.SCRIPT_LIST[0];
      runtime.speak(runtime.getSpokenName(script.letters[0]), { script });
    });
  });

  // Opens under the button, kept on screen on narrow windows.
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "open") {
      stopPreview();
      return;
    }
    const button = toggle.getBoundingClientRect();
    const width = menu.offsetWidth || 220;
    menu.style.top = `${button.bottom + 8}px`;
    menu.style.left = `${Math.max(8, Math.min(button.left, window.innerWidth - width - 8))}px`;
  });

  renderSoundMenu();
})();

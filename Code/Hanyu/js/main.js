/* Boot: settings panel, first-run onboarding, initial render. */
(function () {
  const { h, icon } = HY;

  function settings() {
    const s = HY.state.settings;
    const set = (k, v) => { s[k] = v; HY.save(); };
    const voiceSel = h("select", { onchange: (e) => { set("voice", e.target.value); HY.say("你好，欢迎学习汉语。"); } });
    const fillVoices = () => {
      const vs = HY.voices();
      voiceSel.replaceChildren(...(vs.length ? vs.map((v) => h("option", { value: v.name, selected: v.name === (HY.voice() || {}).name }, `${v.name} (${v.lang})`)) : [h("option", {}, "No Chinese voice found: install one in your OS")]));
    };
    fillVoices();
    document.addEventListener("hy:voices", fillVoices, { once: true });
    const row = (label, ctl, hint) => h("label", { class: "set-row" }, h("span", {}, h("b", {}, label), hint ? h("small", {}, hint) : null), ctl);
    HY.modal(h("div", { class: "settings" },
      h("span", { class: "eyebrow" }, "设置 · settings"),
      h("h2", {}, "Settings"),
      row("Pinyin in lessons", h("select", { onchange: (e) => set("pinyin", e.target.value) },
        [["show", "Always show"], ["hover", "Show on hover"], ["hide", "Hide"]].map(([v, t]) => h("option", { value: v, selected: s.pinyin === v }, t))), "Wean yourself off it as you go (P toggles in lessons)."),
      row("Tone colours", h("input", { type: "checkbox", checked: s.toneColors, onchange: (e) => { set("toneColors", e.target.checked); HY.render(); } }), "1 red · 2 amber · 3 green · 4 blue · neutral grey"),
      row("Sound effects", h("input", { type: "checkbox", checked: s.sfx !== false, onchange: (e) => { set("sfx", e.target.checked); HY.sfx("ok"); } }), "Chimes for right answers, a soft buzz for wrong ones."),
      row("Voice", voiceSel),
      row("Speech recognition", h("input", { type: "checkbox", checked: s.asr, disabled: !HY.mic.asrSupported(), onchange: (e) => set("asr", e.target.checked) }),
        HY.mic.asrSupported() ? "Also check which characters you said. Uses your browser's online speech service (audio leaves this computer). Tone checks are always local." : "Not available in this browser (try Chrome or Edge)."),
      row("Voice range", h("button", { class: "btn ghost", type: "button", onclick: (e) => { delete HY.state.voiceRange; HY.save(); e.currentTarget.textContent = "Reset"; } }, "Recalibrate"), "Tone checks learn your pitch range as you speak. Reset if someone else will use it."),
      row("Speech rate", h("input", { type: "range", min: 0.5, max: 1.2, step: 0.05, value: s.rate, onchange: (e) => { set("rate", +e.target.value); HY.say("我们一起说中文。"); } })),
      row("New words per day", h("input", { type: "number", min: 0, max: 60, value: s.newPerDay, onchange: (e) => set("newPerDay", Math.max(0, +e.target.value || 0)) }), "From the HSK list, on top of lesson words."),
      row("Your level", h("select", { onchange: (e) => { set("level", +e.target.value); HY.render(); } },
        [[0, "New to Chinese"], [1, "HSK 1"], [2, "HSK 2"], [3, "HSK 3"], [4, "HSK 4"], [5, "HSK 5"], [6, "HSK 6"], [7, "HSK 7–9"]].map(([v, t]) => h("option", { value: v, selected: s.level === v }, t))), "Sets where new words and the trainer draw from."),
      h("div", { class: "set-actions" },
        h("button", { class: "btn", type: "button", onclick: exportData }, "Export progress"),
        h("label", { class: "btn" }, "Import", h("input", { type: "file", accept: "application/json", hidden: true, onchange: importData })),
        h("button", { class: "btn danger", type: "button", onclick: () => confirm("Erase all progress in this browser? This cannot be undone.") && HY.reset() }, "Reset everything"))), "settings-modal");
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(HY.state, null, 1)], { type: "application/json" });
    const a = h("a", { href: URL.createObjectURL(blob), download: `hanyu-progress-${HY.today()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function importData(e) {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then((t) => {
      try {
        const data = JSON.parse(t);
        if (!data.cards || !data.settings) throw 0;
        localStorage.setItem("hanyu.v1", JSON.stringify(data));
        location.reload();
      } catch { HY.toast("That file isn't a Hanyu progress export."); }
    });
  }

  function onboarding() {
    const choose = (level) => {
      HY.state.settings.level = level;
      HY.state.onboarded = true;
      if (level >= 1) {
        // seed review with the core words of the levels they already know, as "learning"
        const seed = HY.words.filter((x) => x.lvl <= Math.min(level, 2)).sort((a, b) => a.freq - b.freq).slice(0, 40);
        seed.forEach((x) => HY.addCard(x.w));
      }
      HY.save();
      HY.closeModal();
      const start = level === 0 ? "s0" : level <= 2 ? "s1" : "s3";
      HY.go(`path/${start}`);
    };
    const opt = (zh, title, text, level) =>
      h("button", { class: "onb-opt", type: "button", onclick: () => choose(level) }, h("b", {}, zh), h("span", {}, h("strong", {}, title), h("small", {}, text)));
    HY.modal(h("div", { class: "onboarding" },
      h("div", { class: "onb-seal" }, "汉语"),
      h("h1", {}, "Welcome"),
      h("p", { class: "lead" }, "Lessons, review, stroke order, tones, reading and listening. Your progress is saved in this browser. Where are you starting?"),
      h("div", { class: "onb-opts" },
        opt("零", "New to Chinese", "Start with sounds and tones.", 0),
        opt("一", "I know some basics", "Pinyin, tones, a few hundred words (HSK 1–2). Start at Survival as a quick review.", 2),
        opt("三", "Intermediate", "Simple conversations are fine (HSK 3+). Start at Building.", 3)),
      h("p", { class: "muted small" }, "Tip: click any Chinese text to hear it. Arrow keys move through most screens.")), "onb-modal");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const gear = HY.$("#open-settings");
    gear.append(icon("gear"));
    gear.addEventListener("click", settings);
    HY.render();
    if (!HY.state.onboarded) onboarding();
    setInterval(HY.updateBadges, 30e3);
  });
})();

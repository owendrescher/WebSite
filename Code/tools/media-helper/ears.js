/* Turning speech into timed text on this computer, with Whisper. Used by Caption Helper and Video Editor. */
const Ears = (() => {
  const ears = {};
  async function listener(size, tell) {
    if (ears[size]) return ears[size]; const T = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5").catch(() => { throw Error("The speech library didn't load. Check your connection and try again."); }); const gpu = !!(await navigator.gpu?.requestAdapter().catch(() => null)), got = {};
    const seen = (p) => { if (p.status === "progress" && p.total) { got[p.file] = [p.loaded, p.total]; const s = Object.values(got).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]); tell(s[0] / s[1], `Fetching the speech model, ${Math.round(s[0] / 1e6)} of ${Math.round(s[1] / 1e6)} MB. This happens once.`); } };
    const build = (device, dtype) => T.pipeline("automatic-speech-recognition", `onnx-community/whisper-${size}`, { device, dtype, progress_callback: seen }); try { ears[size] = gpu ? await build("webgpu", { encoder_model: "fp32", decoder_model_merged: "q4" }) : await build("wasm", "q8"); } catch { ears[size] = await build("wasm", "q8"); } ears[size].T = T; return ears[size];
  }
  /** Which language Whisper hears at the start, from its own language scores. */
  async function detect(ear, sound) { const { model, processor, tokenizer, T } = ear, { input_features } = await processor(sound.length > 480000 ? sound.subarray(0, 480000) : sound), ids = Object.entries(model.generation_config.lang_to_id), out = await model({ input_features, decoder_input_ids: new T.Tensor("int64", [BigInt(model.config.decoder_start_token_id)], [1, 1]) }), d = out.logits.data; return ids.reduce((a, b) => d[b[1]] > d[a[1]] ? b : a)[0].replace(/[<|>]/g, ""); }
  /** sound: one channel at 16 kHz. Gives { language, chunks: [{ text, timestamp: [from, to] }] }. */
  async function write(sound, { size = "base", language = "", tell = () => {}, stopped = () => false } = {}) {
    if (!sound || !sound.some((v) => Math.abs(v) > .004)) throw Error("This video has no sound to write down."); const ear = await listener(size, tell); tell(0, "Listening"); language ||= await detect(ear, sound).catch(() => "en"); const chunks = [], SPAN = 28 * 16000;
    for (let i = 0; i < sound.length;) { if (stopped()) return null; const piece = sound.subarray(i, i + SPAN), last = i + SPAN >= sound.length, r = await ear(piece, { language, task: "transcribe", return_timestamps: true }), off = i / 16000; const got = r.chunks || [{ text: r.text, timestamp: [0, piece.length / 16000] }]; let to = SPAN; if (!last && got.length > 1) { const tail = got.pop(); to = Math.max(SPAN * .4, tail.timestamp[0] * 16000); } chunks.push(...got.map((c) => ({ text: c.text, timestamp: [c.timestamp[0] + off, (c.timestamp[1] ?? piece.length / 16000) + off] }))); i += Math.floor(to); tell(Math.min(1, i / sound.length), "Writing it down", language); }
    return { language, chunks: chunks.filter((c) => c.text.trim() && !/^\s*[\[(♪].*[\])♪]\s*$/.test(c.text)) };
  }
  return { write };
})();

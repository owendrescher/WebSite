/* Common words whose spoken tones differ from the written ones — the classic classroom reference points.
   Each word: [hanzi, written pinyin (syllables spaced), spoken pinyin (syllables spaced), English]. */
window.HY_TONE_CHANGES = [
  {
    id: "33", zh: "三三变调", title: "Two 3rd tones → 2nd + 3rd",
    rule: "When two 3rd tones meet, the first rises like a 2nd tone. 你好 is the textbook example: written nǐ hǎo, said ní hǎo.",
    words: [
      ["你好", "nǐ hǎo", "ní hǎo", "hello"],
      ["很好", "hěn hǎo", "hén hǎo", "very good"],
      ["可以", "kě yǐ", "ké yǐ", "can; may"],
      ["水果", "shuǐ guǒ", "shuí guǒ", "fruit"],
      ["洗澡", "xǐ zǎo", "xí zǎo", "to take a bath"],
      ["手表", "shǒu biǎo", "shóu biǎo", "wristwatch"],
      ["老虎", "lǎo hǔ", "láo hǔ", "tiger"],
      ["我很好", "wǒ hěn hǎo", "wó hén hǎo", "I'm fine (three 3rds: all but the last rise)"],
    ],
  },
  {
    id: "bu", zh: "不的变调", title: "不 before a 4th tone → bú",
    rule: "不 is bù, but becomes bú before another 4th tone. Before 1st, 2nd and 3rd tones it stays bù.",
    words: [
      ["不是", "bù shì", "bú shì", "is not"],
      ["不对", "bù duì", "bú duì", "not right"],
      ["不要", "bù yào", "bú yào", "don't; don't want"],
      ["不用", "bù yòng", "bú yòng", "no need"],
      ["不客气", "bù kè qi", "bú kè qi", "you're welcome"],
      ["不好", "bù hǎo", "bù hǎo", "not good (no change before a 3rd)"],
      ["不来", "bù lái", "bù lái", "not coming (no change before a 2nd)"],
      ["不吃", "bù chī", "bù chī", "not eating (no change before a 1st)"],
    ],
  },
  {
    id: "yi", zh: "一的变调", title: "一: yí before 4th, yì before others",
    rule: "一 is yī when counted, in dates and at the end of a word. Before a 4th tone it becomes yí; before 1st, 2nd and 3rd tones, yì.",
    words: [
      ["一个", "yī gè", "yí ge", "one; a (个 was originally 4th tone)"],
      ["一样", "yī yàng", "yí yàng", "the same"],
      ["一下", "yī xià", "yí xià", "a moment; briefly"],
      ["一起", "yī qǐ", "yì qǐ", "together"],
      ["一天", "yī tiān", "yì tiān", "one day"],
      ["一年", "yī nián", "yì nián", "one year"],
      ["第一", "dì yī", "dì yī", "first (stays yī)"],
      ["一月", "yī yuè", "yī yuè", "January (dates stay yī)"],
    ],
  },
  {
    id: "neutral", zh: "轻声", title: "Neutral tones that change meaning",
    rule: "Many common words have a light, toneless second syllable. Sometimes it's the only thing telling two words apart.",
    words: [
      ["东西", "dōng xi", "dōng xi", "thing, stuff"],
      ["东西方", "dōng xī fāng", "dōng xī fāng", "East and West (full tones)"],
      ["妈妈", "mā ma", "mā ma", "mum"],
      ["谢谢", "xiè xie", "xiè xie", "thank you"],
      ["朋友", "péng you", "péng you", "friend"],
      ["什么", "shén me", "shén me", "what"],
      ["明白", "míng bai", "míng bai", "to understand"],
      ["孩子", "hái zi", "hái zi", "child"],
    ],
  },
  {
    id: "half3", zh: "半三声", title: "The half-3rd: low, no rise",
    rule: "Before a 1st, 2nd or 4th tone (or a neutral), a 3rd tone only dips low and stays there. The full dip-and-rise appears mainly at the end of a phrase.",
    words: [
      ["好吃", "hǎo chī", "hǎo chī", "tasty"],
      ["很高", "hěn gāo", "hěn gāo", "very tall"],
      ["我们", "wǒ men", "wǒ men", "we"],
      ["老师", "lǎo shī", "lǎo shī", "teacher"],
      ["比较", "bǐ jiào", "bǐ jiào", "fairly; to compare"],
      ["美国", "měi guó", "měi guó", "the USA"],
      ["想要", "xiǎng yào", "xiǎng yào", "to want"],
      ["喜欢", "xǐ huan", "xǐ huan", "to like"],
    ],
  },
];

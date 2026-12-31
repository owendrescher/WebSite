HY.stage({
  id: "s0",
  n: 0,
  title: "Sound System",
  zh: "发音",
  band: "Pre-HSK",
  hours: "20–40 h",
  goal: "Read pinyin accurately and hear and produce Mandarin's sounds and tones, including the tone changes of real speech.",
  lessons: [
    {
      id: "s0-pinyin",
      title: "Pinyin is not English",
      kind: "sound",
      summary: "Pinyin spells Mandarin with Latin letters, but every letter has a Mandarin value.",
      vocab: ["你", "好", "去", "谢谢", "再见", "中国"],
      slides: [
        { t: "text", h: "A new alphabet in disguise",
          body: "Pinyin (拼音) is the official romanization of Mandarin. It borrows Latin letters, but each one has a <b>Mandarin</b> value. Read q as English q and you'll be wrong every time. Treat pinyin as a brand-new alphabet that just happens to look familiar." },
        { t: "table", h: "Syllable = initial + final + tone",
          head: ["Syllable", "Initial", "Final", "Tone"],
          rows: [
            ["mā", "m", "a", "1st"],
            ["hǎo", "h", "ao", "3rd"],
            ["zhōng", "zh", "ong", "1st"],
            ["xué", "x", "üe (written ue)", "2nd"],
            ["ài", "(none)", "ai", "4th"]
          ] },
        { t: "table", h: "Letters that trap English readers",
          head: ["Pinyin", "Roughly like", "Not like"],
          rows: [
            ["q", "ch in 'cheap', tongue flat", "k"],
            ["x", "sh in 'sheep', tongue flat", "ks"],
            ["c", "ts in 'cats'", "k or s"],
            ["z", "ds in 'kids'", "z in 'zoo'"],
            ["zh", "j in 'judge', tongue curled", "z"],
            ["e", "'uh', as in 'duh'", "e in 'bed'"]
          ] },
        { t: "examples", h: "Familiar words, unfamiliar letters",
          items: [
            ["去", "qù", "to go"],
            ["谢谢", "xièxie", "thank you"],
            ["菜", "cài", "dish; vegetables"],
            ["再见", "zàijiàn", "goodbye"],
            ["中国", "Zhōngguó", "China"]
          ] },
        { t: "tip", h: "Count syllables, not letters",
          body: "Every Chinese character is exactly one syllable. Zhuàng is one syllable, one character; xiǎojiě is two. When a long pinyin word scares you, split it into syllables first: that tells you how many characters it hides." }
      ],
      quiz: [
        { type: "choice", q: "How is the q in 去 (qù) pronounced?",
          options: ["Like ch in 'cheap'", "Like k in 'key'", "Like kw in 'queen'"], answer: 0,
          explain: "Pinyin q is an aspirated 'ch' made with the tongue flat against the palate." },
        { type: "choice", q: "The c in 菜 (cài) sounds most like…",
          options: ["ts in 'cats'", "c in 'cat'", "s in 'sit'"], answer: 0,
          explain: "Pinyin c is 'ts' with a puff of air, never a k or s." },
        { type: "fill", zh: "谢谢 = ___ièxie", en: "thank you",
          options: ["x", "sh", "s"], answer: 0,
          explain: "谢 is xiè: a flat-tongued 'sh'-like sound before i." },
        { type: "choice", q: "How many characters are hidden in 'Zhōngguó'?",
          options: ["Two", "Three", "Four"], answer: 0,
          explain: "Zhōng + guó: two syllables, so two characters (中国)." },
        { type: "order", en: "I'm going to China.", tokens: ["我", "去", "中国"] }
      ]
    },
    {
      id: "s0-tones",
      title: "The four tones",
      kind: "sound",
      summary: "Pitch changes meaning: mā, má, mǎ and mà are four different words.",
      vocab: ["妈妈", ["马", "mǎ", "horse"], "买", "卖"],
      slides: [
        { t: "text", h: "Tone is part of the word",
          body: "In English, pitch shows mood. In Mandarin, pitch is built into the word: mā, má, mǎ and mà are as different as 'bat' and 'bet'. A wrong tone isn't an accent; it's a different word, or no word at all." },
        { t: "table", h: "Pitch contours (1 = low, 5 = high)",
          head: ["Tone", "Mark", "Contour", "Feels like"],
          rows: [
            ["1st", "mā", "55 high, level", "holding a sung note"],
            ["2nd", "má", "35 rising", "surprised 'What?'"],
            ["3rd", "mǎ", "214 low dip", "doubtful 'Well…'"],
            ["4th", "mà", "51 falling", "firm 'No!'"],
            ["neutral", "ma", "short, light", "unstressed 'the'"]
          ] },
        { t: "examples", h: "Same syllable, five words",
          items: [
            ["妈", "mā", "mother"],
            ["麻", "má", "hemp; numb"],
            ["马", "mǎ", "horse"],
            ["骂", "mà", "to scold"],
            ["吗", "ma", "question particle"]
          ] },
        { t: "tip", h: "The 3rd tone is mostly LOW",
          body: "Textbooks draw 214, but in running speech the 3rd tone is usually just low and a bit creaky (21). The rise only appears when it's said alone or at the end of a phrase. Aim for 'low', not a roller-coaster." },
        { t: "tip", h: "Where the mark goes",
          body: "Put the mark on a or e if there is one; on o in ou; otherwise on the last vowel. So: hǎo, xiè, dōu, jiǔ, duì. The mark never changes how the vowel sounds, only the pitch." }
      ],
      quiz: [
        { type: "choice", q: "Which tone starts high and drops sharply?",
          options: ["4th tone", "2nd tone", "3rd tone", "1st tone"], answer: 0,
          explain: "The 4th tone falls from 5 to 1, like a firm 'No!'." },
        { type: "choice", q: "What does mǎ (马) mean?",
          options: ["horse", "mother", "to scold", "hemp"], answer: 0,
          explain: "mā = mother, má = hemp, mǎ = horse, mà = to scold." },
        { type: "choice", q: "Which contour describes the 2nd tone?",
          options: ["35", "55", "214", "51"], answer: 0,
          explain: "The 2nd tone rises from mid (3) to high (5)." },
        { type: "choice", q: "Where does the tone mark go in jiu (九, 3rd tone)?",
          options: ["jiǔ", "jǐu"], answer: 0,
          explain: "No a, e or ou, so the mark goes on the last vowel: jiǔ." },
        { type: "fill", zh: "妈 = ___", en: "mother (1st tone)",
          options: ["mā", "má", "mǎ", "mà"], answer: 0,
          explain: "Mother is high and level: mā." }
      ]
    },
    {
      id: "s0-initials",
      title: "Tricky initials",
      kind: "sound",
      summary: "Curled zh ch sh r, flat j q x, buzzy z c s, and aspiration instead of voicing.",
      vocab: ["是", "十", "四", "七", "吃", "字"],
      slides: [
        { t: "table", h: "Three families of hissing sounds",
          head: ["Family", "Tongue", "Examples"],
          rows: [
            ["zh ch sh r", "tip curled up behind the gum ridge (retroflex)", "知 zhī, 吃 chī, 是 shì, 热 rè"],
            ["j q x", "tip down, flat body of tongue raised (alveolo-palatal)", "鸡 jī, 七 qī, 西 xī"],
            ["z c s", "tip right behind the upper teeth", "字 zì, 菜 cài, 四 sì"]
          ] },
        { t: "text", h: "Aspiration, not voicing",
          body: "English b and p differ by voicing. Mandarin b and p differ by a <b>puff of air</b>. b d g j zh z have no puff (like the p in 'spy'); p t k q ch c have a strong one. Hold a tissue in front of your mouth: 怕 pà should make it flutter, 爸 bà should not." },
        { t: "examples", h: "No puff vs puff",
          items: [
            ["爸", "bà", "dad (no puff)"],
            ["怕", "pà", "to be afraid (puff)"],
            ["这", "zhè", "this (no puff)"],
            ["车", "chē", "car (puff)"],
            ["七", "qī", "seven (puff)"]
          ] },
        { t: "contrast", h: "Curled vs flat tongue",
          bad: ["十 → xí", "A flat tongue gives xí (习, 'to practise'), not 'ten'."],
          good: ["十", "shí", "ten: tongue tip curled back"] },
        { t: "tip", h: "j q x only before i and ü",
          body: "j, q, x always come before a real 'ee' (i) or ü. z c s and zh ch sh r never do. So 西 xī has a true 'ee' vowel, while 四 sì and 是 shì don't. Pinyin r is like the s in 'pleasure' with a curled tongue, and no lip-rounding." }
      ],
      quiz: [
        { type: "choice", q: "Which word starts with a strong puff of air?",
          options: ["怕 pà", "爸 bà", "大 dà"], answer: 0,
          explain: "p is aspirated; b and d are not." },
        { type: "choice", q: "Pinyin b in 爸 (bà) is closest to…",
          options: ["the p in 'spy'", "a fully voiced b as in 'rubber'", "the p in 'pie'"], answer: 0,
          explain: "Mandarin b is an unaspirated p, like the p after s in 'spy'." },
        { type: "choice", q: "Which initial needs the tongue tip curled back?",
          options: ["sh", "x", "s"], answer: 0,
          explain: "zh ch sh r are retroflex; x is flat, s is at the teeth." },
        { type: "fill", zh: "七 = ___ī", en: "seven",
          options: ["q", "ch", "c"], answer: 0,
          explain: "七 is qī: flat tongue, puff of air, true 'ee'." },
        { type: "choice", q: "四 (sì, four) and 十 (shí, ten) differ in…",
          options: ["tongue position and tone", "only tone", "only aspiration"], answer: 0,
          explain: "s is at the teeth, sh is curled; and sì is 4th tone, shí is 2nd." }
      ]
    },
    {
      id: "s0-finals",
      title: "Tricky finals",
      kind: "sound",
      summary: "Hidden ü, three different 'i's, ian that sounds 'yen', and the iu/ui/un shortcuts.",
      vocab: ["女儿", "钱", "六", "对", "喝"],
      slides: [
        { t: "text", h: "ü: 'ee' with rounded lips",
          body: "Hold your tongue in the 'ee' position and round your lips as for 'oo': that's ü (女 nǚ). After j, q, x and y the dots are <b>dropped</b>, because a plain u can never follow them: 去 is written qù but said qü. After n and l the dots stay, since nǔ and nǚ are different syllables." },
        { t: "table", h: "Hidden ü",
          head: ["Written", "Actually", "Example"],
          rows: [
            ["ju", "jü", "句 jù sentence"],
            ["qu", "qü", "去 qù to go"],
            ["xue", "xüe", "学 xué to study"],
            ["yu", "ü", "鱼 yú fish"],
            ["lü vs lu", "ü vs u", "绿 lǜ green / 路 lù road"]
          ] },
        { t: "table", h: "Three different 'i's",
          head: ["Spelling", "Sound", "Examples"],
          rows: [
            ["ji qi xi, li, ni…", "true 'ee'", "鸡 jī, 你 nǐ"],
            ["zi ci si", "buzzy 'zzz', tongue forward", "字 zì, 四 sì"],
            ["zhi chi shi ri", "buzzy, tongue curled", "知 zhī, 吃 chī, 是 shì"]
          ] },
        { t: "table", h: "Spellings that hide sounds",
          head: ["Written", "Full form", "Sounds like", "Example"],
          rows: [
            ["-iu", "iou", "'yo' squeezed", "六 liù"],
            ["-ui", "uei", "'way'", "对 duì"],
            ["-un", "uen", "'wun'", "春 chūn"],
            ["-ian", "ian", "'yen', not 'yan'", "钱 qián"],
            ["e", "e", "'uh', lips spread", "喝 hē"]
          ] },
        { t: "tip", h: "ian rhymes with 'yen'",
          body: "The i pulls the a up to an e-sound: 钱 qián ≈ 'chyen', 天 tiān ≈ 'tyen', 见 jiàn ≈ 'jyen'. Saying 'chee-AHN' is one of the most common beginner giveaways. Same with ie: 谢 xiè is 'syeh', not 'see-ee'." }
      ],
      quiz: [
        { type: "choice", q: "Which is the correct pinyin for 句 (sentence)?",
          options: ["jù", "jǜ", "zhù"], answer: 0,
          explain: "After j q x y, ü is written u. jǜ is never correct pinyin." },
        { type: "choice", q: "The vowel in 去 (qù) is pronounced…",
          options: ["ü ('ee' with rounded lips)", "oo as in 'too'", "uh"], answer: 0,
          explain: "u after q is really ü; the dots are just omitted." },
        { type: "choice", q: "Does the i in 四 (sì) sound like the i in 西 (xī)?",
          options: ["No: sì has a buzzy vowel, xī a true 'ee'", "Yes: both are 'ee'"], answer: 0,
          explain: "After z c s (and zh ch sh r), i is a buzzing continuation of the consonant." },
        { type: "choice", q: "钱 (qián, money) sounds closest to…",
          options: ["'chyen'", "'chee-ahn'", "'kwee-an'"], answer: 0,
          explain: "ian is pronounced 'yen', and q is a flat 'ch'." },
        { type: "fill", zh: "对 = d___", en: "correct",
          options: ["uì", "uèi", "ùi"], answer: 0,
          explain: "uei shortens to ui after an initial, and the mark sits on the last vowel." }
      ]
    },
    {
      id: "s0-sandhi",
      title: "Third-tone sandhi",
      kind: "sound",
      summary: "Two 3rd tones in a row? The first becomes a 2nd: nǐ hǎo is said ní hǎo.",
      vocab: ["你好", "水果", "小姐", "可以"],
      slides: [
        { t: "pattern", h: "The rule",
          parts: [["3rd", "k"], ["+", "x"], ["3rd", "k"], ["→", "x"], ["2nd", "m"], ["+", "x"], ["3rd", "m"]],
          note: "Pinyin keeps the original marks; only your pronunciation changes." },
        { t: "examples", h: "Written → spoken",
          items: [
            ["你好", "nǐ hǎo → ní hǎo", "hello"],
            ["水果", "shuǐguǒ → shuíguǒ", "fruit"],
            ["小姐", "xiǎojiě → xiáojiě", "Miss"],
            ["可以", "kěyǐ → kéyǐ", "can; may"],
            ["很好", "hěn hǎo → hén hǎo", "very good"]
          ] },
        { t: "text", h: "The half-third tone",
          body: "Before tones 1, 2 and 4, a 3rd tone keeps only its low part (21), with no rise: 好吃 hǎochī = low + high, 很忙 hěn máng = low + rise. The full dip 214 is rare, mostly in isolation or at the end of a sentence. Rule of thumb: 3rd tone = <b>low</b>, unless another 3rd follows." },
        { t: "text", h: "Strings of 3rd tones",
          body: "With three or more, group by meaning. In 我很好, 很好 is a unit, so it's wǒ hén hǎo, and in quick speech often wó hén hǎo. 展览馆 (exhibition hall) becomes zhánlánguǎn. Don't calculate mid-sentence: copy whole phrases from recordings." },
        { t: "tip", h: "Don't 'fix' the spelling",
          body: "Dictionaries and this app write citation tones (nǐ hǎo). That is the correct spelling; the change happens in your mouth automatically, just as English 'have to' becomes 'hafta'. Never write ní hǎo." }
      ],
      quiz: [
        { type: "choice", q: "How is 你好 actually pronounced?",
          options: ["ní hǎo", "nǐ hǎo with two full dips", "nǐ háo", "ní háo"], answer: 0,
          explain: "3 + 3 → 2 + 3: the first syllable rises." },
        { type: "choice", q: "In 好吃 (hǎochī), the 3rd tone on 好 is said…",
          options: ["low and flat (half-third)", "as a 2nd tone", "with a full dip and rise"], answer: 0,
          explain: "Before a non-3rd tone, a 3rd tone is just low." },
        { type: "choice", q: "Which word undergoes 3 + 3 sandhi?",
          options: ["水果 shuǐguǒ", "好吃 hǎochī", "老师 lǎoshī"], answer: 0,
          explain: "Only 水果 has two 3rd tones in a row." },
        { type: "fill", zh: "小姐 is said ___ jiě", en: "Miss",
          options: ["xiáo", "xiǎo", "xiāo"], answer: 0,
          explain: "Followed by 3rd-tone jiě, xiǎo rises to xiáo." },
        { type: "order", en: "I'm very well.", tokens: ["我", "很", "好"] }
      ]
    },
    {
      id: "s0-yi-bu",
      title: "一 and 不 change tone",
      kind: "sound",
      summary: "不 becomes bú before a 4th tone; 一 is yī, yí or yì depending on what follows.",
      vocab: ["不", "一", "对不起", "一点儿", "不客气"],
      slides: [
        { t: "table", h: "不 bù",
          head: ["Before", "不 becomes", "Examples"],
          rows: [
            ["a 4th tone", "bú", "不是 bú shì, 不要 bú yào, 不对 bú duì"],
            ["1st, 2nd, 3rd tone", "bù (unchanged)", "不吃 bù chī, 不来 bù lái, 不好 bù hǎo"],
            ["inside V不V, 对不起", "bu (neutral)", "是不是 shì bu shì"]
          ] },
        { t: "table", h: "一 yī",
          head: ["Context", "一 becomes", "Examples"],
          rows: [
            ["alone, counting, ordinals, last", "yī", "一, 第一 dì-yī, 十一 shíyī"],
            ["before a 4th tone (and 个)", "yí", "一个 yí ge, 一下 yíxià, 一样 yíyàng"],
            ["before 1st, 2nd, 3rd tone", "yì", "一天 yì tiān, 一年 yì nián, 一起 yìqǐ"]
          ] },
        { t: "examples", h: "In real sentences",
          items: [
            ["我不是老师。", "Wǒ bú shì lǎoshī.", "I'm not a teacher."],
            ["我不喝茶。", "Wǒ bù hē chá.", "I don't drink tea."],
            ["一个人", "yí ge rén", "one person"],
            ["一点儿", "yìdiǎnr", "a little"],
            ["不客气。", "Bú kèqi.", "You're welcome."]
          ] },
        { t: "tip", h: "Digits keep yī (or yāo)",
          body: "When reading digits, like years, room or phone numbers, 一 stays yī: 2001 is èr líng líng yī. In phone and room numbers people often say yāo for 1, so it can't be confused with 七 qī: 110 is yāo yāo líng." }
      ],
      quiz: [
        { type: "choice", q: "What tone does 不 take in 不是?",
          options: ["2nd: bú", "4th: bù", "neutral: bu"], answer: 0,
          explain: "是 is 4th tone, so 不 rises: bú shì." },
        { type: "choice", q: "How is 一个 pronounced?",
          options: ["yí ge", "yī gè", "yì ge"], answer: 0,
          explain: "个 is underlyingly 4th tone, so 一 becomes yí." },
        { type: "choice", q: "How is 一天 (one day) pronounced?",
          options: ["yì tiān", "yí tiān", "yī tiān"], answer: 0,
          explain: "Before a 1st tone, 一 becomes 4th tone: yì." },
        { type: "fill", zh: "不好 = ___ hǎo", en: "not good",
          options: ["bù", "bú", "bu"], answer: 0,
          explain: "好 is not 4th tone, so 不 keeps its 4th tone." },
        { type: "order", en: "I'm not a student.", tokens: ["我", "不", "是", "学生"] }
      ]
    },
    {
      id: "s0-neutral-er",
      title: "Neutral tone and 儿化",
      kind: "sound",
      summary: "Light toneless syllables, and the northern -r ending that reshapes words.",
      vocab: ["东西", "朋友", "桌子", "哪儿", "这儿"],
      slides: [
        { t: "text", h: "Short, light, toneless",
          body: "Many second syllables lose their tone: 妈妈 māma, 谢谢 xièxie, 朋友 péngyou. A neutral syllable is short, and its pitch depends on what comes before: after a 3rd tone it's slightly <b>higher</b> (我的 wǒ de), after other tones lower. Don't stress it; the rhythm is STRONG-weak." },
        { t: "examples", h: "Where neutral tones live",
          items: [
            ["妈妈", "māma", "mom (doubled words)"],
            ["桌子", "zhuōzi", "table (suffix 子)"],
            ["我的", "wǒ de", "my (particle 的)"],
            ["好吗？", "Hǎo ma?", "OK? (particle 吗)"],
            ["朋友", "péngyou", "friend (common words)"]
          ] },
        { t: "table", h: "Neutral tone can change meaning",
          head: ["Word", "Pinyin", "Meaning"],
          rows: [
            ["东西", "dōngxī", "east and west"],
            ["东西", "dōngxi", "thing, stuff"],
            ["大意", "dàyì", "main idea"],
            ["大意", "dàyi", "careless"]
          ] },
        { t: "text", h: "儿化: the northern r",
          body: "In Beijing and the north, many syllables take a final -r, written 儿: 哪儿 nǎr, 这儿 zhèr, 一点儿 yìdiǎnr. The r merges into the syllable; it is not a separate 'er'. A final -n or -i drops: 一点儿 sounds like 'yìdiǎr', 一块儿 like 'yíkuàr'." },
        { t: "table", h: "North vs south",
          head: ["Meaning", "North (儿化)", "South / Taiwan"],
          rows: [
            ["where", "哪儿 nǎr", "哪里 nǎli"],
            ["here", "这儿 zhèr", "这里 zhèli"],
            ["there", "那儿 nàr", "那里 nàli"],
            ["a little", "一点儿 yìdiǎnr", "一点 yìdiǎn"]
          ] },
        { t: "tip", h: "Which should you use?",
          body: "Both are standard. Learn to <b>understand</b> 儿化, since you'll hear it constantly in Beijing, on TV and in textbooks, but you don't need heavy 儿化 yourself. Southern speakers mostly avoid it, and nobody finds 这里 odd." }
      ],
      quiz: [
        { type: "choice", q: "How is 谢谢 pronounced?",
          options: ["xièxie (second syllable light)", "xièxiè (two full 4th tones)", "xiéxie"], answer: 0,
          explain: "Doubled words usually put the second syllable in the neutral tone." },
        { type: "choice", q: "东西 dōngxi (neutral second syllable) means…",
          options: ["thing, stuff", "east and west", "to buy"], answer: 0,
          explain: "With a full tone, dōngxī means 'east and west'." },
        { type: "choice", q: "In 一点儿 (yìdiǎnr), what happens to the -n?",
          options: ["It drops: 'yìdiǎr'", "It stays, followed by a separate 'er'", "It becomes -ng"], answer: 0,
          explain: "儿化 replaces a final -n or -i with the r-colouring." },
        { type: "fill", zh: "你在___？", en: "Where are you?",
          options: ["哪儿", "那儿", "这儿"], answer: 0,
          explain: "哪儿 nǎr (3rd tone) is 'where'; 那儿 nàr (4th tone) is 'there'." },
        { type: "order", en: "Where is my friend?", tokens: ["我的", "朋友", "在", "哪儿"] }
      ]
    },
    {
      id: "s0-tone-pairs",
      title: "Tone pairs: the real unit",
      kind: "sound",
      summary: "Most words have two syllables. Drill the 20 tone pairs and learn words, not syllables.",
      vocab: ["老师", "明天", "苹果", "电视", "飞机", "北京"],
      slides: [
        { t: "text", h: "Why pairs?",
          body: "Most Mandarin words have two syllables, and tones change shape next to each other: a 3rd tone before anything is low, a 4th before a 4th falls less far. Drilling lone syllables (mā má mǎ mà) teaches tones in a vacuum. Drill <b>two-syllable words</b> and you practise the shapes you actually say." },
        { t: "table", h: "The 20 combinations",
          head: ["First", "+1 / +2", "+3 / +4", "+neutral"],
          rows: [
            ["1st", "飞机 fēijī / 中国 Zhōngguó", "开始 kāishǐ / 生日 shēngrì", "桌子 zhuōzi"],
            ["2nd", "明天 míngtiān / 学习 xuéxí", "苹果 píngguǒ / 学校 xuéxiào", "朋友 péngyou"],
            ["3rd", "老师 lǎoshī / 小时 xiǎoshí", "水果 shuǐguǒ / 考试 kǎoshì", "椅子 yǐzi"],
            ["4th", "面包 miànbāo / 大学 dàxué", "汉语 Hànyǔ / 电视 diànshì", "爸爸 bàba"]
          ] },
        { t: "tip", h: "The usual trouble spots",
          body: "English speakers tend to mix up 2+3 and 3+2 (苹果 vs 小时), forget sandhi in 3+3, and flatten 4+4 (the first fall is shorter). Pick one anchor word per pair from the table and use it as your reference recording." },
        { t: "examples", h: "Same tune, different words (3 + 1)",
          items: [
            ["老师", "lǎoshī", "teacher"],
            ["好吃", "hǎochī", "tasty"],
            ["北京", "Běijīng", "Beijing"],
            ["手机", "shǒujī", "mobile phone"]
          ] },
        { t: "tip", h: "Learn tunes, not numbers",
          body: "Don't memorise 'shī = 1st tone'; there are dozens of shi's. Memorise 老师 as a melody: low, then high. When a new word has the same pattern, map it onto your anchor: 'same tune as 老师'. Your ear stores tunes far better than numbers." }
      ],
      quiz: [
        { type: "choice", q: "Why drill two-syllable words rather than single syllables?",
          options: ["Tones change shape next to each other, and most words have two syllables", "Single syllables have no tones", "Pinyin can't write single syllables"], answer: 0,
          explain: "Pairs train the real contours you'll produce in speech." },
        { type: "choice", q: "Which word has the tone pattern 2 + 3?",
          options: ["苹果 píngguǒ", "小时 xiǎoshí", "老师 lǎoshī"], answer: 0,
          explain: "苹果 is 2 + 3; 小时 is the mirror image, 3 + 2." },
        { type: "choice", q: "How many tone pairs are there (4 tones × 4 tones or neutral)?",
          options: ["20", "16", "25"], answer: 0,
          explain: "4 first tones × 5 second-syllable options = 20." },
        { type: "choice", q: "Which word has the same tune as 老师 (3 + 1)?",
          options: ["北京 Běijīng", "明天 míngtiān", "电视 diànshì"], answer: 0,
          explain: "Běijīng: low, then high level." },
        { type: "order", en: "My teacher is in Beijing.", tokens: ["我的", "老师", "在", "北京"] }
      ]
    }
  ]
});

HY.stage({
  id: "s6",
  n: 6,
  title: "Mastery",
  zh: "精通",
  band: "HSK 7–9",
  hours: "1,000+ h",
  goal: "Read literature and academic text, understand varied accents and registers, and sound natural.",
  lessons: [

    {
      id: "s6-wenyan",
      title: "Classical Chinese in modern use",
      kind: "culture",
      summary: "Recognise 文言 function words and the classical quotes everyone knows.",
      vocab: [["文言", "wényán", "Classical Chinese"], ["之", "zhī", "of; it (classical)"], ["亦", "yì", "also (classical)"], ["皆", "jiē", "all (classical)"], ["勿", "wù", "do not (classical)"], ["乃", "nǎi", "to be; thus (classical)"], ["不亦乐乎", "bú yì lè hū", "extremely; to a crazy degree"]],
      slides: [
        { t: "text", h: "Living fossils",
          body: "Modern Chinese is full of 文言 (Classical Chinese) remnants, in idioms, formal writing, signs, and quotations everyone knows. You don't need to read Confucius in the original, but recognising about a dozen function words unlocks a lot." },
        { t: "table", h: "Classical → modern (1)",
          head: ["文言", "Modern", "Seen in"],
          rows: [
            ["之", "的 / 它", "之一, 总之, 中国之行"],
            ["乃", "是 / 就是", "失败乃成功之母"],
            ["亦", "也", "亦可"],
            ["皆", "都", "人人皆知"],
            ["莫", "没有谁 / 不要", "莫名其妙"],
            ["勿", "不要", "请勿吸烟"]
          ] },
        { t: "table", h: "Classical → modern (2)",
          head: ["文言", "Modern", "Seen in"],
          rows: [
            ["矣", "了 (sentence-final)", "悔之晚矣"],
            ["焉", "in it, there (final)", "心不在焉"],
            ["者", "…的人", "记者, 读者, 作者"],
            ["乎", "吗 / 呢 (final)", "不亦乐乎"],
            ["其", "his / its / that", "其实, 其中, 其他"]
          ] },
        { t: "examples", h: "Quotes everyone knows",
          items: [
            ["有朋自远方来，不亦乐乎？", "Yǒu péng zì yuǎnfāng lái, bú yì lè hū?", "Isn't it a joy when friends come from afar? (Analects)"],
            ["三人行，必有我师。", "Sān rén xíng, bì yǒu wǒ shī.", "Among any three people walking, one can be my teacher."],
            ["失败乃成功之母。", "Shībài nǎi chénggōng zhī mǔ.", "Failure is the mother of success."],
            ["己所不欲，勿施于人。", "Jǐ suǒ bú yù, wù shī yú rén.", "Don't do to others what you wouldn't want done to you."],
            ["他忙得不亦乐乎。", "Tā máng de bú yì lè hū.", "He's busy as anything. (modern ironic use)"]
          ] },
        { t: "tip", h: "之乎者也",
          body: "之乎者也, four classical particles strung together, is itself an idiom mocking pedantic, bookish talk. Use 文言 touches in writing or for effect; in casual chat they sound jokingly old-fashioned." }
      ],
      quiz: [
        { type: "choice", q: "请勿拍照 means…", options: ["Photos are free", "Please don't take photos", "Please take photos"], answer: 1,
          explain: "勿 = 不要." },
        { type: "choice", q: "皆 corresponds to modern…", options: ["也", "是", "都"], answer: 2,
          explain: "人人皆知 = 人人都知道." },
        { type: "fill", zh: "这是我最喜欢的城市___一。", en: "This is one of my favourite cities.", options: ["之", "其", "乃"], answer: 0,
          explain: "…之一 = ‘one of…’." },
        { type: "choice", q: "In modern use, 忙得不亦乐乎 means…", options: ["incredibly busy", "not busy at all", "happy not to be busy"], answer: 0,
          explain: "Today 不亦乐乎 after 得 means ‘to an extreme degree’, often ironically." }
      ]
    },

    {
      id: "s6-xiehouyu",
      title: "歇后语: two-part sayings",
      kind: "culture",
      summary: "Riddle-like sayings whose punchline often hides a pun.",
      vocab: [["歇后语", "xiēhòuyǔ", "two-part allegorical saying"], ["外甥", "wàisheng", "nephew (sister's son)"], ["照旧", "zhàojiù", "as before"], ["竹篮打水一场空", "zhúlán dǎ shuǐ yì chǎng kōng", "all efforts in vain"], ["自身难保", "zìshēn nán bǎo", "unable even to save oneself"]],
      slides: [
        { t: "text", h: "Say half, imply the rest",
          body: "歇后语 are two-part sayings: a riddle-like first part, a dash, then the punchline. Speakers often say only the first part and let the listener supply the rest: hence the name, ‘pause (歇) after (后)’. The punchline frequently relies on a <b>pun</b>." },
        { t: "table", h: "Common 歇后语",
          head: ["First part", "Punchline", "Meaning"],
          rows: [
            ["外甥打灯笼", "照旧（舅）", "same as before"],
            ["竹篮打水", "一场空", "all in vain"],
            ["哑巴吃黄连", "有苦说不出", "suffer in silence"],
            ["小葱拌豆腐", "一清二白", "spotless, innocent"],
            ["泥菩萨过江", "自身难保", "can't even save oneself"],
            ["猪八戒照镜子", "里外不是人", "blamed by both sides"]
          ] },
        { t: "text", h: "How the puns work",
          body: "A nephew carrying a lantern lights the way for his uncle: 照舅 zhào jiù. 舅 ‘uncle’ sounds like 旧 ‘old’, so it means 照旧 ‘as before’. Green scallions on white tofu: 一青二白, a pun on 一清二白 ‘clean and clear’. A clay Buddha crossing a river will dissolve, so how can it save anyone?" },
        { t: "examples", h: "In use",
          items: [
            ["今年的安排还是外甥打灯笼——照旧。", "Jīnnián de ānpái háishi wàisheng dǎ dēnglong: zhàojiù.", "This year's plan is the same as ever."],
            ["忙了半天，结果竹篮打水一场空。", "Mángle bàntiān, jiéguǒ zhúlán dǎ shuǐ yì chǎng kōng.", "Busy all day, and it all came to nothing."],
            ["他是哑巴吃黄连，有苦说不出。", "Tā shì yǎba chī huánglián, yǒu kǔ shuō bu chū.", "He's suffering in silence."]
          ] },
        { t: "tip", h: "Register",
          body: "歇后语 sound folksy and humorous: perfect in conversation and comedy (相声), rare in formal writing. Learn a handful well rather than memorising lists; one used at the right moment delights native speakers." }
      ],
      quiz: [
        { type: "choice", q: "竹篮打水——?", options: ["照旧", "一场空", "自身难保"], answer: 1,
          explain: "Water runs out of a bamboo basket: all in vain." },
        { type: "choice", q: "Why does 外甥打灯笼 mean 照旧?", options: ["Nephews always carry lanterns", "舅 ‘uncle’ sounds like 旧 ‘old’", "Lanterns are old-fashioned"], answer: 1,
          explain: "照舅 (light the uncle's way) puns on 照旧." },
        { type: "fill", zh: "泥菩萨过江——___", en: "A clay Buddha crossing a river: can't even save itself.", options: ["一清二白", "一场空", "自身难保"], answer: 2,
          explain: "The clay figure would dissolve in the water." },
        { type: "choice", q: "Typical register of 歇后语:", options: ["legal documents", "folksy, humorous speech", "news headlines"], answer: 1,
          explain: "They're colloquial and playful." }
      ]
    },

    {
      id: "s6-slang",
      title: "Internet slang & youth language",
      kind: "culture",
      summary: "yyds, 躺平, 内卷, 破防… what they mean, when they peaked, where not to use them.",
      vocab: [["躺平", "tǎngpíng", "lie flat; opt out of the rat race"], ["内卷", "nèijuǎn", "involution; exhausting zero-sum competition"], ["破防", "pòfáng", "be emotionally hit hard"], ["yyds", "yǒngyuǎn de shén", "GOAT (永远的神)"], ["凡尔赛", "Fán'ěrsài", "humblebrag"], ["绝绝子", "juéjuézǐ", "amazing (often ironic)"], ["666", "liùliùliù", "awesome, slick"]],
      slides: [
        { t: "text", h: "Fast-moving words",
          body: "网络用语 (internet slang) moves fast: many terms peak and fade within a few years. Understand them to follow social media and younger friends, but use them <b>sparingly and only casually</b>. Dates below are roughly when each term went mainstream." },
        { t: "table", h: "Big terms (1)",
          head: ["Term", "Meaning", "Notes"],
          rows: [
            ["666", "awesome, slick", "gaming, ~2015; 六 ≈ 溜 ‘smooth’"],
            ["yyds", "永远的神 ‘GOAT’", "~2021; pinyin initials"],
            ["内卷", "involution, rat race", "~2020; also in media"],
            ["躺平", "lie flat, opt out", "2021; social commentary"],
            ["破防", "emotionally hit hard", "~2021; from gaming ‘armour broken’"],
            ["绝绝子", "amazing (or ironic)", "2021; already dated"]
          ] },
        { t: "table", h: "Big terms (2)",
          head: ["Term", "Meaning", "Notes"],
          rows: [
            ["凡尔赛", "humblebrag", "2020; ‘Versailles’ style"],
            ["打工人", "working stiff", "2020; self-mocking"],
            ["社恐", "socially anxious", "short for 社交恐惧"],
            ["种草 / 拔草", "want to buy / lose the urge", "shopping apps"],
            ["佛系", "laid-back, ‘zen’", "~2017"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["这操作太666了！", "Zhè cāozuò tài liùliùliù le!", "That move was so slick!"],
            ["内卷太严重了，大家都在加班。", "Nèijuǎn tài yánzhòng le, dàjiā dōu zài jiābān.", "The rat race is out of control; everyone's working overtime."],
            ["我决定躺平了。", "Wǒ juédìng tǎngpíng le.", "I've decided to opt out."],
            ["听到这首歌，我直接破防了。", "Tīngdào zhè shǒu gē, wǒ zhíjiē pòfáng le.", "That song totally got to me."]
          ] },
        { t: "tip", h: "Register and shelf life",
          body: "Slang in a job interview or essay is a serious misstep. Slang also dates you: a 2016 term today can sound like a parent trying too hard. When unsure, ask a friend: 这个词现在还有人用吗？" }
      ],
      quiz: [
        { type: "choice", q: "yyds stands for…", options: ["一样的事", "永远的神", "有意思"], answer: 1,
          explain: "Pinyin initials of yǒngyuǎn de shén ‘forever a god’." },
        { type: "choice", q: "Someone complains that flying first class is ‘so tiring’. That's…", options: ["凡尔赛", "躺平", "破防"], answer: 0,
          explain: "A humblebrag: 凡尔赛." },
        { type: "choice", q: "内卷 refers to…", options: ["lying around doing nothing", "a gaming term for winning", "exhausting, zero-sum competition"], answer: 2,
          explain: "Everyone works harder with no one getting ahead." },
        { type: "choice", q: "Where is 绝绝子 appropriate?", options: ["A cover letter", "Joking with friends online", "A thesis"], answer: 1,
          explain: "Strictly casual, and already a bit dated." }
      ]
    },

    {
      id: "s6-accents",
      title: "Accents & Taiwan Mandarin",
      kind: "sound",
      summary: "儿化, missing retroflexes, n/l and f/h merges, and Taiwan vocabulary.",
      vocab: [["普通话", "pǔtōnghuà", "Standard Mandarin"], ["儿化", "érhuà", "r-suffixation"], ["口音", "kǒuyīn", "accent"], ["捷运", "jiéyùn", "metro (Taiwan)"], ["计程车", "jìchéngchē", "taxi (Taiwan)"], ["垃圾", "lājī", "rubbish (Taiwan: lèsè)"]],
      slides: [
        { t: "text", h: "One standard, many voices",
          body: "普通话 is based on Beijing pronunciation, but most people speak it with a regional colour. You'll understand far more people if you know the common patterns. You don't need to <b>copy</b> them, just recognise them." },
        { t: "table", h: "Common accent features",
          head: ["Feature", "Where", "Example"],
          rows: [
            ["heavy 儿化 (-r)", "Beijing, north", "哪儿, 一块儿, 玩儿"],
            ["zh ch sh → z c s", "much of the south, Taiwan", "是 shì → sì"],
            ["n / l merged", "Sichuan, Hunan, Nanjing…", "牛奶 → liúlǎi"],
            ["f / h confused", "Fujian, Hunan, Sichuan…", "飞机 → huījī"],
            ["-ng → -n", "much of the south, Taiwan", "生 shēng → sēn"],
            ["few neutral tones", "south, Taiwan", "东西 dōngxi → dōngxī"]
          ] },
        { t: "table", h: "Mainland vs Taiwan words",
          head: ["Mainland", "Taiwan", "Meaning"],
          rows: [
            ["出租车", "计程车", "taxi"],
            ["地铁", "捷运", "metro (Taipei)"],
            ["垃圾 lājī", "垃圾 lèsè", "rubbish: same word, new reading"],
            ["自行车", "脚踏车", "bicycle"],
            ["土豆", "马铃薯", "potato"],
            ["软件", "软体", "software"]
          ] },
        { t: "tip", h: "More to notice",
          body: "Taiwan writes in traditional characters (計程車, 捷運); they're shown simplified here. Taiwan also often reads 和 as hàn. Beijingers swallow syllables in fast speech: 这样 zhèyàng can sound like jiàng. Exposure to many speakers is the only real cure." }
      ],
      quiz: [
        { type: "choice", q: "A speaker says ‘sì bu sì’ for 是不是. This suggests…", options: ["a Beijing accent", "a southern or Taiwan accent", "a typo"], answer: 1,
          explain: "Retroflex zh/ch/sh often become z/c/s in the south and Taiwan." },
        { type: "choice", q: "捷运 is the Taiwan word for…", options: ["taxi", "bus", "metro"], answer: 2,
          explain: "Mainland 地铁 = Taipei 捷运." },
        { type: "choice", q: "Someone says ‘liúlǎi’ for 牛奶. Which merge?", options: ["n / l", "f / h", "zh / z"], answer: 0,
          explain: "n and l merge in many southwestern and central accents." },
        { type: "fill", zh: "在台北，我们坐___去机场。", en: "In Taipei, we took a taxi to the airport.", options: ["捷运", "计程车", "脚踏车"], answer: 1,
          explain: "Taiwan 计程车 = mainland 出租车." }
      ]
    },

    {
      id: "s6-sinitic",
      title: "Other Sinitic languages",
      kind: "culture",
      summary: "Cantonese, Wu, Min and Hakka at awareness level, and why they share writing.",
      vocab: [["方言", "fāngyán", "regional language, dialect"], ["粤语", "Yuèyǔ", "Cantonese"], ["吴语", "Wúyǔ", "Wu (incl. Shanghainese)"], ["闽南语", "Mǐnnányǔ", "Southern Min, Hokkien"], ["客家话", "Kèjiāhuà", "Hakka"], ["官话", "guānhuà", "Mandarin (dialect group)"]],
      slides: [
        { t: "text", h: "A family, not one language",
          body: "‘Chinese’ is a family. Besides Mandarin (官话, spoken across the north, centre and southwest), there are other Sinitic languages, usually called 方言. Many are <b>not mutually intelligible</b> with Mandarin. Standard written Chinese unifies them on paper." },
        { t: "table", h: "Major groups",
          head: ["Group", "Main regions", "Speakers (approx.)"],
          rows: [
            ["官话 Mandarin", "north, southwest, Yangtze", "~900 million"],
            ["吴语 Wu", "Shanghai, Zhejiang, S. Jiangsu", "~80 million"],
            ["粤语 Cantonese", "Guangdong, Hong Kong, Macau", "~80 million"],
            ["闽语 Min (incl. Hokkien)", "Fujian, Taiwan, SE Asia", "~75 million"],
            ["客家话 Hakka", "Guangdong, Fujian, Jiangxi, Taiwan", "~45 million"]
          ] },
        { t: "table", h: "A taste of Cantonese",
          head: ["Mandarin", "Cantonese", "Meaning"],
          rows: [
            ["是", "係 (haih)", "to be"],
            ["不", "唔 (m̀h)", "not"],
            ["他 / 她", "佢 (kéuih)", "he / she"],
            ["的", "嘅 (ge)", "possessive"],
            ["没有", "冇 (móuh)", "not have"]
          ] },
        { t: "tip", h: "Loanwords and labels",
          body: "Cantonese keeps final -p, -t, -k and has six or more tones, so Tang poems often rhyme better in it. Mandarin has borrowed from it: 买单 (from 埋单 ‘pay the bill’), 打的 ‘take a taxi’ (from 的士). Whether these are ‘languages’ or ‘dialects’ is partly a political question." }
      ],
      quiz: [
        { type: "choice", q: "Why can Cantonese and Mandarin speakers read the same newspaper?", options: ["They use the same pronunciation", "They share standard written Chinese", "Cantonese has no spoken form"], answer: 1,
          explain: "Formal writing follows Mandarin-based standard Chinese." },
        { type: "choice", q: "Shanghainese belongs to…", options: ["粤语", "闽南语", "吴语"], answer: 2,
          explain: "Shanghainese is a Wu variety." },
        { type: "choice", q: "Cantonese 佢 corresponds to Mandarin…", options: ["他 / 她", "不", "是"], answer: 0,
          explain: "佢 (kéuih) is the third-person pronoun." },
        { type: "choice", q: "Which Mandarin word came from Cantonese?", options: ["电脑", "学习", "买单"], answer: 2,
          explain: "From Cantonese 埋单 ‘settle the bill’." }
      ]
    },

    {
      id: "s6-academic",
      title: "Academic & formal writing",
      kind: "skill",
      summary: "鉴于, 就…而言, 不容忽视, 综上所述: the scaffolding of formal prose.",
      vocab: [["鉴于", "jiànyú", "in view of"], ["综上所述", "zōngshàng-suǒshù", "to sum up"], ["就…而言", "jiù…ér yán", "as far as… is concerned"], ["不容忽视", "bùróng-hūshì", "cannot be ignored"], ["有鉴于此", "yǒu jiàn yú cǐ", "in light of this"], ["笔者", "bǐzhě", "the (present) author"]],
      slides: [
        { t: "table", h: "Core expressions",
          head: ["Expression", "Meaning", "Use"],
          rows: [
            ["鉴于…", "in view of…", "state grounds"],
            ["有鉴于此", "in light of this", "lead to a decision"],
            ["就…而言", "as far as… is concerned", "narrow the scope"],
            ["不容忽视", "cannot be ignored", "stress importance"],
            ["由此可见", "from this we can see", "draw an inference"],
            ["综上所述", "to sum up the above", "final conclusion"]
          ] },
        { t: "table", h: "More scaffolding",
          head: ["Expression", "Meaning"],
          rows: [
            ["值得注意的是", "it is worth noting that"],
            ["在一定程度上", "to a certain extent"],
            ["…的主要原因在于…", "the main reason lies in…"],
            ["与…相比", "compared with…"],
            ["据统计", "according to statistics"],
            ["笔者认为", "the author believes"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["鉴于目前的情况，会议推迟举行。", "Jiànyú mùqián de qíngkuàng, huìyì tuīchí jǔxíng.", "In view of the current situation, the meeting is postponed."],
            ["就经济而言，这项政策是成功的。", "Jiù jīngjì ér yán, zhè xiàng zhèngcè shì chénggōng de.", "Economically speaking, this policy was a success."],
            ["环境问题不容忽视。", "Huánjìng wèntí bùróng-hūshì.", "Environmental problems cannot be ignored."],
            ["综上所述，城市化有利也有弊。", "Zōngshàng-suǒshù, chéngshìhuà yǒu lì yě yǒu bì.", "To sum up, urbanisation has both benefits and drawbacks."]
          ] },
        { t: "contrast", h: "Leave the chat at home",
          bad: ["我觉得这个问题挺重要的，反正大家都得注意。", "我觉得, 挺, 反正 are spoken fillers: out of place in a paper."],
          good: ["笔者认为，该问题不容忽视。", "Bǐzhě rènwéi, gāi wèntí bùróng-hūshì.", "The author believes this issue cannot be ignored."] },
        { t: "tip", h: "Style, not padding",
          body: "Academic Chinese favours nominal phrases (进行研究 rather than 研究), long 的-attributes, and hedges like 在一定程度上. But a stack of formulae with no content is 套话 ‘empty boilerplate’: readers notice." }
      ],
      quiz: [
        { type: "fill", zh: "___所述，该方法是有效的。", en: "To sum up, this method is effective.", options: ["鉴于", "综上", "就"], answer: 1,
          explain: "综上所述 = to sum up the above." },
        { type: "fill", zh: "就质量___，这个产品很不错。", en: "In terms of quality, this product is very good.", options: ["所述", "鉴于", "而言"], answer: 2,
          explain: "就…而言 = as far as… is concerned." },
        { type: "choice", q: "Academic equivalent of 我觉得:", options: ["我看", "笔者认为", "我想啊"], answer: 1,
          explain: "笔者 ‘the writer’ replaces 我 in formal prose." },
        { type: "order", en: "Environmental problems cannot be ignored.", tokens: ["环境", "问题", "不容", "忽视"] }
      ]
    },

    {
      id: "s6-reading",
      title: "Reading literature: strategy",
      kind: "skill",
      summary: "Tolerate unknowns, aim for ~98% coverage, and let a pop-up dictionary help.",
      vocab: [["覆盖率", "fùgàilǜ", "coverage rate"], ["生词", "shēngcí", "new word"], ["小说", "xiǎoshuō", "novel"], ["失眠", "shīmián", "insomnia"], ["猜", "cāi", "to guess"]],
      slides: [
        { t: "text", h: "The literature wall",
          body: "Literature is where learners hit a wall: rich vocabulary, classical echoes, dialogue in dialect. The key shift is <b>accepting that you won't know every word</b> — natives don't either. Reading research suggests about 98% known-word coverage for comfortable, unassisted reading." },
        { t: "table", h: "What coverage feels like",
          head: ["Words known", "Unknown per 100", "Experience"],
          rows: [
            ["90%", "10", "frustrating; constant lookups"],
            ["95%", "5", "hard but doable with help"],
            ["98%", "2", "comfortable; guess from context"],
            ["99%+", "1 or fewer", "pleasure reading"]
          ] },
        { t: "text", h: "Four habits",
          body: "<b>Tolerate unknowns</b>: skip a word if the sentence still makes sense. <b>Look up selectively</b>: only words that repeat or block meaning. <b>Use a pop-up dictionary</b> (browser extension or e-reader) so a lookup takes a second, not your flow. <b>Bridge with graded readers</b> before native novels." },
        { t: "examples", h: "Guess from the characters",
          items: [
            ["失眠", "shīmián", "lose + sleep = insomnia"],
            ["登山", "dēngshān", "climb + mountain = mountaineering"],
            ["冰箱", "bīngxiāng", "ice + box = fridge"],
            ["书架", "shūjià", "book + rack = bookshelf"]
          ] },
        { t: "tip", h: "Choose your first novels well",
          body: "Start with contemporary, dialogue-heavy, plot-driven books: e.g. 余华《活着》 — or translations of books you already know. Save 鲁迅 and anything heavy in 文言 for later. Re-reading is very efficient: the second pass needs far fewer lookups." }
      ],
      quiz: [
        { type: "choice", q: "Roughly what coverage do you need for comfortable unassisted reading?", options: ["50%", "70%", "98%"], answer: 2,
          explain: "Around 98%: about 2 unknown words per 100." },
        { type: "choice", q: "You hit an unknown word but the sentence still makes sense. Best move?", options: ["Keep reading", "Stop and look it up", "Restart the chapter"], answer: 0,
          explain: "Look up only what repeats or blocks meaning." },
        { type: "choice", q: "Best choice for a first native novel?", options: ["A Ming-dynasty classic in the original", "A contemporary, dialogue-heavy story", "A legal textbook"], answer: 1,
          explain: "Modern, plot-driven prose has the most familiar vocabulary." },
        { type: "choice", q: "Guess 书架 (书 book + 架 rack):", options: ["bookshop", "bookshelf", "bookmark"], answer: 1,
          explain: "A rack for books." }
      ]
    },

    {
      id: "s6-puns",
      title: "Puns, homophones & lucky words",
      kind: "culture",
      summary: "Upside-down 福, unlucky 4, lucky 8, 年年有余 and 谐音梗.",
      vocab: [["谐音", "xiéyīn", "homophone, pun"], ["谐音梗", "xiéyīngěng", "homophone pun (joke)"], ["年年有余", "niánnián yǒu yú", "surplus every year"], ["恭喜发财", "gōngxǐ fācái", "wishing you prosperity"], ["送终", "sòngzhōng", "attend a dying parent"]],
      slides: [
        { t: "text", h: "A language of homophones",
          body: "Mandarin has only about 400 syllables (around 1,300 with tones), so homophones are everywhere, and the culture plays with them constantly: New Year decorations, gift taboos, phone numbers, adverts and jokes (谐音梗)." },
        { t: "table", h: "Sound-alikes in daily life",
          head: ["Thing", "Sounds like", "So…"],
          rows: [
            ["福 upside down (倒)", "福到了 ‘luck has arrived’", "hang 福 upside down"],
            ["四 sì", "死 sǐ ‘death’", "avoid 4 in floors, numbers"],
            ["八 bā", "发 fā ‘prosper’", "8 is lucky"],
            ["鱼 yú", "余 yú ‘surplus’", "fish at New Year"],
            ["钟 zhōng", "终 zhōng ‘the end’", "never give a clock"],
            ["梨 lí", "离 lí ‘part’", "don't split a pear"]
          ] },
        { t: "examples", h: "Wishes and numbers",
          items: [
            ["年年有余", "niánnián yǒu yú", "May you have surplus every year (and fish!)."],
            ["恭喜发财", "gōngxǐ fācái", "Wishing you prosperity."],
            ["520", "wǔ èr líng", "≈ 我爱你; 20 May is an online Valentine's Day."],
            ["88", "bā bā", "≈ 拜拜 ‘bye-bye’."]
          ] },
        { t: "text", h: "谐音梗 in ads",
          body: "Ads love swapping one character in a famous 成语. A mosquito-repellent slogan turned 默默无闻 ‘unknown, quiet’ into 默默无蚊 ‘quietly mosquito-free’; a cough medicine used 咳不容缓 for 刻不容缓 ‘extremely urgent’. The joke only lands if you know the original." },
        { t: "tip", h: "Take it seriously",
          body: "Many people, especially older generations, take these taboos seriously. Avoid gifting clocks, pears, umbrellas (伞 sǎn ≈ 散 sàn ‘break up’) or anything in fours. Red envelopes with even amounts are safe, just not 4." }
      ],
      quiz: [
        { type: "choice", q: "Why is 福 hung upside down?", options: ["It's a printing mistake", "倒 ‘upside down’ sounds like 到 ‘arrive’", "Upside down means double luck"], answer: 1,
          explain: "福倒了 ≈ 福到了 ‘luck has arrived’." },
        { type: "choice", q: "Why avoid giving a clock?", options: ["送钟 sounds like 送终 ‘see someone off at death’", "Clocks are expensive", "Clocks mean lateness"], answer: 0,
          explain: "钟 zhōng ≈ 终 zhōng ‘the end’." },
        { type: "choice", q: "In 年年有余, 余 puns on…", options: ["雨 rain", "玉 jade", "鱼 fish"], answer: 2,
          explain: "That's why fish is eaten at New Year." },
        { type: "choice", q: "Which number is considered lucky?", options: ["4", "8", "14"], answer: 1,
          explain: "八 bā ≈ 发 fā ‘get rich’." }
      ]
    },

    {
      id: "s6-collocations",
      title: "Sounding natural: collocations",
      kind: "vocab",
      summary: "提高水平, 犯错误, 养成习惯, 发挥作用: plus measure-word nuance.",
      vocab: ["提高", "水平", "犯", "养成", "发挥", "作用"],
      slides: [
        { t: "text", h: "Why advanced learners sound foreign",
          body: "At this level you're understood, but word partnerships (搭配) give you away. English verbs don't map one-to-one: ‘increase your level’ is 提高水平, not 增加水平. <b>Learn verbs and nouns as chunks</b>, not separately." },
        { t: "table", h: "Natural vs unnatural",
          head: ["Natural", "Avoid", "English"],
          rows: [
            ["提高水平", "增加水平", "raise your level"],
            ["犯错误", "做错误", "make a mistake"],
            ["养成习惯", "做习惯", "form a habit"],
            ["发挥作用", "做作用", "play a role"],
            ["开会", "做会议", "hold a meeting"],
            ["取得成功", "得到成功", "achieve success"]
          ] },
        { t: "table", h: "Verbs and their partners",
          head: ["Verb", "Typical objects"],
          rows: [
            ["提高 (level, quality)", "水平, 质量, 效率, 能力"],
            ["增加 (amount)", "人数, 收入, 数量"],
            ["受到", "欢迎, 影响, 批评, 重视"],
            ["引起", "注意, 兴趣, 关注"],
            ["进行 (formal)", "研究, 讨论, 调查"],
            ["解决", "问题, 困难, 矛盾"]
          ] },
        { t: "table", h: "Measure-word nuance",
          head: ["量词", "Shape / nuance", "Examples"],
          rows: [
            ["条", "long, flexible", "一条河, 一条鱼, 一条新闻"],
            ["根", "long, thin, rigid", "一根筷子, 一根头发"],
            ["张", "flat surface", "一张纸, 一张桌子"],
            ["颗", "small and round", "一颗星星, 一颗心"],
            ["位", "people (respectful)", "一位老师"],
            ["场", "event with duration", "一场雨, 一场比赛"]
          ] },
        { t: "tip", h: "Beyond 个",
          body: "个 works almost anywhere, but the right measure word adds precision and style: 一位客人 is more respectful than 一个客人; 一场电影 is a screening, 一部电影 is a film. Store each noun with its 量词 as one chunk." }
      ],
      quiz: [
        { type: "fill", zh: "我想___我的中文水平。", en: "I want to improve my Chinese level.", options: ["增加", "提高", "长大"], answer: 1,
          explain: "水平 collocates with 提高." },
        { type: "fill", zh: "每个人都会___错误。", en: "Everyone makes mistakes.", options: ["做", "干", "犯"], answer: 2,
          explain: "犯错误 is the set collocation." },
        { type: "fill", zh: "请给我一___筷子。", en: "Please give me a chopstick.", options: ["张", "根", "颗"], answer: 1,
          explain: "Long, thin and rigid → 根." },
        { type: "choice", q: "Which is natural?", options: ["做好习惯", "发生好习惯", "养成好习惯"], answer: 2,
          explain: "Habits are 养成 ‘cultivated’." },
        { type: "order", en: "This method played a big role.", tokens: ["这个方法", "发挥了", "很大的", "作用"] }
      ]
    }

  ]
});

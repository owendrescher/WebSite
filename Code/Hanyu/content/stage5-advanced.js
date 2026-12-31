HY.stage({
  id: "s5",
  n: 5,
  title: "Upper-Intermediate",
  zh: "高级",
  band: "HSK 5–6",
  hours: "400–600 h",
  goal: "Read news and non-fiction, express nuanced views, and switch between spoken and written registers.",
  lessons: [

    {
      id: "s5-register",
      title: "Written vs spoken register",
      kind: "skill",
      summary: "书面语 swaps everyday words for compact classical ones: 之, 其, 于, 以, 该…",
      vocab: [["书面语", "shūmiànyǔ", "written language"], ["口语", "kǒuyǔ", "spoken language"], "由于", "然而", "因此", "其中"],
      slides: [
        { t: "text", h: "Two registers",
          body: "Chinese has a sharp split between spoken style (口语) and written style (书面语). Formal writing borrows short, mostly one-syllable function words from Classical Chinese. News, reports, signs and essays are full of them. <b>Learn to read them first</b>; use them in your own writing later." },
        { t: "table", h: "Classical function words",
          head: ["Written", "Spoken", "Meaning"],
          rows: [
            ["之", "的", "of, 's"],
            ["其", "他的 / 它的", "his, its, their"],
            ["于", "在 / 对 / 比", "at; to; than"],
            ["以", "用 / 为了", "with; in order to"],
            ["此 / 该", "这 / 这个", "this; the said…"],
            ["则", "就", "then; whereas"]
          ] },
        { t: "table", h: "Everyday pairs",
          head: ["Spoken", "Written", "Meaning"],
          rows: [
            ["但是", "但 / 然而", "but; however"],
            ["因为", "由于", "because (of)"],
            ["所以", "因此", "therefore"],
            ["在…里", "在…中", "in (a process)"],
            ["如果", "如 / 若", "if"],
            ["跟 / 和", "与", "and; with"]
          ] },
        { t: "examples", h: "Spot the written words",
          items: [
            ["该公司成立于2010年。", "Gāi gōngsī chénglì yú èr líng yī líng nián.", "The company was founded in 2010."],
            ["由于天气原因，航班取消。", "Yóuyú tiānqì yuányīn, hángbān qǔxiāo.", "Due to the weather, the flight is cancelled."],
            ["在学习中，我们会遇到很多问题。", "Zài xuéxí zhōng, wǒmen huì yùdào hěn duō wèntí.", "In the course of study, we'll meet many problems."],
            ["其中一半是学生。", "Qízhōng yíbàn shì xuésheng.", "Half of them are students."]
          ] },
        { t: "contrast", h: "Match the register",
          bad: ["我妈妈由于很累，因此于家休息。", "Written words in casual speech sound stiff, even comic."],
          good: ["我妈妈太累了，所以在家休息。", "Wǒ māma tài lèi le, suǒyǐ zài jiā xiūxi.", "My mum's really tired, so she's resting at home."] },
        { t: "tip", h: "Signs are a free textbook",
          body: "禁止吸烟 ‘no smoking’, 请勿触摸 ‘please do not touch’, 出口在此 ‘exit here’. 勿 = 不要, 此 = 这里. Read every sign you pass." }
      ],
      quiz: [
        { type: "choice", q: "Written equivalent of 因为:", options: ["于是", "由于", "以"], answer: 1,
          explain: "由于 is the formal ‘because of / due to’." },
        { type: "choice", q: "该 in 该公司 means…", options: ["should", "owe", "this / the (aforementioned)"], answer: 2,
          explain: "In formal writing 该 = 这个, referring back to something already mentioned." },
        { type: "fill", zh: "本店成立___1998年。", en: "This shop was founded in 1998.", options: ["之", "于", "其"], answer: 1,
          explain: "Written 于 = 在: 成立于… ‘founded in…’." },
        { type: "choice", q: "Which sentence is written register?", options: ["由于下雨，比赛取消。", "因为下雨了，所以比赛不比了。"], answer: 0,
          explain: "由于 and the compact 比赛取消 are typical of notices and news." }
      ]
    },

    {
      id: "s5-er",
      title: "而: contrast and linking",
      kind: "grammar",
      summary: "One small word for ‘whereas’, ‘and yet’, ‘and so’, and 不是…而是.",
      vocab: ["而", "而是", ["从而", "cóng'ér", "thereby"], "实际上", ["缺席", "quēxí", "be absent"]],
      slides: [
        { t: "text", h: "A flexible link",
          body: "而 links two parts, and the relation comes from context: <b>contrast</b> (‘whereas, but’), <b>smooth addition</b> (‘and, yet’), or linking a cause or purpose to an action. It's written-leaning, but survives in everyday chunks like 不是…而是." },
        { t: "table", h: "Main uses",
          head: ["Use", "Example", "Meaning"],
          rows: [
            ["contrast", "南方人爱吃米，而北方人爱吃面。", "…whereas northerners love noodles"],
            ["adj + 而 + adj", "这本书短而有趣。", "short and/yet interesting"],
            ["cause/purpose + 而 + V", "为理想而奋斗", "strive for an ideal"],
            ["不是 A 而是 B", "不是不想去，而是没时间。", "not A: rather B"],
            ["从而", "多练习，从而提高水平", "thereby"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["他看起来很年轻，而实际上已经五十岁了。", "Tā kàn qǐlái hěn niánqīng, ér shíjìshang yǐjīng wǔshí suì le.", "He looks young, but in fact he's already fifty."],
            ["他因病而缺席。", "Tā yīn bìng ér quēxí.", "He was absent due to illness."],
            ["不是我不想去，而是没时间。", "Bú shì wǒ bù xiǎng qù, ér shì méi shíjiān.", "It's not that I don't want to go; I just don't have time."]
          ] },
        { t: "contrast", h: "Not for two nouns",
          bad: ["我喜欢咖啡而茶。", "而 links verbs, adjectives and clauses, not two nouns."],
          good: ["我喜欢咖啡和茶。", "Wǒ xǐhuan kāfēi hé chá.", "I like coffee and tea."] },
        { t: "tip", h: "The most useful 而",
          body: "不是 A，而是 B corrects a wrong assumption: very common in speech and writing. Think of it as ‘it's not A: it's B’." }
      ],
      quiz: [
        { type: "fill", zh: "这不是他的错，___是我的错。", en: "It's not his fault; it's mine.", options: ["但", "则", "而"], answer: 2,
          explain: "不是…而是." },
        { type: "choice", q: "In 哥哥很高，而弟弟很矮, 而 expresses…", options: ["purpose", "contrast", "cause"], answer: 1,
          explain: "Two things compared: ‘whereas’." },
        { type: "choice", q: "Which is correct?", options: ["我买了苹果而香蕉。", "我买了苹果和香蕉。"], answer: 1,
          explain: "Nouns are joined with 和, not 而." },
        { type: "order", en: "It's not that I don't want to go; I'm busy.", tokens: ["不是", "我不想去", "而是", "我很忙"] }
      ]
    },

    {
      id: "s5-yi",
      title: "以, 以便, 以免",
      kind: "grammar",
      summary: "Formal ‘with / as’, ‘so that’ and ‘so as to avoid’.",
      vocab: [["以便", "yǐbiàn", "so that"], "以免", "预订", "事故", "质量"],
      slides: [
        { t: "text", h: "Classical 以",
          body: "以 is a classical preposition: ‘with, by means of, as’. It's everywhere in formal Chinese: 以…为… ‘take X as Y’. Two useful compounds: <b>以便</b> ‘so that (something good can happen)’ and <b>以免</b> ‘so as to avoid (something bad)’." },
        { t: "table", h: "Patterns",
          head: ["Pattern", "Meaning", "Example"],
          rows: [
            ["以 + means", "with, by, at", "以低价出售"],
            ["以 X 为 Y", "take X as Y", "以学生为中心"],
            ["…，以便…", "so that", "早点出发，以便准时到达"],
            ["…，以免…", "lest; to avoid", "多穿点，以免感冒"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["请提前预订，以便我们安排座位。", "Qǐng tíqián yùdìng, yǐbiàn wǒmen ānpái zuòwèi.", "Please book ahead so that we can arrange seating."],
            ["开车时别看手机，以免发生事故。", "Kāichē shí bié kàn shǒujī, yǐmiǎn fāshēng shìgù.", "Don't look at your phone while driving, to avoid an accident."],
            ["这家公司以质量为第一。", "Zhè jiā gōngsī yǐ zhìliàng wéi dì-yī.", "This company puts quality first."],
            ["他以第一名的成绩毕业。", "Tā yǐ dì-yī míng de chéngjì bìyè.", "He graduated top of his class."]
          ] },
        { t: "contrast", h: "Good result or bad one?",
          bad: ["带上雨伞，以便淋湿。", "以便 introduces a wanted outcome. Getting soaked is unwanted."],
          good: ["带上雨伞，以免淋湿。", "Dàishang yǔsǎn, yǐmiǎn línshī.", "Take an umbrella so you don't get soaked."] },
        { t: "tip", h: "Two traps",
          body: "In 以…为…, 为 is read <b>wéi</b> (‘to be, as’), not wèi. And 以免 already contains the ‘avoid’ idea, so don't add 不: 以免迟到 = to avoid being late." }
      ],
      quiz: [
        { type: "fill", zh: "请把地址写清楚，___我们及时送货。", en: "Please write the address clearly so we can deliver on time.", options: ["以免", "以便", "以为"], answer: 1,
          explain: "A wanted outcome → 以便." },
        { type: "fill", zh: "出门前检查一下，___忘带东西。", en: "Check before you go out so you don't forget anything.", options: ["以免", "以便", "所以"], answer: 0,
          explain: "Something to avoid → 以免." },
        { type: "choice", q: "为 in 以健康为重 is read…", options: ["wèi", "wéi"], answer: 1,
          explain: "以…为… uses wéi, ‘to take as’." },
        { type: "choice", q: "以免迟到 means…", options: ["even if late", "so as to be late", "to avoid being late"], answer: 2,
          explain: "以免 = so as to avoid; no extra 不 needed." }
      ]
    },

    {
      id: "s5-jiang-suo",
      title: "将 and 所 in formal writing",
      kind: "grammar",
      summary: "将 as ‘will’ or as written 把; 所 + verb for ‘what is V-ed’.",
      vocab: ["将", "所", ["所谓", "suǒwèi", "so-called"], "举行", "担心"],
      slides: [
        { t: "text", h: "Two jobs for 将",
          body: "① As an adverb 将 means ‘will, shall’ (= 会/要): 会议将于明天举行. ② As a preposition it replaces <b>把</b>: 请将表格交给前台 = 请把表格交给前台. Test: if a noun follows 将 and the main verb comes later, it's the 把 meaning." },
        { t: "table", h: "Spoken vs written",
          head: ["Spoken", "Written", "Use"],
          rows: [
            ["会 / 要", "将", "future"],
            ["把", "将", "disposal construction"],
            ["被", "被 / 为…所…", "passive"],
            ["V + 的", "所 + V + 的", "‘what is V-ed’"]
          ] },
        { t: "text", h: "所 + verb",
          body: "所 + verb turns a verb into ‘the thing that is V-ed’: 我所知道的 ‘what I know’. It sits right <b>before the verb, after the agent</b>. In speech it's optional (我知道的). Fixed forms: 所谓 ‘so-called’, 众所周知 ‘as everyone knows’, 为人所知 ‘known to people’." },
        { t: "examples", h: "In use",
          items: [
            ["比赛将在下午三点开始。", "Bǐsài jiāng zài xiàwǔ sān diǎn kāishǐ.", "The match will begin at 3 p.m."],
            ["请将手机调成静音。", "Qǐng jiāng shǒujī tiáochéng jìngyīn.", "Please set your phone to silent."],
            ["这正是我所担心的。", "Zhè zhèng shì wǒ suǒ dānxīn de.", "This is exactly what I was worried about."],
            ["他所说的都是真的。", "Tā suǒ shuō de dōu shì zhēn de.", "Everything he said is true."],
            ["众所周知，熊猫生活在中国。", "Zhòngsuǒzhōuzhī, xióngmāo shēnghuó zài Zhōngguó.", "As everyone knows, pandas live in China."]
          ] },
        { t: "tip", h: "所 trap",
          body: "所 comes <b>after</b> the agent: 我所知道的, never 所我知道的. And 所 doesn't replace 的: you still need 的 at the end or before a noun." }
      ],
      quiz: [
        { type: "choice", q: "In 请将门关好, 将 means…", options: ["will (future)", "把 (disposal)"], answer: 1,
          explain: "A noun (门) follows, then the verb 关: the 把 meaning." },
        { type: "choice", q: "In 飞机将于八点起飞, 将 means…", options: ["will (future)", "把 (disposal)"], answer: 0,
          explain: "将于… = 将在… ‘will, at…’." },
        { type: "fill", zh: "这就是我___需要的。", en: "This is just what I need.", options: ["将", "把", "所"], answer: 2,
          explain: "Agent + 所 + verb + 的." },
        { type: "order", en: "What he said is right.", tokens: ["他", "所", "说的", "是", "对的"] }
      ]
    },

    {
      id: "s5-sizige",
      title: "Four-character patterns",
      kind: "vocab",
      summary: "Build vivid four-syllable phrases: 一清二楚, 大大小小, 想来想去…",
      vocab: [["一清二楚", "yìqīng-èrchǔ", "perfectly clear"], ["大大小小", "dàdà-xiǎoxiǎo", "big and small, all sizes"], ["想来想去", "xiǎnglái-xiǎngqù", "think over and over"], ["有说有笑", "yǒushuō-yǒuxiào", "chatting and laughing"], ["高高兴兴", "gāogāo-xìngxìng", "happily"]],
      slides: [
        { t: "text", h: "The four-beat rhythm",
          body: "Chinese loves four-syllable rhythm. Besides 成语 (fixed idioms with stories) there are many <b>productive patterns</b> you can fill in yourself. They make speech vivid and writing balanced, and once you know the pattern you can decode new ones instantly." },
        { t: "table", h: "Common patterns",
          head: ["Pattern", "Example", "Meaning"],
          rows: [
            ["一 A 二 B", "一清二楚", "perfectly clear"],
            ["AABB", "高高兴兴", "happily, cheerfully"],
            ["大 A 大 B", "大吃大喝", "eat and drink lavishly"],
            ["有 A 有 B", "有说有笑", "chatting and laughing"],
            ["不 A 不 B", "不大不小", "just the right size"],
            ["A 来 A 去", "想来想去", "think it over and over"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["大大小小的事情都要他管。", "Dàdà-xiǎoxiǎo de shìqing dōu yào tā guǎn.", "He has to handle everything, big and small."],
            ["孩子们高高兴兴地去上学了。", "Háizimen gāogāo-xìngxìng de qù shàngxué le.", "The kids went off to school happily."],
            ["我想来想去，还是不去了。", "Wǒ xiǎnglái-xiǎngqù, háishi bú qù le.", "I thought it over and over; I'm not going after all."],
            ["他把房间打扫得干干净净。", "Tā bǎ fángjiān dǎsǎo de gāngān-jìngjìng.", "He cleaned the room spotless."]
          ] },
        { t: "contrast", h: "AABB is already intense",
          bad: ["他很高高兴兴地走了。", "Reduplication already adds intensity; 很 can't stack on top."],
          good: ["他高高兴兴地走了。", "Tā gāogāo-xìngxìng de zǒu le.", "He left happily."] },
        { t: "tip", h: "Which adjectives reduplicate?",
          body: "Two-syllable descriptive adjectives like 高兴, 干净, 清楚 go AABB. Some vivid ones like 雪白 ‘snow-white’ go ABAB instead: 雪白雪白. When unsure, check examples before inventing." }
      ],
      quiz: [
        { type: "choice", q: "一清二楚 means…", options: ["one or two things", "perfectly clear", "first and second"], answer: 1,
          explain: "一 A 二 B intensifies: completely clear." },
        { type: "choice", q: "Which is correct?", options: ["他很高高兴兴地走了。", "他高高兴兴地走了。"], answer: 1,
          explain: "No 很 before an AABB form." },
        { type: "fill", zh: "我们一路上有说有___。", en: "We chatted and laughed all the way.", options: ["哭", "吃", "笑"], answer: 2,
          explain: "The set phrase is 有说有笑." },
        { type: "choice", q: "大吃大喝 describes…", options: ["eating and drinking extravagantly", "eating a little", "a big birthday cake"], answer: 0,
          explain: "大 A 大 B = doing A and B on a grand (often wasteful) scale." }
      ]
    },

    {
      id: "s5-chengyu",
      title: "Chengyu: idioms with stories",
      kind: "culture",
      summary: "Ten high-frequency 成语, their stories, and how they work in a sentence.",
      vocab: [["马马虎虎", "mǎmǎhūhū", "so-so; careless"], ["一路平安", "yílù-píng'ān", "have a safe trip"], ["半途而废", "bàntú-érfèi", "give up halfway"], ["一举两得", "yìjǔ-liǎngdé", "kill two birds with one stone"], ["画蛇添足", "huàshé-tiānzú", "ruin something by overdoing it"], ["守株待兔", "shǒuzhū-dàitù", "wait passively for luck"], ["对牛弹琴", "duìniú-tánqín", "talk to the wrong audience"], ["入乡随俗", "rùxiāng-suísú", "when in Rome, do as the Romans do"]],
      slides: [
        { t: "text", h: "What is a 成语?",
          body: "成语 are fixed idioms, nearly always four characters, mostly from classical texts and stories. Natives use them in writing and educated speech all the time. The form is <b>fixed</b> — you can't swap characters. Many hide a story, and knowing it makes them stick." },
        { t: "table", h: "Everyday chengyu",
          head: ["成语", "Literally", "Meaning"],
          rows: [
            ["马马虎虎", "horse horse tiger tiger", "so-so; careless"],
            ["一路平安", "whole road peaceful", "have a safe trip"],
            ["自言自语", "self speaks, self talks", "talk to oneself"],
            ["半途而废", "halfway and abandon", "give up halfway"],
            ["一举两得", "one move, two gains", "two birds, one stone"],
            ["入乡随俗", "enter village, follow customs", "when in Rome…"]
          ] },
        { t: "table", h: "Story chengyu",
          head: ["成语", "Story", "Meaning"],
          rows: [
            ["画蛇添足", "Winner of a snake-drawing race adds feet, and loses", "spoil it by overdoing"],
            ["守株待兔", "Farmer waits by a stump for another rabbit to crash", "wait for luck, not work"],
            ["对牛弹琴", "A musician plays the zither to a cow", "wrong audience"],
            ["胸有成竹", "A painter sees the bamboo in his mind first", "have a plan ready"]
          ] },
        { t: "examples", h: "Grammatical roles",
          items: [
            ["做事不能半途而废。", "Zuò shì bù néng bàntú-érfèi.", "You can't give up halfway. (predicate)"],
            ["祝你一路平安！", "Zhù nǐ yílù-píng'ān!", "Have a safe trip! (object of 祝)"],
            ["他胸有成竹地走上台。", "Tā xiōngyǒu-chéngzhú de zǒushang tái.", "He walked on stage fully prepared. (adverbial + 地)"],
            ["骑车上班，一举两得。", "Qí chē shàngbān, yìjǔ-liǎngdé.", "Cycling to work kills two birds with one stone."],
            ["跟他讲道理简直是对牛弹琴。", "Gēn tā jiǎng dàoli jiǎnzhí shì duìniú-tánqín.", "Reasoning with him is like talking to a wall."]
          ] },
        { t: "tip", h: "Dose and connotation",
          body: "One well-placed 成语 sounds educated; three in a sentence sounds like a textbook. Check connotation too: 马马虎虎 about your day = ‘so-so’, but about a person = ‘careless’ (a criticism)." }
      ],
      quiz: [
        { type: "choice", q: "Someone keeps adding unnecessary decorations and ruins the design. Which fits?", options: ["胸有成竹", "一路平安", "画蛇添足"], answer: 2,
          explain: "Adding feet to a snake: overdoing it spoils the result." },
        { type: "fill", zh: "学习不能___，要坚持下去。", en: "You can't give up halfway when studying; keep going.", options: ["半途而废", "一举两得", "入乡随俗"], answer: 0,
          explain: "半途而废 = abandon halfway." },
        { type: "choice", q: "守株待兔 criticises…", options: ["working too hard", "waiting passively for luck", "speaking to the wrong audience"], answer: 1,
          explain: "The farmer stopped farming to wait for another rabbit." },
        { type: "fill", zh: "在中国就用筷子吧，___嘛。", en: "In China, use chopsticks, when in Rome…", options: ["对牛弹琴", "自言自语", "入乡随俗"], answer: 2,
          explain: "入乡随俗 = follow local customs." },
        { type: "order", en: "I wish you a safe journey.", tokens: ["祝", "你", "一路平安"] }
      ]
    },

    {
      id: "s5-connectors",
      title: "Connectors for arguments",
      kind: "skill",
      summary: "首先/其次/最后, 一方面…另一方面, 换句话说, 何况, 总之.",
      vocab: ["首先", "其次", "总之", ["换句话说", "huàn jù huà shuō", "in other words"], ["何况", "hékuàng", "let alone"], ["况且", "kuàngqiě", "besides, moreover"]],
      slides: [
        { t: "table", h: "The toolkit",
          head: ["Function", "Connectors", "Example opener"],
          rows: [
            ["sequence", "首先 / 其次 / 最后", "首先，我们要…"],
            ["two sides", "一方面…另一方面…", "一方面…，另一方面…"],
            ["extra reason", "况且 / 再说", "况且，他还是个孩子。"],
            ["rephrase", "换句话说 / 也就是说", "换句话说，…"],
            ["example", "比如 / 例如 / 以…为例", "以北京为例，…"],
            ["conclusion", "总之 / 总的来说", "总之，…"]
          ] },
        { t: "text", h: "何况 vs 况且",
          body: "<b>况且</b> adds another reason: ‘besides, what's more’. <b>何况</b> is rhetorical: ‘let alone, all the more so’, often ending in 呢: 大人都搬不动，何况孩子呢？ ‘Even adults can't lift it, let alone a child.’" },
        { t: "examples", h: "A mini argument",
          items: [
            ["首先，网上学习很方便。", "Shǒuxiān, wǎngshang xuéxí hěn fāngbiàn.", "First, online learning is convenient."],
            ["其次，费用比较低。", "Qícì, fèiyòng bǐjiào dī.", "Second, the cost is fairly low."],
            ["一方面它节省时间，另一方面它缺少交流。", "Yì fāngmiàn tā jiéshěng shíjiān, lìng yì fāngmiàn tā quēshǎo jiāoliú.", "On the one hand it saves time; on the other, it lacks interaction."],
            ["换句话说，它不能完全代替课堂。", "Huàn jù huà shuō, tā bù néng wánquán dàitì kètáng.", "In other words, it can't fully replace the classroom."],
            ["总之，各有利弊。", "Zǒngzhī, gè yǒu lìbì.", "In short, each has pros and cons."]
          ] },
        { t: "tip", h: "Exam skeleton",
          body: "In HSK writing and speaking tasks, a clear 首先…其次…最后…总之 skeleton earns easy marks. Don't use 然后 as an all-purpose ‘and then’ in arguments: it's for sequences of events, not logic." }
      ],
      quiz: [
        { type: "fill", zh: "这个问题连专家都不懂，___我们呢？", en: "Even experts don't understand this, let alone us.", options: ["况且", "何况", "总之"], answer: 1,
          explain: "何况…呢 = let alone." },
        { type: "fill", zh: "___，学外语没有捷径，只能多练。", en: "In short, there's no shortcut to learning a language; you just have to practise.", options: ["其次", "何况", "总之"], answer: 2,
          explain: "Wrapping up → 总之." },
        { type: "choice", q: "一方面…，___…", options: ["其他方面", "另一方面", "第二方面"], answer: 1,
          explain: "The fixed pair is 一方面…另一方面." },
        { type: "order", en: "In other words, he doesn't agree.", tokens: ["换句话说", "他", "不", "同意"] }
      ]
    },

    {
      id: "s5-headlines",
      title: "Reading news headlines",
      kind: "skill",
      summary: "Abbreviations, one-character verbs and missing particles.",
      vocab: [["北大", "Běi-Dà", "Peking University"], "高考", ["两会", "liǎng huì", "the Two Sessions"], "环保", ["赴", "fù", "go to (formal)"], ["逾", "yú", "exceed, over"]],
      slides: [
        { t: "text", h: "Compressed Chinese",
          body: "Headlines compress hard: they drop particles (了, 的, 着), use one-character written verbs, and lean on abbreviations (缩略语). 北大学生赴港交流 packs a whole sentence: ‘Peking University students go to Hong Kong on an exchange.’" },
        { t: "table", h: "Common abbreviations",
          head: ["Short", "Full form", "Meaning"],
          rows: [
            ["北大", "北京大学", "Peking University"],
            ["高考", "高等学校招生考试", "college entrance exam"],
            ["两会", "人大和政协的会议", "the ‘Two Sessions’"],
            ["环保", "环境保护", "environmental protection"],
            ["外贸", "对外贸易", "foreign trade"],
            ["港", "香港", "Hong Kong"]
          ] },
        { t: "table", h: "Headline verbs",
          head: ["Headline", "Everyday", "Meaning"],
          rows: [
            ["赴", "去", "go to"],
            ["称", "说", "say, claim"],
            ["逾", "超过", "more than"],
            ["拟", "打算", "plan to"],
            ["获", "得到", "win, obtain"],
            ["遭", "受到", "suffer"]
          ] },
        { t: "examples", h: "Decode these",
          items: [
            ["多地高考成绩今日公布", "Duō dì gāokǎo chéngjì jīnrì gōngbù", "Gaokao results released today in many regions"],
            ["专家称明年房价将稳定", "Zhuānjiā chēng míngnián fángjià jiāng wěndìng", "Experts say housing prices will stabilise next year"],
            ["中国女排获世界杯冠军", "Zhōngguó nǚpái huò Shìjièbēi guànjūn", "Chinese women's volleyball team wins the World Cup"],
            ["逾万人参加马拉松", "Yú wàn rén cānjiā mǎlāsōng", "Over 10,000 people run the marathon"]
          ] },
        { t: "tip", h: "Three-step decoding",
          body: "① Find the verb, often one character like 获, 赴, 遭. ② Expand abbreviations: they usually keep the first character of each word (北京大学 → 北大, 环境保护 → 环保). ③ Mentally add 了 and 的." }
      ],
      quiz: [
        { type: "choice", q: "北大 stands for…", options: ["北方大学", "北京大学", "北京大楼"], answer: 1,
          explain: "First character of each word: 北(京) 大(学)." },
        { type: "choice", q: "赴 in headlines means…", options: ["to pay", "to go to", "to escape"], answer: 1,
          explain: "赴 = 去, e.g. 赴京 ‘go to Beijing’." },
        { type: "choice", q: "环保 is short for…", options: ["环球保险", "环境保安", "环境保护"], answer: 2,
          explain: "环(境)保(护): environmental protection." },
        { type: "fill", zh: "专家___：明年经济将增长。", en: "Experts say the economy will grow next year.", options: ["称", "赴", "获"], answer: 0,
          explain: "称 = 说 in news style." }
      ]
    },

    {
      id: "s5-softening",
      title: "Face, softening and polite no",
      kind: "culture",
      summary: "Hear the ‘no’ inside 我考虑一下, 不太方便 and 改天吧.",
      vocab: [["面子", "miànzi", "face, prestige"], "考虑", "方便", ["改天", "gǎitiān", "another day"], "恐怕", "尽量"],
      slides: [
        { t: "text", h: "Why not just say no?",
          body: "面子 (face) shapes Chinese conversation: people avoid a flat ‘no’ that could embarrass either side. A refusal is usually wrapped in hesitation, an excuse or a postponement. <b>Hearing</b> the ‘no’ inside polite words matters as much as producing it." },
        { t: "table", h: "Polite refusals",
          head: ["Phrase", "Literally", "Often means"],
          rows: [
            ["我考虑一下。", "I'll think about it.", "Probably not."],
            ["不太方便。", "Not very convenient.", "No (don't ask why)."],
            ["改天吧。", "Another day.", "Not now, maybe never."],
            ["再说吧。", "We'll talk later.", "Let's drop it."],
            ["我尽量。", "I'll do my best.", "Don't count on it."],
            ["有点儿难。", "A bit difficult.", "Very likely impossible."]
          ] },
        { t: "text", h: "Softening tools",
          body: "吧 turns orders into suggestions. 一下 and 一点儿 make requests smaller: 帮我看一下. 能不能 / 可不可以 make requests politer. 好像, 可能, 恐怕 hedge statements. 不好意思 opens almost any request." },
        { t: "examples", h: "In use",
          items: [
            ["不好意思，今天晚上我不太方便。", "Bù hǎoyìsi, jīntiān wǎnshang wǒ bú tài fāngbiàn.", "Sorry, tonight isn't really convenient for me."],
            ["这个价格恐怕有点儿高。", "Zhège jiàgé kǒngpà yǒudiǎnr gāo.", "I'm afraid this price is a bit high."],
            ["你能不能帮我看一下？", "Nǐ néng bu néng bāng wǒ kàn yíxià?", "Could you take a quick look for me?"],
            ["谢谢你的好意，我心领了。", "Xièxie nǐ de hǎoyì, wǒ xīnlǐng le.", "Thanks for the kind thought: I appreciate it (but I'll decline)."]
          ] },
        { t: "tip", h: "Giving face",
          body: "Deflect praise: 哪里哪里, 还差得远呢. Expect a ritual refusal or two around gifts, paying the bill and invitations. Accepting an invitation or a toast is 给面子 ‘giving face’; refusing bluntly (不给面子) has a real social cost." }
      ],
      quiz: [
        { type: "choice", q: "A colleague answers your proposal with 这个……我考虑一下吧. Most likely…", options: ["They'll definitely say yes tomorrow.", "They didn't hear you.", "They're politely leaning towards no."], answer: 2,
          explain: "考虑一下 is often a soft refusal." },
        { type: "choice", q: "Which request is the most polite?", options: ["帮我看！", "你能不能帮我看一下？", "你帮我看。"], answer: 1,
          explain: "能不能 + 一下 softens the request." },
        { type: "fill", zh: "这件事___有点儿难。", en: "I'm afraid this is a bit difficult.", options: ["竟然", "终于", "恐怕"], answer: 2,
          explain: "恐怕 hedges bad news." },
        { type: "choice", q: "Someone praises your Chinese. A natural reply:", options: ["对，我的中文很好。", "哪里哪里，还差得远呢。", "谢谢，我知道。"], answer: 1,
          explain: "Deflecting praise is the polite norm." }
      ]
    }

  ]
});

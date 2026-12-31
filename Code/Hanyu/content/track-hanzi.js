HY.stage({
  id: "hz",
  n: "C",
  title: "Characters",
  zh: "汉字",
  band: "All levels",
  hours: "ongoing",
  goal: "Read and write characters by understanding how they're built.",
  lessons: [

    {
      id: "hz-strokes",
      title: "The 8 basic strokes",
      kind: "chars",
      summary: "横, 竖, 撇, 捺, 点, 提, 折, 钩: the building blocks of every character.",
      vocab: [["笔画", "bǐhuà", "stroke"], ["横", "héng", "horizontal stroke"], ["竖", "shù", "vertical stroke"], ["撇", "piě", "left-falling stroke"], ["捺", "nà", "right-falling stroke"], ["永", "yǒng", "forever"]],
      slides: [
        { t: "text", h: "A small toolkit",
          body: "Every character is built from a small set of strokes (笔画). Learn the 8 basic ones and their names; the rest are combinations, like 横折钩. Writing each stroke in the right direction makes your handwriting legible, and helps you read other people's." },
        { t: "table", h: "Basic strokes (1)",
          head: ["Stroke", "Name", "Direction", "Seen in"],
          rows: [
            ["一", "横 héng", "left → right", "三"],
            ["丨", "竖 shù", "top → bottom", "十"],
            ["丿", "撇 piě", "sweep down-left", "人 (left)"],
            ["㇏", "捺 nà", "sweep down-right", "人 (right)"]
          ] },
        { t: "table", h: "Basic strokes (2)",
          head: ["Stroke", "Name", "Direction", "Seen in"],
          rows: [
            ["丶", "点 diǎn", "short dot", "六 (top)"],
            ["㇀", "提 tí", "flick up-right", "扌 in 打"],
            ["㇕", "折 zhé", "turns a corner", "口 (2nd stroke)"],
            ["亅", "钩 gōu", "hook at the end", "小 (middle)"]
          ] },
        { t: "examples", h: "Characters as stroke sums",
          items: [
            ["十", "shí", "ten: 横 + 竖"],
            ["人", "rén", "person: 撇 + 捺"],
            ["大", "dà", "big: 横 + 撇 + 捺"],
            ["天", "tiān", "sky: 横 + 横 + 撇 + 捺"],
            ["口", "kǒu", "mouth: 竖 + 横折 + 横"]
          ] },
        { t: "tip", h: "永字八法",
          body: "Calligraphers practise all eight basic strokes with one character: 永 ‘forever’. Dictionaries often group strokes into just five classes, 横 竖 撇 点 折, counting 提 with 横 and 捺 with 点. That's how stroke-count indexes are sorted." }
      ],
      quiz: [
        { type: "choice", q: "Which stroke goes from top to bottom?", options: ["横", "竖", "提"], answer: 1,
          explain: "竖 = vertical." },
        { type: "choice", q: "The two strokes of 人 are…", options: ["横 and 竖", "点 and 提", "撇 and 捺"], answer: 2,
          explain: "Left-falling 撇, then right-falling 捺." },
        { type: "choice", q: "Which character is traditionally used to practise all eight strokes?", options: ["永", "八", "大"], answer: 0,
          explain: "永字八法 ‘the eight principles of 永’." },
        { type: "fill", zh: "十：先写横，再写___。", en: "十: first the horizontal, then the ___.", options: ["撇", "竖", "点"], answer: 1,
          explain: "十 = 横 then 竖." }
      ]
    },

    {
      id: "hz-order",
      title: "Stroke order rules",
      kind: "chars",
      summary: "Top to bottom, left to right, outside in, and close the frame last.",
      vocab: [["笔顺", "bǐshùn", "stroke order"], "先", "再", ["国", "guó", "country"], ["回", "huí", "return"]],
      slides: [
        { t: "text", h: "Not arbitrary",
          body: "Stroke order follows a few rules that make writing fast and balanced. It matters for handwriting input on phones and for reading cursive. Learn the rules once and most new characters fall into place." },
        { t: "table", h: "The core rules",
          head: ["Rule", "Example", "Order"],
          rows: [
            ["top before bottom", "三", "一 → 二 → 三"],
            ["left before right", "明", "日, then 月"],
            ["horizontal before vertical", "十", "横, then 竖"],
            ["撇 before 捺", "人, 八", "left sweep, then right"],
            ["outside before inside", "月, 同", "frame, then contents"],
            ["close the frame last", "回, 国", "bottom 横 seals the box"]
          ] },
        { t: "text", h: "Two more rules",
          body: "<b>Middle before sides</b> when the middle dominates: 小, 水, 山 start with the central stroke. <b>Bottom-left enclosures go last</b>: in 这, 远, 建 the 辶 or 廴 is written after what it holds. A few dots also come last: the final 点 of 我 and 犬." },
        { t: "examples", h: "Walk-throughs",
          items: [
            ["国", "guó", "country: left 丨, 横折, then 玉 inside, last 横 closes"],
            ["小", "xiǎo", "small: middle hook first, then left and right"],
            ["这", "zhè", "this: 文 first, 辶 last"],
            ["山", "shān", "mountain: middle 丨 first"]
          ] },
        { t: "tip", h: "Why bother?",
          body: "Phone handwriting input tolerates some errors, but wrong order produces wobbly, unbalanced characters and leaves you unable to read cursive. Watch a stroke-order animation (most dictionary apps have one) the first few times you meet a character." }
      ],
      quiz: [
        { type: "choice", q: "In 回, which stroke comes last?", options: ["the inner 口", "the bottom stroke that closes the outer frame", "the left vertical"], answer: 1,
          explain: "Fill the box, then close it." },
        { type: "choice", q: "In 小, what is written first?", options: ["the left dot", "the right dot", "the middle hook"], answer: 2,
          explain: "Middle before sides." },
        { type: "choice", q: "In 这, the 辶 is written…", options: ["last", "first", "in the middle"], answer: 0,
          explain: "Bottom-left enclosures come after their contents." },
        { type: "order", en: "First write the top, then the bottom.", tokens: ["先", "写", "上边", "再写", "下边"] }
      ]
    },

    {
      id: "hz-radicals",
      title: "Radicals: meaning categories",
      kind: "chars",
      summary: "18 high-value radicals that hint at what a character is about.",
      vocab: [["部首", "bùshǒu", "radical"], ["偏旁", "piānpáng", "character component"], ["氵", "sāndiǎnshuǐ", "water radical"], ["亻", "dānrénpáng", "person radical"], ["扌", "tíshǒupáng", "hand radical"], ["讠", "yánzìpáng", "speech radical"], ["艹", "cǎozìtóu", "grass radical"], ["辶", "zǒuzhīr", "walking radical"]],
      slides: [
        { t: "text", h: "A category, not a definition",
          body: "A radical (部首) is the component a dictionary files a character under, and it often hints at meaning. 氵 ‘water’ appears in 河 ‘river’, 洗 ‘wash’, 海 ‘sea’. Radicals don't give the exact meaning: they <b>narrow the category</b>." },
        { t: "table", h: "Radicals (1)",
          head: ["Radical", "Meaning", "Examples"],
          rows: [
            ["氵", "water", "河 海 洗 游"],
            ["讠 (言)", "speech", "说 话 语 请"],
            ["扌 (手)", "hand, action", "打 拿 找 推"],
            ["口", "mouth", "吃 喝 叫 唱"],
            ["木", "tree, wood", "树 林 桌 椅"],
            ["艹", "grass, plants", "花 草 茶 菜"]
          ] },
        { t: "table", h: "Radicals (2)",
          head: ["Radical", "Meaning", "Examples"],
          rows: [
            ["亻 (人)", "person", "你 他 住 休"],
            ["女", "woman", "妈 姐 好 她"],
            ["心 / 忄", "heart, mind", "想 忘 忙 怕"],
            ["日", "sun, time", "明 早 晚 时"],
            ["月", "moon; flesh, body", "脸 脚 胖 肚"],
            ["钅 (金)", "metal", "钱 铁 银 钟"]
          ] },
        { t: "table", h: "Radicals (3)",
          head: ["Radical", "Meaning", "Examples"],
          rows: [
            ["纟 (糸)", "silk, thread", "红 给 绿 线"],
            ["土", "earth", "地 场 城 坐"],
            ["火 / 灬", "fire", "炒 烧 热 点"],
            ["宀", "roof", "家 字 安 室"],
            ["辶", "walking, movement", "进 还 远 道"],
            ["疒", "illness", "病 疼 瘦 痛"]
          ] },
        { t: "tip", h: "Two traps",
          body: "Radicals change shape by position: 心 → 忄, 手 → 扌, 人 → 亻, 水 → 氵, 火 → 灬 (at the bottom, as in 热). And 月 on the left is usually <b>flesh</b> (from 肉), not moon: 脸 face, 脚 foot, 肚 belly, 胖 fat." }
      ],
      quiz: [
        { type: "choice", q: "Which character probably relates to illness?", options: ["河", "病", "说"], answer: 1,
          explain: "疒 is the illness radical." },
        { type: "choice", q: "What does 讠 suggest?", options: ["water", "walking", "speech"], answer: 2,
          explain: "讠 is the simplified form of 言 ‘speech’." },
        { type: "choice", q: "月 in 脸 and 脚 originally means…", options: ["flesh, body", "moon", "month"], answer: 0,
          explain: "Left-side 月 usually comes from 肉 ‘flesh’." },
        { type: "fill", zh: "我喜欢在___里游泳。", en: "I like swimming in the sea.", options: ["每", "悔", "海"], answer: 2,
          explain: "Sea → water radical 氵." }
      ]
    },

    {
      id: "hz-xingsheng",
      title: "Sound + meaning compounds",
      kind: "chars",
      summary: "形声字 (~80% of characters): one part for meaning, one for sound.",
      vocab: [["形声字", "xíngshēngzì", "phono-semantic compound"], "清", "请", "晴", "情", "饱", "抱"],
      slides: [
        { t: "text", h: "The master key",
          body: "About <b>80%</b> of characters are 形声字: one part hints at meaning (形旁), the other at sound (声旁). 妈 = 女 ‘woman’ + 马 mǎ (sound) → mā ‘mum’. This is the single most powerful key for remembering characters." },
        { t: "table", h: "The 青 family",
          head: ["Char", "Pinyin", "Meaning", "Meaning hint"],
          rows: [
            ["清", "qīng", "clear", "氵 water"],
            ["请", "qǐng", "please, invite", "讠 speech"],
            ["晴", "qíng", "sunny", "日 sun"],
            ["情", "qíng", "feeling", "忄 heart"],
            ["睛", "jīng", "eyeball", "目 eye"],
            ["精", "jīng", "refined, essence", "米 rice"]
          ] },
        { t: "table", h: "The 马 family",
          head: ["Char", "Pinyin", "Meaning", "Meaning hint"],
          rows: [
            ["妈", "mā", "mum", "女 woman"],
            ["吗", "ma", "question particle", "口 mouth"],
            ["骂", "mà", "scold", "口口 two mouths"],
            ["码", "mǎ", "code, number", "石 stone"]
          ] },
        { t: "table", h: "The 包 family",
          head: ["Char", "Pinyin", "Meaning", "Meaning hint"],
          rows: [
            ["跑", "pǎo", "run", "足 foot"],
            ["饱", "bǎo", "full (after eating)", "饣 food"],
            ["抱", "bào", "hug", "扌 hand"],
            ["炮", "pào", "cannon", "火 fire"]
          ] },
        { t: "tip", h: "A hint, not a rule",
          body: "The sound hint is approximate: tones and initials often differ, and 3,000 years of sound change broke some links (江 jiāng from 工 gōng). The sound part can sit anywhere: 问 wèn has 门 mén outside, 草 cǎo has 早 zǎo below." }
      ],
      quiz: [
        { type: "choice", q: "In 晴 ‘sunny’, which part gives the meaning?", options: ["青", "日"], answer: 1,
          explain: "日 = sun; 青 gives the sound qíng." },
        { type: "choice", q: "Guess the pronunciation of 蚂 (in 蚂蚁 ‘ant’):", options: ["bāo", "qīng", "mǎ"], answer: 2,
          explain: "The sound part is 马 mǎ; 虫 ‘insect’ gives the meaning." },
        { type: "choice", q: "What does 饱 (饣 + 包) likely mean?", options: ["full (after eating)", "to run", "to hug"], answer: 0,
          explain: "饣 is the food radical." },
        { type: "fill", zh: "___你帮我一下。", en: "Please help me.", options: ["情", "清", "请"], answer: 2,
          explain: "Speech radical 讠 → 请 ‘please’." },
        { type: "fill", zh: "今天天气很___。", en: "The weather is sunny today.", options: ["晴", "睛", "精"], answer: 0,
          explain: "Sun radical 日 → 晴." }
      ]
    },

    {
      id: "hz-pictographs",
      title: "Pictographs & ideographs",
      kind: "chars",
      summary: "象形, 指事, 会意: memorable, but a small minority of characters.",
      vocab: [["象形", "xiàngxíng", "pictograph"], ["会意", "huìyì", "compound ideograph"], ["指事", "zhǐshì", "indicative character"], "休", "森林"],
      slides: [
        { t: "text", h: "The pictorial types",
          body: "The traditional analysis (六书) names several character types. Three are pictorial: <b>象形</b> pictographs draw a thing; <b>指事</b> indicatives add a pointer to a picture or abstract mark; <b>会意</b> compound ideographs combine two meanings." },
        { t: "table", h: "Three types",
          head: ["Type", "Characters", "How it works"],
          rows: [
            ["象形 pictograph", "日 月 山 人 木", "stylised drawings: sun, moon, peaks, person, tree"],
            ["指事 indicative", "上 下 本", "a mark above/below a line; 本 = mark at the root of 木"],
            ["会意 compound", "休 明 林 森 好", "two or more meanings combined"]
          ] },
        { t: "examples", h: "会意 at work",
          items: [
            ["休", "xiū", "rest: a person 亻 leaning on a tree 木"],
            ["明", "míng", "bright: sun 日 + moon 月"],
            ["林", "lín", "woods: two trees"],
            ["森", "sēn", "forest: three trees"],
            ["好", "hǎo", "good: woman 女 + child 子"]
          ] },
        { t: "text", h: "Why Chinese isn't ‘picture writing’",
          body: "Pictographs are only a few percent of characters, and after 3,000 years of stylisation few still look like their objects. Most characters (~80%) are sound + meaning compounds. Chinese writing records <b>words of the spoken language</b>, sounds included." },
        { t: "tip", h: "Folk etymology",
          body: "Stories like ‘好 = a woman with her child’ are fine as memory hooks, but don't trust them as history: many popular explanations are modern inventions. For real history, look up the oracle-bone (甲骨文) form." }
      ],
      quiz: [
        { type: "choice", q: "休 combines 亻 and 木 to mean…", options: ["forest", "rest", "body"], answer: 1,
          explain: "A person leaning against a tree." },
        { type: "choice", q: "Which type is 上?", options: ["象形 pictograph", "形声 sound-meaning compound", "指事 indicative"], answer: 2,
          explain: "A mark above a line indicates ‘above’." },
        { type: "choice", q: "Roughly what share of characters are pictographs?", options: ["almost all", "about half", "a small minority"], answer: 2,
          explain: "Most characters are 形声字." },
        { type: "fill", zh: "三个木是___。", en: "Three trees make a forest.", options: ["林", "森", "本"], answer: 1,
          explain: "林 = two trees, 森 = three." }
      ]
    },

    {
      id: "hz-simplified",
      title: "Simplified & traditional",
      kind: "chars",
      summary: "Why 门 was 門, and how merges like 发/髮/發 trip up conversion.",
      vocab: [["简体字", "jiǎntǐzì", "simplified characters"], ["繁体字", "fántǐzì", "traditional characters"], "头发", "门"],
      slides: [
        { t: "text", h: "The reform",
          body: "In the 1950s–60s the PRC simplified about 2,000 characters to boost literacy (scheme 1956, general list 1964, revised 1986). Mainland China, Singapore and Malaysia use <b>simplified</b>; Taiwan, Hong Kong and Macau use <b>traditional</b>. Many simplified forms revived older cursive or folk shapes." },
        { t: "table", h: "Methods of simplification",
          head: ["Traditional", "Simplified", "Method"],
          rows: [
            ["言 (radical)", "讠", "cursive form of a radical"],
            ["門", "门", "cursive outline"],
            ["馬", "马", "cursive outline"],
            ["雲", "云", "keep one part (an older form)"],
            ["燈", "灯", "new sound part 丁 dīng"],
            ["後", "后", "merged with a homophone"]
          ] },
        { t: "table", h: "Merged characters",
          head: ["Simplified", "Traditional sources", "Meanings"],
          rows: [
            ["后", "後 / 后", "after / empress"],
            ["发", "發 / 髮", "send, emit / hair"],
            ["干", "乾 / 幹 / 干", "dry / do / concern"],
            ["面", "麵 / 面", "noodles / face"]
          ] },
        { t: "tip", h: "What you need",
          body: "Awareness is enough at first: many traditional forms are guessable from simplified (门/門, 马/馬, 车/車). Reading traditional takes a few weeks of exposure. Merges make automatic conversion risky: 头发 must become 頭髮, not 頭發." }
      ],
      quiz: [
        { type: "choice", q: "門 is the traditional form of…", options: ["问", "门", "们"], answer: 1,
          explain: "门 is a cursive-based simplification of 門." },
        { type: "choice", q: "Which region uses traditional characters?", options: ["Mainland China", "Singapore", "Taiwan"], answer: 2,
          explain: "Taiwan, Hong Kong and Macau use traditional." },
        { type: "choice", q: "发 merged 發 and 髮. Which one is in 头发?", options: ["髮 (hair)", "發 (send)"], answer: 0,
          explain: "头发 = hair → 頭髮." },
        { type: "choice", q: "When was the main simplification carried out?", options: ["1910s", "1950s–60s", "1990s"], answer: 1,
          explain: "Scheme 1956, general list 1964." }
      ]
    },

    {
      id: "hz-skills",
      title: "Reading vs writing vs typing",
      kind: "chars",
      summary: "Prioritise recognition and pinyin typing; handwrite a core set.",
      vocab: [["输入法", "shūrùfǎ", "input method"], ["打字", "dǎzì", "to type"], ["手写", "shǒuxiě", "handwrite"], ["提笔忘字", "tíbǐ-wàngzì", "forget how to write characters"], "拼音"],
      slides: [
        { t: "text", h: "Three different skills",
          body: "<b>Recognising</b> a character when reading, <b>typing</b> it (pinyin + choosing from a list), and <b>handwriting</b> it from memory. Handwriting is by far the most costly, even native speakers often forget rarer characters (提笔忘字)." },
        { t: "table", h: "Cost and payoff",
          head: ["Skill", "Effort", "Everyday use"],
          rows: [
            ["recognition", "medium", "very high: signs, messages, books"],
            ["typing (pinyin IME)", "low, once you can recognise", "very high: chat, email, search"],
            ["handwriting", "high", "lower: forms, notes, some exams"]
          ] },
        { t: "text", h: "How pinyin typing works",
          body: "With a pinyin input method (输入法) you type syllables, ‘nihao’, and pick 你好 from the candidates. Type <b>whole words or phrases</b>, not single syllables: the IME guesses better and you practise words. The real skill is spotting the right candidate among homophones: 是, 事, 市, 试." },
        { t: "tip", h: "A sensible priority",
          body: "For most learners: prioritise reading + typing, and handwrite a core set of a few hundred common characters to fix their structure in memory. Writing does help learning, just don't let it eat all your study time." }
      ],
      quiz: [
        { type: "choice", q: "Most efficient priority for most learners?", options: ["Handwrite everything before reading", "Reading + typing, handwrite a core set", "Only listen, never read"], answer: 1,
          explain: "Recognition and typing cover most real-life needs." },
        { type: "choice", q: "提笔忘字 describes…", options: ["forgetting how to write a character you can read", "writing too fast", "a typing error"], answer: 0,
          explain: "Pick up the pen, forget the character." },
        { type: "choice", q: "Typing ‘shi’ offers 是 事 市 试. Which skill picks the right one?", options: ["handwriting", "stroke order", "recognition"], answer: 2,
          explain: "Typing depends on recognising the right character." },
        { type: "order", en: "I type using pinyin.", tokens: ["我", "用", "拼音", "打字"] }
      ]
    },

    {
      id: "hz-words",
      title: "Learn characters inside words",
      kind: "chars",
      summary: "Words, not isolated characters, and what coverage statistics really mean.",
      vocab: ["电脑", "火车", "手机", "飞机", "电影", ["火山", "huǒshān", "volcano"]],
      slides: [
        { t: "text", h: "Words are the unit of meaning",
          body: "Characters are building blocks, but <b>words</b> carry meaning: most modern words have two characters. Learn 电 through 电话, 电脑, 电影. Isolated characters are hard to remember and often ambiguous: 发 = send? emit? hair?" },
        { t: "table", h: "Character coverage of text",
          head: ["Most frequent characters", "Share of running text"],
          rows: [
            ["100", "≈ 40%"],
            ["1,000", "≈ 89%"],
            ["2,500", "≈ 98%"],
            ["3,500", "≈ 99.5%"]
          ] },
        { t: "examples", h: "Words that teach themselves",
          items: [
            ["电脑", "diànnǎo", "computer: electric + brain"],
            ["火车", "huǒchē", "train: fire + vehicle"],
            ["手机", "shǒujī", "mobile phone: hand + machine"],
            ["飞机", "fēijī", "plane: fly + machine"],
            ["电影", "diànyǐng", "film: electric + shadow"]
          ] },
        { t: "text", h: "Build character webs",
          body: "Each character reappears in many words, so every new word gets easier. Once you know 电 ‘electric’ and 脑 ‘brain’, 电脑 almost teaches itself. Grow webs: 学 → 学生, 学习, 学校, 大学, 同学." },
        { t: "tip", h: "Coverage ≠ comprehension",
          body: "2,500 characters cover ~98% of the characters in a text, but the <b>words</b> they form still need learning: 马上 means ‘immediately’, not ‘on a horse’. Track words, not just characters: that's why this app reviews vocabulary." }
      ],
      quiz: [
        { type: "choice", q: "Best way to learn 机?", options: ["As an isolated character", "By writing it 100 times", "Inside words like 飞机 and 手机"], answer: 2,
          explain: "Words give characters meaning and context." },
        { type: "choice", q: "About what share of text do the top 1,000 characters cover?", options: ["≈ 50%", "≈ 89%", "100%"], answer: 1,
          explain: "Roughly 89–90%." },
        { type: "choice", q: "You know 火 ‘fire’ and 山 ‘mountain’. 火山 probably means…", options: ["volcano", "fireplace", "fire station"], answer: 0,
          explain: "A fire mountain: volcano." },
        { type: "fill", zh: "学生、学校、___学", en: "student, school, university", options: ["小", "大", "上"], answer: 1,
          explain: "大学 = university (小学 is primary school)." }
      ]
    }

  ]
});

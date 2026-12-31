HY.stage({
  id: "s2",
  n: 2,
  title: "Foundations",
  zh: "基础",
  band: "HSK 2",
  hours: "120–180 h",
  goal: "Talk about what you've done and experienced, what's happening now, your plans and abilities, and compare things.",
  lessons: [

    {
      id: "s2-le",
      title: "了: done, or a new situation",
      kind: "grammar",
      summary: "了 marks completion or change, not past tense. Negate past actions with 没 and drop 了.",
      vocab: ["了", "买", "本", "下雨", "没", "饿"],
      slides: [
        { t: "text", h: "了 is not a past tense",
          body: "English speakers hear 'past' and reach for 了. Don't. 了 has two jobs: after a verb it marks a <b>completed</b> action; at the end of a sentence it marks a <b>new situation</b>. Past habits and past states take no 了 at all: 我以前每天喝咖啡 'I used to drink coffee every day', 昨天很冷 'It was cold yesterday'." },
        { t: "pattern", h: "Verb-了: the action got done",
          parts: [["Subject", "s"], ["Verb", "v"], ["了", "k"], ["Number + Object", "o"]],
          note: "The object usually has a number or modifier: 我买了三本书." },
        { t: "examples", h: "Completion vs. change of state",
          items: [
            ["我买了一本书。", "Wǒ mǎile yì běn shū.", "I bought a book."],
            ["他喝了两杯咖啡。", "Tā hēle liǎng bēi kāfēi.", "He drank two cups of coffee."],
            ["下雨了。", "Xià yǔ le.", "It's started raining."],
            ["我饿了。", "Wǒ è le.", "I'm hungry now."],
            ["他是老师了。", "Tā shì lǎoshī le.", "He's a teacher now."]
          ] },
        { t: "contrast", h: "没 already means 'didn't'",
          bad: ["我没去了。", "没 + verb is the past negative; 了 must go."],
          good: ["我没去。", "Wǒ méi qù.", "I didn't go."] },
        { t: "tip", h: "Bare 'V了 + noun' sounds unfinished",
          body: "我吃了饭 on its own sounds like the sentence should continue ('After eating, I…'). Say 我吃饭了 'I've eaten', or add a number: 我吃了一碗饭. Also: 不 + V + 了 means 'not anymore': 我不去了 'I'm not going after all'." }
      ],
      quiz: [
        { type: "choice", q: "\"I didn't buy it.\"", options: ["我没买。", "我没买了。", "我不买了。"], answer: 0,
          explain: "没 + verb, no 了. 我不买了 means 'I'm not buying it anymore'." },
        { type: "fill", zh: "下雨___！", en: "It's started raining!", options: ["了", "过", "的"], answer: 0,
          explain: "Sentence-final 了 marks a new situation." },
        { type: "choice", q: "\"When I was little I often went to the park.\"", options: ["我小时候常常去公园。", "我小时候常常去了公园。"], answer: 0,
          explain: "Habitual past actions take no 了. 了 is not a past tense." },
        { type: "order", en: "I bought three books.", tokens: ["我", "买", "了", "三", "本", "书"] }
      ]
    },

    {
      id: "s2-guo",
      title: "过: have you ever…?",
      kind: "grammar",
      summary: "Verb + 过 talks about life experience: something you've done at least once.",
      vocab: ["过", "去", "电影", "次", ["饺子", "jiǎozi", "dumpling"], ["烤鸭", "kǎoyā", "roast duck"]],
      slides: [
        { t: "pattern", h: "Experience: V + 过",
          parts: [["Subject", "s"], ["Verb", "v"], ["过", "k"], ["Object", "o"]],
          note: "过 is toneless here (guo). It means 'have ever done', not one specific event." },
        { t: "examples", h: "Talking about experience",
          items: [
            ["我去过中国。", "Wǒ qùguo Zhōngguó.", "I've been to China."],
            ["你吃过北京烤鸭吗？", "Nǐ chīguo Běijīng kǎoyā ma?", "Have you ever had Peking duck?"],
            ["我没看过这个电影。", "Wǒ méi kànguo zhège diànyǐng.", "I've never seen this movie."],
            ["他学过一年中文。", "Tā xuéguo yì nián Zhōngwén.", "He studied Chinese for a year (at some point)."],
            ["你去过几次？", "Nǐ qùguo jǐ cì?", "How many times have you been?"]
          ] },
        { t: "contrast", h: "Negate experience with 没, and keep 过",
          bad: ["我不去过中国。", "Experience is negated with 没, never 不."],
          good: ["我没去过中国。", "Wǒ méi qùguo Zhōngguó.", "I've never been to China."] },
        { t: "table", h: "了 vs 过",
          head: ["", "了", "过"],
          rows: [
            ["Means", "done / new situation", "have ever (experience)"],
            ["Negative", "没 + V (drop 了)", "没 + V + 过 (keep 过)"],
            ["Example", "我去了北京。", "我去过北京。"],
            ["Sense", "I went to Beijing (that trip).", "I've been to Beijing (before)."]
          ] },
        { t: "tip", h: "Short answers",
          body: "Answer 你去过吗？ by repeating verb + 过: 去过 'Yes, I have' or 没去过 'No, never'. Don't answer with 是 or 对." }
      ],
      quiz: [
        { type: "choice", q: "\"I've never been to Beijing.\"", options: ["我不去过北京。", "我没去过北京。", "我没去北京过。"], answer: 1,
          explain: "没 + V + 过. 过 sticks right after the verb." },
        { type: "fill", zh: "我没吃___饺子。", en: "I've never eaten dumplings.", options: ["过", "了", "在"], answer: 0,
          explain: "Life experience (never) → 没…过." },
        { type: "choice", q: "\"Have you ever been to Shanghai?\"", options: ["你去过上海吗？", "你去了上海吗？"], answer: 0,
          explain: "'Ever' = experience = 过. 你去了上海吗 asks about one specific trip." },
        { type: "order", en: "Where have you been (before)?", tokens: ["你", "去", "过", "哪儿"] }
      ]
    },

    {
      id: "s2-zai",
      title: "在 / 正在…呢: in progress",
      kind: "grammar",
      summary: "Say an action is happening right now with 在, 正在 or a final 呢.",
      vocab: ["正在", "呢", "做", "打篮球", "睡觉", "饭"],
      slides: [
        { t: "pattern", h: "Action in progress",
          parts: [["Subject", "s"], ["(正)在", "k"], ["Verb + Object", "v"], ["(呢)", "k"]],
          note: "Any one marker is enough; together they sound natural in speech." },
        { t: "examples", h: "What's going on?",
          items: [
            ["他在看书。", "Tā zài kàn shū.", "He's reading."],
            ["我正在吃饭呢。", "Wǒ zhèngzài chī fàn ne.", "I'm eating right now."],
            ["你在做什么？", "Nǐ zài zuò shénme?", "What are you doing?"],
            ["他们在打篮球呢。", "Tāmen zài dǎ lánqiú ne.", "They're playing basketball."],
            ["我没在睡觉。", "Wǒ méi zài shuìjiào.", "I wasn't sleeping."]
          ] },
        { t: "contrast", h: "English '-ing' for plans is not 在",
          bad: ["我明天在去北京。", "English uses '-ing' for future plans; Chinese doesn't."],
          good: ["我明天去北京。", "Wǒ míngtiān qù Běijīng.", "I'm going to Beijing tomorrow."] },
        { t: "tip", h: "The three faces of 在",
          body: "在家 'at home' (a place), 在看书 'reading' (in progress), 在家看书 'reading at home' (both, no need for a second 在). Verbs of state like 知道, 是, 喜欢 never take progressive 在: just 我知道 'I know'." }
      ],
      quiz: [
        { type: "choice", q: "Which is correct?", options: ["我在知道。", "我知道。"], answer: 1,
          explain: "知道 is a state, not an action in progress. No 在." },
        { type: "fill", zh: "我明天___北京。", en: "I'm going to Beijing tomorrow.", options: ["去", "在去", "去了"], answer: 0,
          explain: "Future plans use the plain verb plus a time word." },
        { type: "choice", q: "\"What are you doing (right now)?\"", options: ["你在做什么？", "你做了什么？"], answer: 0,
          explain: "在 = in progress. 做了什么 asks what you did." },
        { type: "order", en: "He is reading right now.", tokens: ["他", "正在", "看", "书", "呢"] }
      ]
    },

    {
      id: "s2-hui-neng-keyi",
      title: "会, 能, 可以: three kinds of 'can'",
      kind: "grammar",
      summary: "会 = learned skill, 能 = able / circumstances allow, 可以 = permission.",
      vocab: ["会", "能", "可以", "游泳", ["开车", "kāi chē", "to drive"], "酒"],
      slides: [
        { t: "table", h: "English 'can' splits three ways",
          head: ["Word", "Meaning", "Example"],
          rows: [
            ["会 huì", "know how (learned skill)", "我会游泳。"],
            ["能 néng", "able / circumstances allow", "我今天不能游泳。"],
            ["可以 kěyǐ", "allowed / it's OK", "这里可以游泳吗？"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["我会说中文。", "Wǒ huì shuō Zhōngwén.", "I can speak Chinese."],
            ["他喝酒了，不能开车。", "Tā hē jiǔ le, bù néng kāi chē.", "He's been drinking: he can't drive."],
            ["我可以坐这儿吗？", "Wǒ kěyǐ zuò zhèr ma?", "May I sit here?"],
            ["你明天能来吗？", "Nǐ míngtiān néng lái ma?", "Can you come tomorrow?"],
            ["明天会下雨。", "Míngtiān huì xià yǔ.", "It'll rain tomorrow."]
          ] },
        { t: "contrast", h: "Skills are 会",
          bad: ["我可以说中文。", "Sounds like 'I'm allowed to speak Chinese.'"],
          good: ["我会说中文。", "Wǒ huì shuō Zhōngwén.", "I can speak Chinese."] },
        { t: "tip", h: "Two more things",
          body: "会 also predicts: 明天会下雨 'it's going to rain tomorrow'. And 不会 means 'don't know how', so 他喝酒了，不会开车 would wrongly say he never learned to drive. To refuse permission, the most natural short answer is 不行." }
      ],
      quiz: [
        { type: "fill", zh: "你___说中文吗？", en: "Can you speak Chinese?", options: ["会", "可以", "在"], answer: 0,
          explain: "A language is a learned skill → 会." },
        { type: "choice", q: "\"May I come in?\"", options: ["我可以进来吗？", "我会进来吗？"], answer: 0,
          explain: "Asking permission → 可以." },
        { type: "fill", zh: "我喝酒了，不___开车。", en: "I've been drinking, so I can't drive.", options: ["能", "会", "过"], answer: 0,
          explain: "You know how, but circumstances prevent it → 不能. 不会 = don't know how." },
        { type: "order", en: "May I come in?", tokens: ["我", "可以", "进来", "吗"] }
      ]
    },

    {
      id: "s2-xiang-yao",
      title: "想, 要, 应该: want and should",
      kind: "grammar",
      summary: "想 = would like, 要 = want / going to, 应该 = should. Watch the negatives.",
      vocab: ["想", "要", "应该", "休息", "茶", "杯"],
      slides: [
        { t: "examples", h: "Wishes, plans, advice",
          items: [
            ["我想喝茶。", "Wǒ xiǎng hē chá.", "I'd like some tea."],
            ["我要一杯咖啡。", "Wǒ yào yì bēi kāfēi.", "I want a cup of coffee."],
            ["明天我要去上海。", "Míngtiān wǒ yào qù Shànghǎi.", "I'm going to Shanghai tomorrow."],
            ["你应该多休息。", "Nǐ yīnggāi duō xiūxi.", "You should rest more."],
            ["我想妈妈。", "Wǒ xiǎng māma.", "I miss my mom."]
          ] },
        { t: "text", h: "How strong is it?",
          body: "想 is soft: 'feel like, would like, be thinking of'. 要 is firm: 'want, will, need to'. In a shop or restaurant, 我要这个 is normal and not rude. 想 + a person means 'miss': 我想你 'I miss you'." },
        { t: "table", h: "The negatives",
          head: ["Positive", "Negative", "Note"],
          rows: [
            ["想 xiǎng", "不想", "don't feel like"],
            ["要 yào (want)", "不想", "the usual 'don't want to'"],
            ["要 yào (command)", "不要", "'Don't!': 不要说话"],
            ["应该 yīnggāi", "不应该", "shouldn't"]
          ] },
        { t: "tip", h: "不要 is an order",
          body: "Said to someone, 不要 + verb means 'Don't!': 不要走 'Don't go'. To say you don't want to do something, use 不想: 我不想去 'I don't want to go'." }
      ],
      quiz: [
        { type: "choice", q: "\"I don't want to go.\"", options: ["我不想去。", "我想没去。"], answer: 0,
          explain: "Negate the wish: 不想 + verb." },
        { type: "fill", zh: "你感冒了，___多喝水。", en: "You've got a cold: you should drink more water.", options: ["应该", "会", "过"], answer: 0,
          explain: "Advice → 应该." },
        { type: "fill", zh: "我很___妈妈。", en: "I really miss my mom.", options: ["想", "要", "会"], answer: 0,
          explain: "想 + person = miss." },
        { type: "order", en: "You should rest more.", tokens: ["你", "应该", "多", "休息"] }
      ]
    },

    {
      id: "s2-bi",
      title: "Comparing with 比",
      kind: "grammar",
      summary: "A 比 B + adjective; never 很 after 比. Also 没有…那么 and 跟…一样.",
      vocab: ["比", "高", "一样", "没有", "那么", "一点儿", "贵"],
      slides: [
        { t: "pattern", h: "A is more … than B",
          parts: [["A", "s"], ["比", "k"], ["B", "o"], ["Adjective", "v"], ["(一点儿 / 多了)", "m"]],
          note: "一点儿 = a bit more; 多了 = much more. They go AFTER the adjective." },
        { t: "examples", h: "比 in action",
          items: [
            ["他比我高。", "Tā bǐ wǒ gāo.", "He's taller than me."],
            ["今天比昨天冷一点儿。", "Jīntiān bǐ zuótiān lěng yìdiǎnr.", "Today is a bit colder than yesterday."],
            ["这个比那个贵多了。", "Zhège bǐ nàge guì duō le.", "This one is much more expensive than that one."],
            ["哥哥比我大三岁。", "Gēge bǐ wǒ dà sān suì.", "My brother is three years older than me."]
          ] },
        { t: "contrast", h: "No 很 after 比",
          bad: ["他比我很高。", "比 already sets the degree. No 很, 非常 or 太."],
          good: ["他比我高多了。", "Tā bǐ wǒ gāo duō le.", "He's much taller than me."] },
        { t: "examples", h: "Not as … / the same as …",
          items: [
            ["我没有他那么高。", "Wǒ méiyǒu tā nàme gāo.", "I'm not as tall as him."],
            ["今天没有昨天热。", "Jīntiān méiyǒu zuótiān rè.", "Today isn't as hot as yesterday."],
            ["我跟你一样高。", "Wǒ gēn nǐ yíyàng gāo.", "I'm as tall as you."],
            ["这两本书一样。", "Zhè liǎng běn shū yíyàng.", "These two books are the same."]
          ] },
        { t: "tip", h: "Negating a comparison",
          body: "Use 没有 (…那么) for 'not as … as'. 不比 exists but means 'no more … than': a nuance for later. To say 'even more', put 更 or 还 before the adjective: 他比我还高 'He's even taller than me'." }
      ],
      quiz: [
        { type: "choice", q: "\"He is taller than me.\"", options: ["他比我很高。", "他比我高。", "他比我是高。"], answer: 1,
          explain: "A 比 B + bare adjective. No 很, no 是." },
        { type: "fill", zh: "今天比昨天冷___。", en: "Today is a bit colder than yesterday.", options: ["一点儿", "很", "有点儿"], answer: 0,
          explain: "一点儿 follows the adjective in comparisons. 有点儿 goes before an adjective and isn't a comparison." },
        { type: "fill", zh: "我___你一样大。", en: "I'm the same age as you.", options: ["跟", "比", "没"], answer: 0,
          explain: "A 跟 B 一样 + adjective = as … as." },
        { type: "order", en: "I'm not as tall as him.", tokens: ["我", "没有", "他", "那么", "高"] }
      ]
    },

    {
      id: "s2-haishi-huozhe",
      title: "还是 vs 或者: two kinds of 'or'",
      kind: "grammar",
      summary: "还是 asks the listener to choose; 或者 lists options in a statement.",
      vocab: ["还是", "或者", "咖啡", "周末", "电影"],
      slides: [
        { t: "text", h: "Which 'or'?",
          body: "Both mean 'or'. <b>还是</b> builds a question: 'A or B, which?'. <b>或者</b> is for statements: 'A or B, either one'. If the listener is expected to pick, use 还是." },
        { t: "examples", h: "Side by side",
          items: [
            ["你喝茶还是喝咖啡？", "Nǐ hē chá háishi hē kāfēi?", "Would you like tea or coffee?"],
            ["你是中国人还是日本人？", "Nǐ shì Zhōngguórén háishi Rìběnrén?", "Are you Chinese or Japanese?"],
            ["喝茶或者喝咖啡都可以。", "Hē chá huòzhě hē kāfēi dōu kěyǐ.", "Tea or coffee: either is fine."],
            ["我周末看书或者看电影。", "Wǒ zhōumò kàn shū huòzhě kàn diànyǐng.", "On weekends I read or watch movies."]
          ] },
        { t: "contrast", h: "还是 questions don't take 吗",
          bad: ["你喝茶还是咖啡吗？", "还是 already makes it a question."],
          good: ["你喝茶还是咖啡？", "Nǐ hē chá háishi kāfēi?", "Do you want tea or coffee?"] },
        { t: "tip", h: "Hidden questions use 还是 too",
          body: "When a choice is embedded in a statement, it's still 还是: 我不知道他今天来还是明天来 'I don't know whether he's coming today or tomorrow'." }
      ],
      quiz: [
        { type: "fill", zh: "你要茶___咖啡？", en: "Do you want tea or coffee?", options: ["还是", "或者", "和"], answer: 0,
          explain: "A choice question → 还是." },
        { type: "fill", zh: "星期六___星期天都可以。", en: "Saturday or Sunday are both fine.", options: ["或者", "还是", "跟"], answer: 0,
          explain: "A statement listing options → 或者." },
        { type: "choice", q: "\"Are you going or not?\"", options: ["你去还是不去？", "你去还是不去吗？"], answer: 0,
          explain: "No 吗 on a 还是 question." },
        { type: "order", en: "Are you a teacher or a student?", tokens: ["你", "是", "老师", "还是", "学生"] }
      ]
    },

    {
      id: "s2-yinwei-danshi",
      title: "Because, so, but",
      kind: "grammar",
      summary: "因为…所以 for cause and effect; 但是 / 可是 for 'but'. Reason usually comes first.",
      vocab: ["因为", "所以", "但是", "可是", "时间", "累"],
      slides: [
        { t: "pattern", h: "Reason → result",
          parts: [["因为", "k"], ["reason", "x"], ["所以", "k"], ["result", "x"]],
          note: "Chinese happily uses both halves: unlike English 'because … so'." },
        { t: "examples", h: "Cause and contrast",
          items: [
            ["因为下雨了，所以我没去。", "Yīnwèi xià yǔ le, suǒyǐ wǒ méi qù.", "Because it rained, I didn't go."],
            ["我很累，所以想早点儿睡觉。", "Wǒ hěn lèi, suǒyǐ xiǎng zǎo diǎnr shuìjiào.", "I'm tired, so I want to go to bed early."],
            ["这件衣服很漂亮，但是太贵了。", "Zhè jiàn yīfu hěn piàoliang, dànshì tài guì le.", "This piece of clothing is pretty, but too expensive."],
            ["我想去，可是没有时间。", "Wǒ xiǎng qù, kěshì méiyǒu shíjiān.", "I want to go, but I don't have time."]
          ] },
        { t: "contrast", h: "但是 starts its clause",
          bad: ["我想去，我但是没有时间。", "但是 / 可是 come before the subject, at the start of the clause."],
          good: ["我想去，但是我没有时间。", "Wǒ xiǎng qù, dànshì wǒ méiyǒu shíjiān.", "I want to go, but I don't have time."] },
        { t: "tip", h: "Reason first",
          body: "English often puts 'because' last: 'I didn't go because it rained'. Chinese prefers reason → result. 可是 is a bit more conversational than 但是; the meaning is the same. Answer 为什么？ with 因为…." }
      ],
      quiz: [
        { type: "fill", zh: "___今天很冷，所以我不想出去。", en: "Because it's cold today, I don't want to go out.", options: ["因为", "但是", "还是"], answer: 0,
          explain: "因为 pairs with 所以." },
        { type: "fill", zh: "这个菜很好吃，___太辣了。", en: "This dish is tasty, but too spicy.", options: ["可是", "所以", "因为"], answer: 0,
          explain: "A contrast → 可是 / 但是." },
        { type: "choice", q: "\"I want to buy it, but it's too expensive.\"", options: ["我想买，但是太贵了。", "我想买，所以太贵了。"], answer: 0,
          explain: "所以 means 'so', which makes no sense here." },
        { type: "order", en: "Because it rained, I didn't go.", tokens: ["因为", "下雨了", "所以", "我", "没去"] }
      ]
    },

    {
      id: "s2-cong-li",
      title: "从…到 and 离: from, to, distance",
      kind: "grammar",
      summary: "从 A 到 B for ranges of place or time; A 离 B 远/近 for distance.",
      vocab: ["从", "到", "离", "远", "近", "机场", "公司"],
      slides: [
        { t: "pattern", h: "From A to B",
          parts: [["从", "k"], ["A", "p"], ["到", "k"], ["B", "p"]],
          note: "Works for places and times: 从北京到上海, 从八点到十点." },
        { t: "examples", h: "Ranges",
          items: [
            ["我从九点到五点工作。", "Wǒ cóng jiǔ diǎn dào wǔ diǎn gōngzuò.", "I work from nine to five."],
            ["从这儿到机场要一个小时。", "Cóng zhèr dào jīchǎng yào yí ge xiǎoshí.", "It takes an hour from here to the airport."],
            ["他从美国来。", "Tā cóng Měiguó lái.", "He's coming from the US."]
          ] },
        { t: "pattern", h: "Distance: A 离 B",
          parts: [["A", "s"], ["离", "k"], ["B", "o"], ["(很) 远 / 近", "v"]],
          note: "离 describes how far apart two places are." },
        { t: "examples", h: "Near and far",
          items: [
            ["我家离学校很近。", "Wǒ jiā lí xuéxiào hěn jìn.", "My home is close to school."],
            ["机场离这儿远吗？", "Jīchǎng lí zhèr yuǎn ma?", "Is the airport far from here?"],
            ["医院离这儿不远。", "Yīyuàn lí zhèr bù yuǎn.", "The hospital isn't far from here."]
          ] },
        { t: "contrast", h: "Distance is 离, not 从",
          bad: ["我家从学校很近。", "English 'far from' tempts you to use 从."],
          good: ["我家离学校很近。", "Wǒ jiā lí xuéxiào hěn jìn.", "My home is close to school."] },
        { t: "tip", h: "离 works for time, too",
          body: "离 + event + 还有 + time = how long until: 离考试还有三天 'There are three days left until the exam'." }
      ],
      quiz: [
        { type: "fill", zh: "我家___公司很远。", en: "My home is far from the office.", options: ["离", "从", "到"], answer: 0,
          explain: "Distance between two places → 离." },
        { type: "fill", zh: "我们从八点___十点上课。", en: "We have class from eight to ten.", options: ["到", "离", "在"], answer: 0,
          explain: "从 A 到 B." },
        { type: "choice", q: "\"He came from Beijing.\"", options: ["他从北京来。", "他离北京来。"], answer: 0,
          explain: "Starting point of movement → 从." },
        { type: "order", en: "Is it far from here?", tokens: ["离", "这儿", "远", "吗"] }
      ]
    },

    {
      id: "s2-location",
      title: "Location words: on, in, next to",
      kind: "grammar",
      summary: "在 + thing + 上/里/旁边… turns an object into a place.",
      vocab: ["上", "里", "旁边", "对面", "桌子", "手机", "前面"],
      slides: [
        { t: "table", h: "Location words",
          head: ["Word", "Meaning", "Longer form"],
          rows: [
            ["上 shàng", "on, above", "上边 shàngbian"],
            ["下 xià", "under, below", "下边 xiàbian"],
            ["里 lǐ", "in, inside", "里边 lǐbian"],
            ["外 wài", "outside", "外边 wàibian"],
            ["前 qián", "in front", "前边 qiánbian"],
            ["后 hòu", "behind", "后边 hòubian"]
          ] },
        { t: "pattern", h: "Where something is",
          parts: [["Thing", "s"], ["在", "k"], ["Object", "p"], ["上 / 里 / 旁边…", "k"]],
          note: "After a noun, short 上 and 里 are toneless: 桌子上 zhuōzi shang." },
        { t: "contrast", h: "A table isn't a place, yet",
          bad: ["书在桌子。", "Chinese needs the location word to make 桌子 a place."],
          good: ["书在桌子上。", "Shū zài zhuōzi shang.", "The book is on the table."] },
        { t: "examples", h: "Around town",
          items: [
            ["手机在包里。", "Shǒujī zài bāo li.", "The phone is in the bag."],
            ["猫在椅子下边。", "Māo zài yǐzi xiàbian.", "The cat is under the chair."],
            ["银行在超市旁边。", "Yínháng zài chāoshì pángbiān.", "The bank is next to the supermarket."],
            ["我家对面有一个公园。", "Wǒ jiā duìmiàn yǒu yí ge gōngyuán.", "There's a park across from my home."],
            ["桌子上有一本书。", "Zhuōzi shang yǒu yì běn shū.", "There's a book on the table."]
          ] },
        { t: "tip", h: "Places are already places",
          body: "Countries, cities and words like 学校 or 家 work alone: 在中国, never 在中国里. For 'there is X at Y', put the place first: 桌子上有一本书." }
      ],
      quiz: [
        { type: "choice", q: "\"The book is on the table.\"", options: ["书在桌子。", "书在桌子上。"], answer: 1,
          explain: "Add 上 to turn 桌子 into a place." },
        { type: "fill", zh: "银行在超市___。", en: "The bank is next to the supermarket.", options: ["旁边", "对面", "里边"], answer: 0,
          explain: "旁边 = next to. 对面 = opposite." },
        { type: "choice", q: "\"I live in China.\"", options: ["我住在中国里。", "我住在中国。"], answer: 1,
          explain: "A country is already a place, no 里." },
        { type: "order", en: "There is a book on the table.", tokens: ["桌子", "上", "有", "一本", "书"] }
      ]
    },

    {
      id: "s2-redup",
      title: "看看, 试一试, 一下: softening",
      kind: "grammar",
      summary: "Double a verb or add 一下 to make an action brief, casual and polite.",
      vocab: ["一下", "试", "介绍", "等", "休息"],
      slides: [
        { t: "text", h: "Doubling makes it light",
          body: "Repeating a verb turns 'look' into 'have a quick look' and 'try' into 'give it a try'. It softens requests and sounds relaxed and friendly. 一下 after a verb does the same job." },
        { t: "table", h: "The forms",
          head: ["Verb type", "Pattern", "Example"],
          rows: [
            ["One syllable", "AA / A一A", "看看 / 看一看"],
            ["Two syllables", "ABAB", "休息休息"],
            ["Any verb", "V + 一下", "等一下"],
            ["Already done", "A了A", "他看了看"]
          ] },
        { t: "examples", h: "Softened",
          items: [
            ["你看看这个。", "Nǐ kànkan zhège.", "Take a look at this."],
            ["我可以试一试吗？", "Wǒ kěyǐ shì yi shì ma?", "Can I give it a try?"],
            ["我们休息休息吧。", "Wǒmen xiūxi xiūxi ba.", "Let's take a little break."],
            ["请等一下。", "Qǐng děng yíxià.", "Please wait a moment."],
            ["我介绍一下，这是王老师。", "Wǒ jièshào yíxià, zhè shì Wáng lǎoshī.", "Let me introduce: this is Teacher Wang."]
          ] },
        { t: "contrast", h: "Two-syllable verbs repeat as a block",
          bad: ["我们休休息息吧。", "AABB is for some adjectives, not verbs."],
          good: ["我们休息休息吧。", "Wǒmen xiūxi xiūxi ba.", "Let's take a little break."] },
        { t: "tip", h: "Not for ongoing actions",
          body: "Reduplication means 'a little, briefly', so it clashes with 在: say 我在看书, not 我在看看书. The second syllable is toneless: 看看 kànkan." }
      ],
      quiz: [
        { type: "fill", zh: "请等___。", en: "Please wait a moment.", options: ["一下", "一点儿", "一次"], answer: 0,
          explain: "V + 一下 = do briefly. 一点儿 is 'a little' of a thing." },
        { type: "choice", q: "\"Let's take a little break.\"", options: ["我们休休息息吧。", "我们休息休息吧。"], answer: 1,
          explain: "Two-syllable verbs: ABAB." },
        { type: "fill", zh: "这件衣服很漂亮，我可以试___试吗？", en: "This is pretty: can I try it on?", options: ["一", "了", "过"], answer: 0,
          explain: "A一A: 试一试." },
        { type: "order", en: "Can I try it?", tokens: ["我", "可以", "试试", "吗"] }
      ]
    },

    {
      id: "s2-duration",
      title: "How long: duration after verbs",
      kind: "grammar",
      summary: "V + 了 + duration (+ object). Ask with 多长时间. A final 了 means 'and still going'.",
      vocab: ["小时", "分钟", "等", "半", ["多长时间", "duō cháng shíjiān", "how long"]],
      slides: [
        { t: "pattern", h: "Duration comes after the verb",
          parts: [["Subject", "s"], ["Verb", "v"], ["了", "k"], ["Duration", "t"], ["Object", "o"]],
          note: "Point in time goes before the verb (八点来); length of time goes after (来了两天)." },
        { t: "examples", h: "How long?",
          items: [
            ["我睡了八个小时。", "Wǒ shuìle bā ge xiǎoshí.", "I slept for eight hours."],
            ["他学了三年中文。", "Tā xuéle sān nián Zhōngwén.", "He studied Chinese for three years."],
            ["我等了你半个小时。", "Wǒ děngle nǐ bàn ge xiǎoshí.", "I waited for you for half an hour."],
            ["你学中文学了多长时间？", "Nǐ xué Zhōngwén xuéle duō cháng shíjiān?", "How long did you study Chinese?"]
          ] },
        { t: "contrast", h: "Not before the verb",
          bad: ["我两个小时学了中文。", "English 'for two hours' is free; Chinese duration follows the verb."],
          good: ["我学了两个小时中文。", "Wǒ xuéle liǎng ge xiǎoshí Zhōngwén.", "I studied Chinese for two hours."] },
        { t: "tip", h: "One 了 or two?",
          body: "我学了三年中文 = I studied for three years (finished). 我学了三年中文了 = I've been studying for three years (and still am). A pronoun object goes before the duration: 我等了你一个小时." }
      ],
      quiz: [
        { type: "choice", q: "\"I slept for eight hours.\"", options: ["我睡了八个小时。", "我八个小时睡了。"], answer: 0,
          explain: "Duration follows the verb." },
        { type: "fill", zh: "你学中文学了___？", en: "How long have you studied Chinese?", options: ["多长时间", "几点", "什么时候"], answer: 0,
          explain: "多长时间 asks for a length of time; 几点 and 什么时候 ask for a point in time." },
        { type: "choice", q: "What does 我学了三年中文了 mean?", options: ["I've been studying Chinese for three years (and still am).", "I studied Chinese three years ago."], answer: 0,
          explain: "The final 了 signals the situation continues up to now." },
        { type: "order", en: "I waited for you for half an hour.", tokens: ["我", "等", "了", "你", "半个小时"] }
      ]
    },

    {
      id: "s2-polite",
      title: "Please, sorry, you're welcome",
      kind: "culture",
      summary: "请, 麻烦你, 不好意思 and the right replies: 没关系, 不客气.",
      vocab: ["请", "不客气", "没关系", "对不起", ["不好意思", "bù hǎoyìsi", "sorry; excuse me"], ["麻烦", "máfan", "to trouble (someone)"]],
      slides: [
        { t: "table", h: "Everyday courtesy",
          head: ["Phrase", "Pinyin", "Use"],
          rows: [
            ["请", "qǐng", "please (before a verb)"],
            ["麻烦你…", "máfan nǐ", "could I trouble you to…"],
            ["不好意思", "bù hǎoyìsi", "sorry / excuse me (light)"],
            ["对不起", "duìbuqǐ", "sorry (a real apology)"],
            ["没关系", "méi guānxi", "it's OK (reply to sorry)"],
            ["不客气", "bú kèqi", "you're welcome (reply to thanks)"]
          ] },
        { t: "examples", h: "In conversation",
          items: [
            ["请坐。", "Qǐng zuò.", "Please have a seat."],
            ["麻烦你帮我拿一下。", "Máfan nǐ bāng wǒ ná yíxià.", "Could you hand that to me?"],
            ["不好意思，我来晚了。", "Bù hǎoyìsi, wǒ lái wǎn le.", "Sorry I'm late."],
            ["谢谢！— 不客气。", "Xièxie! — Bú kèqi.", "Thanks! — You're welcome."],
            ["对不起！— 没关系。", "Duìbuqǐ! — Méi guānxi.", "Sorry! — That's OK."]
          ] },
        { t: "contrast", h: "请 goes before the verb",
          bad: ["进来，请。", "English 'please' floats; 请 sits right before the verb."],
          good: ["请进。", "Qǐng jìn.", "Please come in."] },
        { t: "tip", h: "Softeners stack, and friends skip them",
          body: "Strangers: stack them, 不好意思，麻烦你等一下. Close friends and family: constant 谢谢 and 请 can sound oddly distant. 不好意思 is the all-purpose 'excuse me' for squeezing past or asking a stranger something." }
      ],
      quiz: [
        { type: "choice", q: "Someone thanks you. You reply:", options: ["不客气。", "没关系。", "对不起。"], answer: 0,
          explain: "不客气 answers thanks; 没关系 answers an apology." },
        { type: "choice", q: "Someone apologizes for bumping into you. You say:", options: ["没关系。", "不客气。"], answer: 0,
          explain: "没关系 = no problem, it's OK." },
        { type: "fill", zh: "___进！", en: "Please come in!", options: ["请", "谢谢", "麻烦"], answer: 0,
          explain: "请 + verb." },
        { type: "order", en: "Could I trouble you to wait a moment?", tokens: ["麻烦", "你", "等", "一下"] }
      ]
    }

  ]
});

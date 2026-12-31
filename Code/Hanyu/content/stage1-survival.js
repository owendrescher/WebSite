HY.stage({
  id: "s1",
  n: 1,
  title: "Survival",
  zh: "入门",
  band: "HSK 1",
  hours: "80–120 h",
  goal: "Introduce yourself, handle numbers, dates, times and prices, ask simple questions, and get through basic shopping and greetings.",
  lessons: [
    {
      id: "s1-word-order",
      title: "Word order: when, where, do",
      kind: "grammar",
      summary: "Subject–verb–object like English, but time and place come before the verb.",
      vocab: ["我", "你", "他", "她", "吃", "喝", "今天", "明天"],
      slides: [
        { t: "pattern", h: "The basic frame",
          parts: [["Subject", "s"], ["Time", "t"], ["Place", "p"], ["Verb", "v"], ["Object", "o"]],
          note: "Time may also open the sentence: 今天我… But it never trails at the end." },
        { t: "examples", h: "SVO, just like English",
          items: [
            ["我喝茶。", "Wǒ hē chá.", "I drink tea."],
            ["他吃米饭。", "Tā chī mǐfàn.", "He eats rice."],
            ["她是老师。", "Tā shì lǎoshī.", "She's a teacher."]
          ] },
        { t: "contrast", h: "Time goes first, not last",
          bad: ["我吃米饭今天。", "English order: time can't trail after the object."],
          good: ["我今天吃米饭。", "Wǒ jīntiān chī mǐfàn.", "I'm having rice today."] },
        { t: "examples", h: "Time and place before the verb",
          items: [
            ["我明天在家吃饭。", "Wǒ míngtiān zài jiā chīfàn.", "I'll eat at home tomorrow."],
            ["今天我在学校喝茶。", "Jīntiān wǒ zài xuéxiào hē chá.", "Today I'm having tea at school."],
            ["她明天去中国。", "Tā míngtiān qù Zhōngguó.", "She's going to China tomorrow."]
          ] },
        { t: "tip", h: "Where vs where to",
          body: "在 + place (where something happens) goes <b>before</b> the verb: 在家吃饭. But a destination after 去 or 来 comes <b>after</b> it: 去中国. Think 'at home → eat' versus 'go → China'." },
        { t: "tip", h: "No tense endings",
          body: "Verbs never change form: 我吃, 他吃, 我们吃. There's no -s, no -ed, no 'will'. A time word like 今天 or 明天, or plain context, tells you when. 我明天吃 = 'I'll eat tomorrow.'" }
      ],
      quiz: [
        { type: "choice", q: "Which is correct?",
          options: ["我明天去北京。", "我去北京明天。", "明天去我北京。"], answer: 0,
          explain: "Time goes before the verb; the destination follows 去." },
        { type: "order", en: "I'm drinking tea at home today.", tokens: ["我", "今天", "在家", "喝", "茶"] },
        { type: "fill", zh: "我们明天___学校看书。", en: "Tomorrow we'll read at school.",
          options: ["在", "是", "很"], answer: 0,
          explain: "在 + place before the verb says where the action happens." },
        { type: "order", en: "She's going to China tomorrow.", tokens: ["她", "明天", "去", "中国"] }
      ]
    },
    {
      id: "s1-shi-hen",
      title: "是 for nouns, 很 for adjectives",
      kind: "grammar",
      summary: "是 links two nouns. Adjectives act as verbs by themselves: use 很, not 是.",
      vocab: ["是", "很", "好", "大", "小", "老师", "学生"],
      slides: [
        { t: "pattern", h: "Noun = noun",
          parts: [["Subject", "s"], ["是", "k"], ["Noun", "o"]],
          note: "是 works like 'am / is / are', but only before nouns." },
        { t: "examples", h: "是 with nouns",
          items: [
            ["我是学生。", "Wǒ shì xuésheng.", "I'm a student."],
            ["他是中国人。", "Tā shì Zhōngguó rén.", "He's Chinese."],
            ["这是我的书。", "Zhè shì wǒ de shū.", "This is my book."]
          ] },
        { t: "contrast", h: "The #1 beginner error",
          bad: ["她是很漂亮。", "The adjective already means 'be pretty'; 是 is extra."],
          good: ["她很漂亮。", "Tā hěn piàoliang.", "She's pretty."] },
        { t: "pattern", h: "Adjective as predicate",
          parts: [["Subject", "s"], ["很", "k"], ["Adjective", "v"]],
          note: "Here 很 is mostly glue, not 'very'." },
        { t: "tip", h: "很 usually isn't 'very'",
          body: "A bare adjective sounds like a comparison: 他高 = 'He's the taller one'. A plain statement adds an unstressed 很: 他很高 = 'He's tall.' For real 'very', stress 很 or use 非常 or 太…了." },
        { t: "examples", h: "Adjective sentences",
          items: [
            ["今天很冷。", "Jīntiān hěn lěng.", "It's cold today."],
            ["我很好。", "Wǒ hěn hǎo.", "I'm fine."],
            ["他的家很大。", "Tā de jiā hěn dà.", "His home is big."]
          ] }
      ],
      quiz: [
        { type: "choice", q: "Which is correct?",
          options: ["她很高。", "她是高。", "她是很高。"], answer: 0,
          explain: "Adjectives don't take 是; a plain statement uses 很." },
        { type: "fill", zh: "我___学生。", en: "I'm a student.",
          options: ["是", "很", "有"], answer: 0,
          explain: "学生 is a noun, so link it with 是." },
        { type: "fill", zh: "今天___热。", en: "It's hot today.",
          options: ["很", "是", "的"], answer: 0,
          explain: "热 is an adjective: 很 + adjective." },
        { type: "choice", q: "What does 他很忙 usually mean?",
          options: ["He's busy.", "He's extremely busy.", "He's the busier one."], answer: 0,
          explain: "Unstressed 很 is just glue. A bare 他忙 would suggest a comparison." },
        { type: "order", en: "My mom is a teacher.", tokens: ["我", "妈妈", "是", "老师"] }
      ]
    },
    {
      id: "s1-bu",
      title: "Saying no with 不",
      kind: "grammar",
      summary: "不 goes right before the verb or adjective, drops the 很, and never negates 有.",
      vocab: ["不", "没", "对", "喜欢", "冷", "热"],
      slides: [
        { t: "pattern", h: "不 before what it negates",
          parts: [["Subject", "s"], ["不", "k"], ["Verb / Adj.", "v"], ["(Object)", "o"]],
          note: "不 = 'not / don't'. It sits directly in front of the verb or adjective." },
        { t: "examples", h: "不 in action",
          items: [
            ["我不是老师。", "Wǒ bú shì lǎoshī.", "I'm not a teacher."],
            ["他不喝咖啡。", "Tā bù hē kāfēi.", "He doesn't drink coffee."],
            ["今天不冷。", "Jīntiān bù lěng.", "It's not cold today."],
            ["我不喜欢茶。", "Wǒ bù xǐhuan chá.", "I don't like tea."]
          ] },
        { t: "tip", h: "Plain 'not' drops 很",
          body: "Positive: 我很忙. Negative: 我不忙; the 很 disappears. 不很忙 would mean 'not very busy', and the everyday way to say that is 不太忙." },
        { t: "contrast", h: "Past events take 没, not 不",
          bad: ["我昨天不去。", "不 is for habits, the present and the future, not a past event."],
          good: ["我昨天没去。", "Wǒ zuótiān méi qù.", "I didn't go yesterday."] },
        { t: "tip", h: "有 never takes 不",
          body: "'Don't have' and 'there isn't' are always 没有: 我没有钱. 不有 simply doesn't exist. Remember 不 = won't / don't / isn't, 没 = didn't / hasn't / don't have." }
      ],
      quiz: [
        { type: "choice", q: "How do you say 'I'm not busy'?",
          options: ["我不忙。", "我不是忙。", "我忙不。"], answer: 0,
          explain: "不 goes straight before the adjective, with no 很 and no 是." },
        { type: "fill", zh: "我___有钱。", en: "I don't have any money.",
          options: ["没", "不", "很"], answer: 0,
          explain: "有 is only ever negated with 没." },
        { type: "choice", q: "How is 不去 pronounced?",
          options: ["bú qù", "bù qù"], answer: 0,
          explain: "Before a 4th tone, 不 becomes bú." },
        { type: "order", en: "He doesn't drink coffee.", tokens: ["他", "不", "喝", "咖啡"] },
        { type: "fill", zh: "我昨天___去。", en: "I didn't go yesterday.",
          options: ["没", "不", "是"], answer: 0,
          explain: "A past action that didn't happen takes 没." }
      ]
    },
    {
      id: "s1-ma",
      title: "Yes/no questions with 吗",
      kind: "grammar",
      summary: "Add 吗 to a statement to ask yes or no, then answer by echoing the verb.",
      vocab: ["吗", "认识", "会", "说", "汉语", "咖啡"],
      slides: [
        { t: "pattern", h: "Statement + 吗",
          parts: [["Statement", "x"], ["吗", "k"], ["？", "x"]],
          note: "No change in word order and no 'do': just add 吗." },
        { t: "examples", h: "Asking",
          items: [
            ["你是老师吗？", "Nǐ shì lǎoshī ma?", "Are you a teacher?"],
            ["你喝咖啡吗？", "Nǐ hē kāfēi ma?", "Do you drink coffee?"],
            ["他认识你吗？", "Tā rènshi nǐ ma?", "Does he know you?"],
            ["你会说汉语吗？", "Nǐ huì shuō Hànyǔ ma?", "Can you speak Chinese?"]
          ] },
        { t: "table", h: "There's no word for 'yes'",
          head: ["Question", "Yes", "No"],
          rows: [
            ["你是学生吗？", "是。", "不是。"],
            ["你喝茶吗？", "喝。", "不喝。"],
            ["你会说汉语吗？", "会。", "不会。"],
            ["你忙吗？", "很忙。", "不忙。"]
          ] },
        { t: "tip", h: "对 and 嗯",
          body: "Answer by echoing the verb. 对 (duì, 'right') confirms a fact: 'You're American?' '对.' 嗯 is a casual 'mm-hm'. Don't use 是 as an all-purpose 'yes' to 'Do you…?' questions." },
        { t: "contrast", h: "Don't double up",
          bad: ["你是谁吗？", "A question word already makes it a question; no 吗."],
          good: ["你是谁？", "Nǐ shì shéi?", "Who are you?"] }
      ],
      quiz: [
        { type: "order", en: "Are you a student?", tokens: ["你", "是", "学生", "吗"] },
        { type: "choice", q: "A friend asks 你喝茶吗？ How do you say yes?",
          options: ["喝。", "是。", "吗。"], answer: 0,
          explain: "Echo the verb: 喝 = 'I do (drink it)'." },
        { type: "choice", q: "Which question is wrong?",
          options: ["你去哪儿吗？", "你去北京吗？", "你喜欢茶吗？"], answer: 0,
          explain: "哪儿 already asks the question, so 吗 can't be added." },
        { type: "fill", zh: "你会说汉语___？", en: "Can you speak Chinese?",
          options: ["吗", "呢", "的"], answer: 0,
          explain: "A yes/no question ends in 吗." }
      ]
    },
    {
      id: "s1-qwords",
      title: "Question words stay in place",
      kind: "grammar",
      summary: "Put 什么, 谁, 哪儿 exactly where the answer goes. Nothing moves to the front.",
      vocab: ["什么", "谁", "哪儿", "几", "多少", "怎么", "名字", "叫"],
      slides: [
        { t: "text", h: "Swap, don't move",
          body: "English moves question words to the front: 'You are who?' becomes 'Who are you?' Chinese doesn't. Say the statement, then swap the unknown part for a question word. The answer slots back into exactly the same place." },
        { t: "examples", h: "Question → answer",
          items: [
            ["你叫什么名字？", "Nǐ jiào shénme míngzi?", "What's your name?"],
            ["我叫王小明。", "Wǒ jiào Wáng Xiǎomíng.", "My name is Wang Xiaoming."],
            ["他是谁？", "Tā shì shéi?", "Who is he?"],
            ["他是我的老师。", "Tā shì wǒ de lǎoshī.", "He's my teacher."],
            ["你去哪儿？", "Nǐ qù nǎr?", "Where are you going?"]
          ] },
        { t: "table", h: "The core question words",
          head: ["Word", "Asks", "Example"],
          rows: [
            ["什么 shénme", "what", "你喝什么？"],
            ["谁 shéi", "who", "谁是老师？"],
            ["哪儿 nǎr", "where", "你在哪儿？"],
            ["几 jǐ", "how many (small)", "你有几个孩子？"],
            ["多少 duōshao", "how many / much", "这个多少钱？"],
            ["怎么 zěnme", "how", "这个字怎么读？"]
          ] },
        { t: "tip", h: "几 vs 多少",
          body: "几 expects a small number (under about 10) or a fixed slot like dates and clock time: 几点？ 几月？ 多少 is for any amount and may skip the measure word: 多少钱？ 多少人？ 几 always needs one: 几个人？" },
        { t: "contrast", h: "Keep statement order",
          bad: ["什么你喝？", "English habit: the question word was moved to the front."],
          good: ["你喝什么？", "Nǐ hē shénme?", "What are you drinking?"] }
      ],
      quiz: [
        { type: "order", en: "What's your name?", tokens: ["你", "叫", "什么", "名字"] },
        { type: "choice", q: "Which is correct?",
          options: ["你去哪儿？", "哪儿你去？", "你去哪儿吗？"], answer: 0,
          explain: "The question word sits where the place would; no 吗." },
        { type: "fill", zh: "这个___钱？", en: "How much is this?",
          options: ["多少", "几", "什么"], answer: 0,
          explain: "Prices use 多少钱, with no measure word needed." },
        { type: "fill", zh: "现在___点？", en: "What time is it now?",
          options: ["几", "多少", "怎么"], answer: 0,
          explain: "Clock time is a fixed slot: 几点." },
        { type: "choice", q: "Q: 他是谁？ Which answer follows the pattern?",
          options: ["他是我的老师。", "我的老师他是。", "是我的老师他。"], answer: 0,
          explain: "The answer replaces 谁 in the same position." }
      ]
    },
    {
      id: "s1-ne",
      title: "呢: and you?",
      kind: "grammar",
      summary: "Bounce a question back with 呢 (我很好，你呢？) and agree with 也.",
      vocab: ["呢", "也", "都", "哪", "爸爸"],
      slides: [
        { t: "pattern", h: "Topic + 呢",
          parts: [["Noun / topic", "s"], ["呢", "k"], ["？", "x"]],
          note: "'What about X?' The rest of the question is understood from context." },
        { t: "examples", h: "Bouncing it back",
          items: [
            ["我很好，你呢？", "Wǒ hěn hǎo, nǐ ne?", "I'm fine, and you?"],
            ["我是美国人。你呢？", "Wǒ shì Měiguó rén. Nǐ ne?", "I'm American. What about you?"],
            ["我喝茶，你呢？", "Wǒ hē chá, nǐ ne?", "I'll have tea. You?"],
            ["我也是。", "Wǒ yě shì.", "Me too."]
          ] },
        { t: "text", h: "X 呢？ = 'Where's X?'",
          body: "With no earlier question, X呢？ asks where something is: 我的手机呢？ 'Where's my phone?' 爸爸呢？ 'Where's Dad?' You'll hear this constantly at home." },
        { t: "tip", h: "也 for 'too'",
          body: "To say 'me too', put 也 before the verb: 我也是, 我也很好, 我也喝茶. Never at the end like English 'too': 我是学生也 is wrong. For 'both / all', use 都: 我们都是学生." }
      ],
      quiz: [
        { type: "fill", zh: "我很好，你___？", en: "I'm fine, and you?",
          options: ["呢", "吗", "的"], answer: 0,
          explain: "呢 bounces the same question back." },
        { type: "choice", q: "Out of the blue, what does 我的书呢？ mean?",
          options: ["Where's my book?", "Is this my book?", "My book is good."], answer: 0,
          explain: "Without context, X呢 asks where X is." },
        { type: "order", en: "I'm a student too.", tokens: ["我", "也", "是", "学生"] },
        { type: "choice", q: "Which means 'I'm busy too'?",
          options: ["我也很忙。", "我很忙也。", "也我很忙。"], answer: 0,
          explain: "也 goes after the subject, before the predicate." }
      ]
    },
    {
      id: "s1-numbers",
      title: "Numbers 0–99; 两 vs 二",
      kind: "grammar",
      summary: "Numbers are fully regular: 十一 is 'ten-one', 二十一 'two-ten-one'.",
      vocab: ["零", "二", "三", "十", "两", "岁"],
      slides: [
        { t: "text", h: "0 to 10",
          body: "零 líng 0 · 一 yī 1 · 二 èr 2 · 三 sān 3<br>四 sì 4 · 五 wǔ 5 · 六 liù 6 · 七 qī 7<br>八 bā 8 · 九 jiǔ 9 · 十 shí 10<br>Watch the pairs 四 sì / 十 shí and 七 qī / 一 yī: they cause real mix-ups." },
        { t: "table", h: "Building 11–99",
          head: ["Number", "Chinese", "Logic"],
          rows: [
            ["11", "十一 shíyī", "ten + one"],
            ["20", "二十 èrshí", "two tens"],
            ["25", "二十五 èrshíwǔ", "two tens + five"],
            ["99", "九十九 jiǔshíjiǔ", "nine tens + nine"],
            ["100", "一百 yìbǎi", "next stage"]
          ] },
        { t: "contrast", h: "Two of something = 两",
          bad: ["二个人", "Before a measure word, 'two' is 两."],
          good: ["两个人", "liǎng ge rén", "two people"] },
        { t: "table", h: "二 or 两?",
          head: ["Use", "Word", "Example"],
          rows: [
            ["counting, digits, maths", "二", "一、二、三"],
            ["inside bigger numbers", "二", "十二, 二十二"],
            ["two + measure word", "两", "两个, 两杯, 两本"],
            ["2 o'clock", "两", "两点"],
            ["ordinal 'second'", "二", "第二"]
          ] },
        { t: "tip", h: "One-hand signs",
          body: "Chinese uses one-hand signs for 6–10: 6 is thumb and pinkie out, 7 is fingertips pinched together, 8 is thumb and index like a gun, 9 is a hooked index finger, 10 is a fist or crossed index fingers. Handy in noisy markets." }
      ],
      quiz: [
        { type: "choice", q: "How do you say 35?",
          options: ["三十五", "五十三", "三五"], answer: 0,
          explain: "Three tens + five: 三十五." },
        { type: "fill", zh: "我有___个孩子。", en: "I have two children.",
          options: ["两", "二", "十"], answer: 0,
          explain: "Two + measure word = 两." },
        { type: "choice", q: "What number is 九十八?",
          options: ["98", "89", "9 + 18"], answer: 0,
          explain: "Nine tens + eight = 98." },
        { type: "fill", zh: "现在___点。", en: "It's two o'clock.",
          options: ["两", "二", "第二"], answer: 0,
          explain: "Clock time uses 两点, not 二点." },
        { type: "choice", q: "Why is 'second' 第二, not 第两?",
          options: ["Ordinals use 二; 两 is for counting things with a measure word", "两 is only for people", "Both are fine"], answer: 0,
          explain: "两 means 'two of something', so it needs a measure word after it." }
      ]
    },
    {
      id: "s1-measure",
      title: "Measure words",
      kind: "grammar",
      summary: "No 'three book': every number or 这/那 needs a measure word before the noun.",
      vocab: ["个", "本", "杯", "口", "这", "那", "书"],
      slides: [
        { t: "pattern", h: "Number / 这 / 那 + MW + noun",
          parts: [["Number / 这 / 那", "m"], ["Measure word", "k"], ["Noun", "o"]],
          note: "Like English 'a cup of tea' or 'a sheet of paper', but for every noun." },
        { t: "table", h: "Your first four",
          head: ["MW", "Used for", "Examples"],
          rows: [
            ["个 ge", "people, most things (default)", "一个人, 三个苹果"],
            ["本 běn", "books, bound volumes", "两本书"],
            ["杯 bēi", "cups or glasses of a drink", "一杯茶, 两杯水"],
            ["口 kǒu", "people in a household", "我家有四口人。"]
          ] },
        { t: "examples", h: "这 / 那 + MW",
          items: [
            ["这个人", "zhège rén", "this person"],
            ["那本书", "nà běn shū", "that book"],
            ["这杯茶", "zhè bēi chá", "this cup of tea"],
            ["这个多少钱？", "Zhège duōshao qián?", "How much is this one?"]
          ] },
        { t: "contrast", h: "Number + noun needs glue",
          bad: ["我有三书。", "No measure word between the number and the noun."],
          good: ["我有三本书。", "Wǒ yǒu sān běn shū.", "I have three books."] },
        { t: "tip", h: "When in doubt, 个",
          body: "个 is the all-purpose measure word, and natives use it loosely in speech; a wrong specific MW sounds odder than 个. But learn 本 and 杯 now, for every bookshop and café. 口 is only for counting family members: 你家有几口人？" }
      ],
      quiz: [
        { type: "fill", zh: "我要一___茶。", en: "I'd like a cup of tea.",
          options: ["杯", "本", "口"], answer: 0,
          explain: "Drinks by the cup or glass take 杯." },
        { type: "fill", zh: "我家有五___人。", en: "There are five people in my family.",
          options: ["口", "本", "杯"], answer: 0,
          explain: "口 counts members of a household." },
        { type: "choice", q: "Which means 'I have two books'?",
          options: ["我有两本书。", "我有两书。", "我有二本书。"], answer: 0,
          explain: "Two + MW = 两, and 本 is the MW for books." },
        { type: "order", en: "That book is mine.", tokens: ["那", "本", "书", "是", "我的"] }
      ]
    },
    {
      id: "s1-de",
      title: "Possession with 的",
      kind: "grammar",
      summary: "的 works like 's, but close relationships drop it: 我妈妈, 我家.",
      vocab: ["的", "名字", "朋友", "家", "儿子", "杯子"],
      slides: [
        { t: "pattern", h: "Owner + 的 + thing",
          parts: [["Owner", "m"], ["的", "k"], ["Thing", "o"]],
          note: "Like English 's: 老师的书 = the teacher's book." },
        { t: "examples", h: "的 in use",
          items: [
            ["我的书", "wǒ de shū", "my book"],
            ["老师的名字", "lǎoshī de míngzi", "the teacher's name"],
            ["这是谁的？", "Zhè shì shéi de?", "Whose is this?"],
            ["这是我的。", "Zhè shì wǒ de.", "It's mine."]
          ] },
        { t: "text", h: "Drop 的 for close relationships",
          body: "With family, close people and your own groups, 的 usually disappears after a pronoun: 我妈妈, 他爸爸, 我朋友, 我家, 我们学校. Keeping it (我的妈妈) isn't wrong, just heavier, a bit like stressing 'MY mom'." },
        { t: "contrast", h: "Things keep 的",
          bad: ["这是我书。", "Ordinary objects keep 的 after a pronoun."],
          good: ["这是我的书。", "Zhè shì wǒ de shū.", "This is my book."] },
        { t: "tip", h: "的 also links descriptions",
          body: "Same particle, wider job: X 的 Y = 'Y that is X'. 中国的茶 'Chinese tea', 很好的朋友 'a very good friend'. Short, common pairs fuse without it: 好朋友, 中国人." }
      ],
      quiz: [
        { type: "choice", q: "Most natural way to say 'my mom'?",
          options: ["我妈妈", "我的妈妈", "妈妈我的"], answer: 0,
          explain: "Family members usually drop 的; 我的妈妈 is possible but heavier." },
        { type: "fill", zh: "这是___书？", en: "Whose book is this?",
          options: ["谁的", "谁", "什么"], answer: 0,
          explain: "'Whose' = 谁的, in the owner's slot." },
        { type: "choice", q: "Which is correct?",
          options: ["这是我的杯子。", "这是我杯子。", "这是杯子我的。"], answer: 0,
          explain: "Objects keep 的, and the owner comes first." },
        { type: "order", en: "My friend's name is Li Ming.", tokens: ["我朋友", "的", "名字", "叫", "李明"] }
      ]
    },
    {
      id: "s1-you",
      title: "有 and 没有",
      kind: "grammar",
      summary: "有 means both 'have' and 'there is'. Its only negative is 没有.",
      vocab: ["有", "没有", "桌子", "猫", "狗", "钱"],
      slides: [
        { t: "pattern", h: "Having",
          parts: [["Person", "s"], ["有 / 没有", "k"], ["Thing", "o"]],
          note: "'I have / don't have…'" },
        { t: "examples", h: "Possession",
          items: [
            ["我有一个哥哥。", "Wǒ yǒu yí ge gēge.", "I have an older brother."],
            ["他没有钱。", "Tā méiyǒu qián.", "He has no money."],
            ["你有猫吗？", "Nǐ yǒu māo ma?", "Do you have a cat?"]
          ] },
        { t: "pattern", h: "There is / there are",
          parts: [["Place", "p"], ["有", "k"], ["Thing", "o"]],
          note: "The place comes first, with no 'there' and no 在." },
        { t: "examples", h: "Existence",
          items: [
            ["桌子上有一本书。", "Zhuōzi shang yǒu yì běn shū.", "There's a book on the table."],
            ["家里没有人。", "Jiā li méiyǒu rén.", "There's nobody home."],
            ["这儿有咖啡吗？", "Zhèr yǒu kāfēi ma?", "Is there coffee here?"]
          ] },
        { t: "contrast", h: "没有, never 不有",
          bad: ["我不有时间。", "有 is only negated with 没."],
          good: ["我没有时间。", "Wǒ méiyǒu shíjiān.", "I don't have time."] },
        { t: "tip", h: "Answering",
          body: "Yes: 有. No: 没有. In speech 有 often drops after 没: 我没钱 'I'm broke.' To ask, use 有…吗？ or the very common 有没有…？: 你有没有微信？ 'Are you on WeChat?'" }
      ],
      quiz: [
        { type: "fill", zh: "我___有哥哥。", en: "I don't have an older brother.",
          options: ["没", "不", "是"], answer: 0,
          explain: "有 takes 没, never 不." },
        { type: "order", en: "There's a book on the table.", tokens: ["桌子上", "有", "一", "本", "书"] },
        { type: "choice", q: "Which is correct?",
          options: ["桌子上有一杯茶。", "一杯茶有桌子上。", "桌子上一杯茶有。"], answer: 0,
          explain: "Place + 有 + thing." },
        { type: "choice", q: "How do you answer 'no' to 你有钱吗？",
          options: ["没有。", "不有。", "不是。"], answer: 0,
          explain: "The negative of 有 is 没有." }
      ]
    },
    {
      id: "s1-time",
      title: "Dates and clock time",
      kind: "grammar",
      summary: "Big to small: year, month, day, weekday, then hour and minute.",
      vocab: ["年", "月", "日", "号", "星期", "点", "分", "现在"],
      slides: [
        { t: "text", h: "Big to small",
          body: "Chinese orders time from the biggest unit down, the reverse of 'Tuesday, March 5th, 2024'. Year → month → day → weekday → part of day → hour → minute. Addresses work the same way: country, city, street, number." },
        { t: "table", h: "Dates",
          head: ["Unit", "Pattern", "Example"],
          rows: [
            ["year", "digits + 年", "2024年 èr líng èr sì nián"],
            ["month", "1–12 + 月", "三月 sānyuè (March)"],
            ["day", "号 (speech) / 日 (writing)", "五号 wǔ hào (the 5th)"],
            ["weekday", "星期 + 1–6, 星期天", "星期二 xīngqī'èr (Tue)"]
          ] },
        { t: "examples", h: "Putting it together",
          items: [
            ["今天三月五号，星期二。", "Jīntiān sānyuè wǔ hào, xīngqī'èr.", "Today is Tuesday, March 5th."],
            ["2024年3月5日", "èr líng èr sì nián sānyuè wǔ rì", "March 5, 2024 (written)"],
            ["你的生日是几月几号？", "Nǐ de shēngrì shì jǐ yuè jǐ hào?", "When's your birthday?"]
          ] },
        { t: "table", h: "Clock time",
          head: ["Chinese", "Pinyin", "Time"],
          rows: [
            ["八点", "bā diǎn", "8:00"],
            ["两点十分", "liǎng diǎn shí fēn", "2:10"],
            ["三点半", "sān diǎn bàn", "3:30"],
            ["差五分九点", "chà wǔ fēn jiǔ diǎn", "8:55"],
            ["上午十点", "shàngwǔ shí diǎn", "10 a.m."],
            ["晚上七点", "wǎnshang qī diǎn", "7 p.m."]
          ] },
        { t: "contrast", h: "Time before the verb",
          bad: ["我吃饭七点。", "Clock time can't trail after the verb."],
          good: ["我七点吃饭。", "Wǒ qī diǎn chīfàn.", "I eat at seven."] },
        { t: "tip", h: "Usually no 是",
          body: "Dates, ages and times normally drop 是: 今天星期五. 现在三点. 我二十岁. But the negative needs it: 今天不是星期五." }
      ],
      quiz: [
        { type: "order", en: "I go to school at eight.", tokens: ["我", "八点", "去", "学校"] },
        { type: "choice", q: "How do you say 'Wednesday'?",
          options: ["星期三", "星期四", "三星期"], answer: 0,
          explain: "Monday is 星期一, so Wednesday is 星期三." },
        { type: "fill", zh: "现在三点___。", en: "It's 3:30 now.",
          options: ["半", "分", "号"], answer: 0,
          explain: "半 = half past." },
        { type: "choice", q: "Which is the right order for 'Monday, May 1st, 2025'?",
          options: ["2025年5月1号星期一", "星期一5月1号2025年", "1号5月2025年星期一"], answer: 0,
          explain: "Year → month → day → weekday." },
        { type: "fill", zh: "今天几月几___？", en: "What's the date today?",
          options: ["号", "点", "年"], answer: 0,
          explain: "Day of the month in speech = 号." }
      ]
    },
    {
      id: "s1-zai-xiang",
      title: "在 for place; 想 and 要",
      kind: "grammar",
      summary: "在 + place says where; 想 is 'would like', 要 is a direct 'want'.",
      vocab: ["在", "想", "要", "家", "学校", "医院", "工作"],
      slides: [
        { t: "pattern", h: "Being somewhere",
          parts: [["Subject", "s"], ["在", "k"], ["Place", "p"]],
          note: "'To be at / in.' Location never uses 是." },
        { t: "examples", h: "在 + place",
          items: [
            ["我在家。", "Wǒ zài jiā.", "I'm at home."],
            ["老师在学校。", "Lǎoshī zài xuéxiào.", "The teacher is at school."],
            ["你在哪儿？", "Nǐ zài nǎr?", "Where are you?"],
            ["他在医院工作。", "Tā zài yīyuàn gōngzuò.", "He works at a hospital."]
          ] },
        { t: "contrast", h: "Not 是 for location",
          bad: ["我是在中国。", "English 'am' tempts you; location uses 在 alone."],
          good: ["我在中国。", "Wǒ zài Zhōngguó.", "I'm in China."] },
        { t: "pattern", h: "Wanting to do something",
          parts: [["Subject", "s"], ["想 / 要", "k"], ["Verb", "v"], ["Object", "o"]],
          note: "Both can also take a noun directly: 我要咖啡." },
        { t: "table", h: "想 vs 要",
          head: ["", "想 xiǎng", "要 yào"],
          rows: [
            ["Feel", "'would like', soft", "'want', direct; also 'will'"],
            ["Ordering", "我想喝茶。", "我要一杯茶。"],
            ["Negative", "不想 = don't feel like", "不要 = Don't!"],
            ["Other uses", "to think; to miss (想你)", "to need; going to"]
          ] },
        { t: "tip", h: "不要 sounds like a command",
          body: "不要 often means 'Don't!': 不要说！ 'Don't say it!' To decline politely, say 不用了，谢谢 or 我不想… On the other hand, ordering with 我要… is completely normal at a counter, not rude." }
      ],
      quiz: [
        { type: "fill", zh: "我妈妈___医院。", en: "My mom is at the hospital.",
          options: ["在", "是", "有"], answer: 0,
          explain: "Location = 在 + place." },
        { type: "order", en: "I'd like to drink tea.", tokens: ["我", "想", "喝", "茶"] },
        { type: "choice", q: "Which means 'He works at a school'?",
          options: ["他在学校工作。", "他工作在学校。", "他是学校工作。"], answer: 0,
          explain: "在 + place goes before the verb." },
        { type: "choice", q: "A waiter offers more tea. Decline politely:",
          options: ["不用了，谢谢。", "不要！", "没有。"], answer: 0,
          explain: "不要！ sounds abrupt; 不用了 means 'no need'." },
        { type: "fill", zh: "你___哪儿？", en: "Where are you?",
          options: ["在", "是", "有"], answer: 0,
          explain: "Asking for location: 在哪儿." }
      ]
    },
    {
      id: "s1-names",
      title: "Names and real greetings",
      kind: "culture",
      summary: "Family name first, how to address people, and the greetings people really use.",
      vocab: ["你好", "您", "先生", "小姐", "叫", "姓"],
      slides: [
        { t: "text", h: "Family name first",
          body: "王小明 = family name 王 + given name 小明. Most surnames are one syllable; given names are one or two. Ask politely with 您贵姓？ ('your honourable surname?') and answer 我姓王，叫王小明. Never say 我贵姓: 贵 is only for the other person." },
        { t: "table", h: "Addressing people",
          head: ["Form", "Use", "Note"],
          rows: [
            ["王老师", "teachers, and many educated adults", "safe and respectful"],
            ["王先生", "Mr Wang", "formal or business"],
            ["李女士", "Ms Li", "safe formal choice"],
            ["小姐", "Miss", "careful: can hint at hostess work on the mainland"],
            ["服务员", "calling a waiter", "or simply 你好！"],
            ["叔叔 / 阿姨", "older strangers", "'uncle' / 'auntie': warm"]
          ] },
        { t: "text", h: "你好 isn't 'hi'",
          body: "你好 is a little formal: for strangers, the phone, or service counters. Friends rarely say it; they use your name, 嗨, or just start talking. 您好, with polite 'you', is for elders, customers and bosses." },
        { t: "examples", h: "What people actually say",
          items: [
            ["吃了吗？", "Chī le ma?", "Have you eaten? (= Hi)"],
            ["去哪儿啊？", "Qù nǎr a?", "Where are you off to? (= Hi)"],
            ["上班啊？", "Shàngbān a?", "Off to work? (= Hi)"],
            ["你来了！", "Nǐ lái le!", "You're here! (welcoming)"]
          ] },
        { t: "tip", h: "They're not really asking",
          body: "吃了吗 and 去哪儿 are greetings, like English 'How are you?'. Answer vaguely: 吃了，你呢？ or 出去一下. Don't describe your lunch, and don't feel they're being nosy. These are most common among older people and neighbours." }
      ],
      quiz: [
        { type: "choice", q: "Someone asks 您贵姓？ What do you say?",
          options: ["我姓王。", "我贵姓王。", "我叫贵王。"], answer: 0,
          explain: "贵 is an honorific for the other person only." },
        { type: "choice", q: "A neighbour greets you with 吃了吗？ Best response?",
          options: ["吃了，你呢？", "A full account of your breakfast", "不要。"], answer: 0,
          explain: "It's a greeting: answer briefly and bounce it back." },
        { type: "choice", q: "Safest way to address your teacher, Ms Li?",
          options: ["李老师", "李小姐", "老师李"], answer: 0,
          explain: "Surname + 老师 is respectful; 小姐 can be risky." },
        { type: "order", en: "What's your name? (polite)", tokens: ["您", "叫", "什么", "名字"] }
      ]
    }
  ]
});

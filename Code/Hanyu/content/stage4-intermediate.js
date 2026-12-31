HY.stage({
  id: "s4",
  n: 4,
  title: "Intermediate",
  zh: "中级",
  band: "HSK 4",
  hours: "250–350 h",
  goal: "Discuss opinions, follow everyday conversations and read simple articles.",
  lessons: [

    {
      id: "s4-lian-dou",
      title: "连…都/也: even",
      kind: "grammar",
      summary: "Mark the most extreme or least expected case with 连 X 都/也.",
      vocab: ["连", ["小孩", "xiǎohái", "child, kid"], "认识", "名字"],
      slides: [
        { t: "text", h: "Even X…",
          body: "连 + X + 都/也 + verb marks X as the <b>extreme case</b>: ‘even X’. The surprise comes from X being the least likely (or most likely) item. 都 and 也 are interchangeable here; 也 is especially common with negatives." },
        { t: "pattern", h: "The frame",
          parts: [["Subject", "s"], ["连", "k"], ["X", "o"], ["都/也", "k"], ["Verb phrase", "v"]],
          note: "X can be the subject, a fronted object, or even a repeated verb (连看都没看)." },
        { t: "examples", h: "In use",
          items: [
            ["连小孩都知道。", "Lián xiǎohái dōu zhīdào.", "Even kids know that."],
            ["他连一口水也没喝。", "Tā lián yì kǒu shuǐ yě méi hē.", "He didn't drink even a sip of water."],
            ["我忙得连饭都没吃。", "Wǒ máng de lián fàn dōu méi chī.", "I was so busy I didn't even eat."],
            ["她连看都没看就走了。", "Tā lián kàn dōu méi kàn jiù zǒu le.", "She left without even looking."],
            ["这个字连老师都不认识。", "Zhège zì lián lǎoshī dōu bú rènshi.", "Even the teacher doesn't know this character."]
          ] },
        { t: "contrast", h: "Word order trap",
          bad: ["他都连一句话没说。", "连 goes before X; 都/也 goes after X, right before the verb."],
          good: ["他连一句话都没说。", "Tā lián yí jù huà dōu méi shuō.", "He didn't say a single word."] },
        { t: "tip", h: "Objects move forward",
          body: "With 连 the object jumps <b>in front of</b> the verb: 连饭都没吃, never 都没吃连饭. A handy chunk: 连 + 一 + measure word + noun + 都/也 + 没/不 = ‘not even one’." }
      ],
      quiz: [
        { type: "fill", zh: "他连自己的名字___不会写。", en: "He can't even write his own name.", options: ["就", "都", "才"], answer: 1,
          explain: "连 X 都/也: the second half needs 都 or 也." },
        { type: "choice", q: "Which is correct?", options: ["我连早饭没吃都。", "我都连早饭没吃。", "我连早饭都没吃。"], answer: 2,
          explain: "连 + X + 都 + verb." },
        { type: "choice", q: "What does 连 X 都 emphasise?", options: ["X happened before something else", "X is the most extreme / least expected case", "X is the cause"], answer: 1,
          explain: "连…都 picks out X as the extreme case: ‘even X’." },
        { type: "order", en: "Even the teacher doesn't know.", tokens: ["连", "老师", "都", "不", "知道"] }
      ]
    },

    {
      id: "s4-buguan",
      title: "不管/无论…都: no matter",
      kind: "grammar",
      summary: "Say the result stays the same whatever the condition.",
      vocab: ["不管", "无论", "锻炼", "排队", "进行"],
      slides: [
        { t: "text", h: "No matter…",
          body: "不管 (spoken) and 无论 (more formal) mean ‘no matter…’. The first clause must contain an <b>open choice</b>: a question word (谁, 什么, 怎么, 多…), an A-not-A form, or A 还是 B. The second clause uses 都 or 也: the result doesn't change." },
        { t: "pattern", h: "The frame",
          parts: [["不管/无论", "k"], ["question word / A不A / A还是B", "x"], ["Subject", "s"], ["都/也", "k"], ["Result", "v"]] },
        { t: "examples", h: "In use",
          items: [
            ["不管多忙，他每天都锻炼。", "Bùguǎn duō máng, tā měi tiān dōu duànliàn.", "No matter how busy he is, he works out every day."],
            ["无论你去不去，我都去。", "Wúlùn nǐ qù bu qù, wǒ dōu qù.", "Whether or not you go, I'm going."],
            ["不管谁来，都要排队。", "Bùguǎn shéi lái, dōu yào páiduì.", "Whoever comes has to queue."],
            ["无论刮风还是下雨，比赛都会进行。", "Wúlùn guā fēng háishi xià yǔ, bǐsài dōu huì jìnxíng.", "Wind or rain, the match will go ahead."]
          ] },
        { t: "contrast", h: "Needs an open choice",
          bad: ["不管天气很冷，我都去。", "很冷 is a fixed fact, not an open choice. For a fact, use 虽然."],
          good: ["不管天气多冷，我都去。", "Bùguǎn tiānqì duō lěng, wǒ dōu qù.", "No matter how cold it is, I'm going."] },
        { t: "tip", h: "还是, not 或者",
          body: "Inside 不管 the choice is question-like, so use <b>还是</b>: 不管坐飞机还是坐火车. Also keep 都 after the subject of the second clause: 我都去, not 都我去." }
      ],
      quiz: [
        { type: "fill", zh: "不管你说什么，我___不信。", en: "No matter what you say, I won't believe it.", options: ["都", "就", "才"], answer: 0,
          explain: "不管…都: the result holds in every case." },
        { type: "choice", q: "Which is correct?", options: ["不管很难，我都要学。", "不管多难，我都要学。"], answer: 1,
          explain: "不管 needs an open choice like 多难 ‘however hard’." },
        { type: "fill", zh: "不管坐飞机___坐火车，都要三个小时。", en: "Whether by plane or by train, it takes three hours.", options: ["或者", "和", "还是"], answer: 2,
          explain: "The choice inside 不管 is a question-type alternative: 还是." },
        { type: "order", en: "No matter who comes, I'm not opening the door.", tokens: ["不管", "谁", "来", "我", "都", "不", "开门"] }
      ]
    },

    {
      id: "s4-jishi",
      title: "即使/哪怕…也 vs 虽然",
      kind: "grammar",
      summary: "‘Even if’ (a hypothesis) versus ‘although’ (a fact).",
      vocab: ["即使", ["哪怕", "nǎpà", "even if"], "虽然", "出发", ["就算", "jiùsuàn", "even if (spoken)"]],
      slides: [
        { t: "text", h: "Fact or hypothesis?",
          body: "虽然…但是 concedes a <b>fact</b>: ‘although X (is true)’. 即使…也 and 哪怕…也 concede a <b>hypothesis</b>: ‘even if X’. 哪怕 is more colloquial and emotional; 即使 is neutral to formal. The second clause takes 也, not 但是." },
        { t: "table", h: "Four concessive patterns",
          head: ["Pattern", "Concedes", "Example"],
          rows: [
            ["虽然…但是", "a fact", "虽然下雨，但是他来了。"],
            ["即使…也", "a hypothesis", "即使下雨，他也会来。"],
            ["哪怕…也", "a hypothesis (strong)", "哪怕只有一分钟，我也要去。"],
            ["就算…也", "a hypothesis (very spoken)", "就算你不说，我也知道。"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["即使明天下雨，我们也要出发。", "Jíshǐ míngtiān xià yǔ, wǒmen yě yào chūfā.", "Even if it rains tomorrow, we're setting off."],
            ["哪怕只有一个人听，我也要讲完。", "Nǎpà zhǐ yǒu yí ge rén tīng, wǒ yě yào jiǎngwán.", "Even if only one person is listening, I'll finish my talk."],
            ["虽然很累，但是很开心。", "Suīrán hěn lèi, dànshì hěn kāixīn.", "Although (I'm) tired, (I'm) very happy."],
            ["即使你是对的，也应该客气一点。", "Jíshǐ nǐ shì duì de, yě yīnggāi kèqi yìdiǎn.", "Even if you're right, you should be a bit more polite."]
          ] },
        { t: "contrast", h: "Don't mix the pairs",
          bad: ["即使他是我哥哥，但是我不喜欢他。", "It's a fact, so use 虽然; and 即使 pairs with 也, not 但是."],
          good: ["虽然他是我哥哥，但是我不喜欢他。", "Suīrán tā shì wǒ gēge, dànshì wǒ bù xǐhuan tā.", "Although he's my brother, I don't like him."] },
        { t: "tip", h: "Quick test",
          body: "Can you say ‘even if’ in English? → 即使/哪怕. Only ‘although’ works? → 虽然. And 也 is an adverb: it goes <b>after</b> the subject: 我也去, never 也我去." }
      ],
      quiz: [
        { type: "choice", q: "‘Even if you don't come, I'll wait for you.’", options: ["虽然你不来，但是我等你。", "即使你不来，我也等你。"], answer: 1,
          explain: "A hypothesis (‘even if’) takes 即使…也." },
        { type: "fill", zh: "哪怕再贵，我___要买。", en: "Even if it's more expensive, I'll buy it.", options: ["但是", "就", "也"], answer: 2,
          explain: "哪怕…也." },
        { type: "fill", zh: "___他已经六十岁了，但是身体很好。", en: "Although he's already sixty, he's very healthy.", options: ["虽然", "即使", "哪怕"], answer: 0,
          explain: "Being sixty is a fact, and the pair is 虽然…但是." },
        { type: "order", en: "Even if it rains, I'll go.", tokens: ["即使", "下雨", "我", "也", "去"] }
      ]
    },

    {
      id: "s4-jiran",
      title: "既然…就: since (we know)",
      kind: "grammar",
      summary: "Build a conclusion or suggestion on a fact both sides already accept.",
      vocab: ["既然", "决定", "同意", "舒服"],
      slides: [
        { t: "text", h: "Since, given that…",
          body: "既然 X，(subject) 就 Y: ‘since X, Y follows’. X is <b>already known or agreed</b> — often something the other person just said. That's the difference from 因为, which gives a cause as new information. 既然 usually leads to a suggestion or conclusion." },
        { t: "pattern", h: "The frame",
          parts: [["既然", "k"], ["Known fact", "x"], ["Subject", "s"], ["就", "k"], ["Conclusion / suggestion", "v"]] },
        { t: "examples", h: "In use",
          items: [
            ["既然你不舒服，就早点回家吧。", "Jìrán nǐ bù shūfu, jiù zǎo diǎn huí jiā ba.", "Since you're not feeling well, go home early."],
            ["既然来了，就多住几天。", "Jìrán lái le, jiù duō zhù jǐ tiān.", "Since you're here, stay a few more days."],
            ["既然你已经决定了，我就不说什么了。", "Jìrán nǐ yǐjīng juédìng le, wǒ jiù bù shuō shénme le.", "Since you've decided, I won't say anything more."],
            ["既然大家都同意，那就这么办。", "Jìrán dàjiā dōu tóngyì, nà jiù zhème bàn.", "Since everyone agrees, let's do it this way."]
          ] },
        { t: "contrast", h: "Not a neutral ‘because’",
          bad: ["既然我今天生病了，所以没去上课。", "Reporting a cause is 因为…所以; 既然 doesn't pair with 所以."],
          good: ["因为我今天生病了，所以没去上课。", "Yīnwèi wǒ jīntiān shēngbìng le, suǒyǐ méi qù shàngkè.", "Because I was sick today, I didn't go to class."] },
        { t: "tip", h: "The nudge",
          body: "既然…就…吧 is a classic way to nudge someone. In speech the second clause often starts with 那: 既然这样，那就算了 ‘In that case, forget it.’" }
      ],
      quiz: [
        { type: "fill", zh: "既然你喜欢，___买吧。", en: "Since you like it, buy it.", options: ["才", "就", "都"], answer: 1,
          explain: "既然…就." },
        { type: "choice", q: "A: 我不想去了。 B: ___", options: ["因为你不想去，所以别去了。", "既然你不想去，那就别去了。"], answer: 1,
          explain: "B builds on what A just said, a fact both now accept: 既然." },
        { type: "choice", q: "既然 introduces…", options: ["a hypothetical condition", "a surprising result", "a fact both speakers already accept"], answer: 2,
          explain: "既然 = ‘given that (as we know)’." },
        { type: "order", en: "Since you've come, eat before you go.", tokens: ["既然", "来了", "就", "吃了饭", "再走吧"] }
      ]
    },

    {
      id: "s4-chule",
      title: "除了…以外: except / besides",
      kind: "grammar",
      summary: "One frame, two opposite meanings: 都 excludes, 还/也 includes.",
      vocab: ["除了", "以外", "还", "日语"],
      slides: [
        { t: "text", h: "Exclusion or inclusion?",
          body: "除了 X (以外) has two opposite meanings, and the <b>second clause decides</b>. With 都 → exclusion: ‘except X’. With 还 or 也 → inclusion: ‘besides X, also…’. 以外 (or 之外) is optional." },
        { t: "table", h: "Read the second clause",
          head: ["Second clause", "Meaning", "Example"],
          rows: [
            ["…都…", "except X (X left out)", "除了他以外，我们都去了。"],
            ["…还…", "besides X (X included)", "除了英语，她还会说法语。"],
            ["…也…", "besides X, Y too", "除了他以外，小王也去了。"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["除了星期天，我每天都上班。", "Chúle xīngqītiān, wǒ měi tiān dōu shàngbān.", "I work every day except Sunday."],
            ["除了中文以外，他还学日语。", "Chúle Zhōngwén yǐwài, tā hái xué Rìyǔ.", "Besides Chinese, he also studies Japanese."],
            ["除了咖啡，我什么都不喝。", "Chúle kāfēi, wǒ shénme dōu bù hē.", "I don't drink anything except coffee."],
            ["除了我以外，大家都知道了。", "Chúle wǒ yǐwài, dàjiā dōu zhīdào le.", "Everyone knew except me."]
          ] },
        { t: "tip", h: "Placement and a check",
          body: "还 and 也 go <b>after</b> the subject: 她还会说法语, not 还她会说. Quick check: if the English needs ‘all / everyone / nothing’, it's the 都 meaning." }
      ],
      quiz: [
        { type: "choice", q: "除了小李，我们都喝酒。", options: ["Xiao Li drinks, and so do we.", "Xiao Li doesn't drink; the rest of us do."], answer: 1,
          explain: "With 都, X is excluded." },
        { type: "choice", q: "除了小李，我们也喝酒。", options: ["Xiao Li drinks, and so do we.", "Xiao Li doesn't drink; the rest of us do."], answer: 0,
          explain: "With 也, X is included." },
        { type: "fill", zh: "除了游泳，他___喜欢打篮球。", en: "Besides swimming, he also likes basketball.", options: ["就", "都", "还"], answer: 2,
          explain: "Inclusion: 还." },
        { type: "order", en: "Everyone came except him.", tokens: ["除了", "他", "以外", "大家", "都", "来了"] }
      ]
    },

    {
      id: "s4-fanwen",
      title: "Rhetorical questions",
      kind: "grammar",
      summary: "难道…吗, 不是…吗, 何必: questions that are really strong statements.",
      vocab: ["难道", ["何必", "hébì", "why bother; no need to"], "生气", "忘"],
      slides: [
        { t: "text", h: "Question form, statement meaning",
          body: "A rhetorical question (反问句) doesn't want an answer: it makes a strong point, often with surprise or mild reproach. The meaning has the <b>opposite polarity</b> to the form: 难道你不知道吗？ = ‘Surely you know!’" },
        { t: "table", h: "Common patterns",
          head: ["Pattern", "Real meaning", "Example"],
          rows: [
            ["难道…吗？", "Don't tell me… / surely not", "难道你忘了吗？"],
            ["不是…吗？", "Isn't it…? (= it is!)", "你不是说要来吗？"],
            ["何必…呢？", "Why bother? (no need)", "何必这么客气呢？"],
            ["哪儿…啊？", "Not at all", "我哪儿有钱啊？"],
            ["谁…？", "Nobody", "谁知道呢？"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["难道你不认识我了吗？", "Nándào nǐ bú rènshi wǒ le ma?", "Don't tell me you don't recognise me!"],
            ["你不是去过上海吗？", "Nǐ bú shì qùguo Shànghǎi ma?", "Haven't you been to Shanghai? (I thought you had.)"],
            ["何必为这点小事生气呢？", "Hébì wèi zhè diǎn xiǎo shì shēngqì ne?", "Why get angry over such a small thing?"],
            ["我怎么会知道？", "Wǒ zěnme huì zhīdào?", "How would I know? (I don't.)"]
          ] },
        { t: "tip", h: "Watch the tone",
          body: "Rhetorical questions can sound sharp. 你不是说过吗？ to your boss may feel like an accusation. 何必 is softer and is often used to calm someone down: 何必呢？ ‘What's the point?’" }
      ],
      quiz: [
        { type: "choice", q: "难道你不饿吗？ really means…", options: ["You're definitely not hungry.", "Surely you're hungry!", "Are you not hungry? (neutral)"], answer: 1,
          explain: "难道 + negative = a strong positive: surely you are." },
        { type: "choice", q: "你不是喜欢吃辣的吗？ The speaker believes…", options: ["you like spicy food", "you don't like spicy food"], answer: 0,
          explain: "不是…吗 expresses ‘I thought you did!’" },
        { type: "fill", zh: "___这么着急呢？时间还早。", en: "Why rush? It's still early.", options: ["难道", "何必", "不是"], answer: 1,
          explain: "何必…呢 = there's no need to." },
        { type: "order", en: "Don't tell me you forgot!", tokens: ["难道", "你", "忘了", "吗"] }
      ]
    },

    {
      id: "s4-attitude",
      title: "Attitude adverbs",
      kind: "grammar",
      summary: "竟然, 居然, 果然, 终于, 到底, 偏偏 add the speaker's feelings.",
      vocab: ["竟然", "居然", "果然", "终于", "到底", ["偏偏", "piānpiān", "contrary to wishes; just had to"]],
      slides: [
        { t: "text", h: "Feelings, not facts",
          body: "These adverbs show how the <b>speaker</b> feels about an event: surprised, vindicated, relieved, impatient, annoyed. Like other adverbs they sit after the subject, before the verb. 居然 is slightly more colloquial than 竟然; otherwise they're near-synonyms." },
        { t: "table", h: "Six attitudes",
          head: ["Adverb", "Attitude", "Example"],
          rows: [
            ["竟然 / 居然", "surprise: unexpected", "他竟然没来。"],
            ["果然", "as expected", "他果然迟到了。"],
            ["终于", "finally, after waiting", "我终于找到工作了。"],
            ["到底", "what on earth / in the end", "你到底去不去？"],
            ["偏偏", "against my wishes", "我没带伞，偏偏下雨了。"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["他居然一个人做完了。", "Tā jūrán yí ge rén zuòwán le.", "He actually finished it all by himself!"],
            ["我就知道他会迟到，他果然迟到了。", "Wǒ jiù zhīdào tā huì chídào, tā guǒrán chídào le.", "I knew he'd be late, and sure enough he was."],
            ["等了三年，他们终于见面了。", "Děngle sān nián, tāmen zhōngyú jiànmiàn le.", "After three years of waiting, they finally met."],
            ["这到底是怎么回事？", "Zhè dàodǐ shì zěnme huí shì?", "What on earth is going on?"],
            ["我想安静一下，他偏偏要说话。", "Wǒ xiǎng ānjìng yíxià, tā piānpiān yào shuōhuà.", "I wanted some quiet, and he just had to talk."]
          ] },
        { t: "contrast", h: "竟然 vs 果然",
          bad: ["我早就知道他会赢，他竟然赢了。", "竟然 means unexpected, but you predicted it."],
          good: ["我早就知道他会赢，他果然赢了。", "Wǒ zǎo jiù zhīdào tā huì yíng, tā guǒrán yíng le.", "I knew he'd win, and sure enough he did."] },
        { t: "tip", h: "到底 and 终于",
          body: "到底 in questions means ‘on earth / exactly’ and doesn't take 吗: 你到底去不去？ not 你到底去吗？ 终于 needs a wait or effort behind it; don't use it for a simple ‘lastly’, that's 最后." }
      ],
      quiz: [
        { type: "fill", zh: "这么简单的题，他___做错了！", en: "Such an easy question, and he actually got it wrong!", options: ["果然", "竟然", "终于"], answer: 1,
          explain: "Unexpected → 竟然." },
        { type: "fill", zh: "等了一个小时，公共汽车___来了。", en: "After an hour's wait, the bus finally came.", options: ["偏偏", "到底", "终于"], answer: 2,
          explain: "After waiting → 终于." },
        { type: "choice", q: "Which is correct?", options: ["你到底喜欢吗？", "你到底喜欢不喜欢？"], answer: 1,
          explain: "到底 combines with A-not-A or question words, not 吗." },
        { type: "fill", zh: "我今天要早点走，老板___让我加班。", en: "I need to leave early today, and the boss just had to make me work late.", options: ["偏偏", "果然", "终于"], answer: 0,
          explain: "Against the speaker's wishes → 偏偏." }
      ]
    },

    {
      id: "s4-duiyu",
      title: "对…来说, 对于, 关于",
      kind: "grammar",
      summary: "Perspective, target, or topic: three ‘for / about’ words.",
      vocab: ["对于", "关于", "意见", "认真", "节目"],
      slides: [
        { t: "text", h: "Three different jobs",
          body: "<b>对…来说</b> = ‘for X, from X's point of view’. <b>对于</b> (or just 对) = ‘toward / regarding’: the thing an attitude or action is aimed at. <b>关于</b> = ‘about, on the topic of’: the subject matter." },
        { t: "table", h: "Side by side",
          head: ["Word", "Meaning", "Example"],
          rows: [
            ["对…来说", "for X (perspective)", "对我来说，这很难。"],
            ["对于 / 对", "regarding; toward", "对于这个问题，大家意见不同。"],
            ["关于", "about (topic)", "这是一本关于熊猫的书。"]
          ] },
        { t: "examples", h: "In use",
          items: [
            ["对外国人来说，声调很难。", "Duì wàiguórén lái shuō, shēngdiào hěn nán.", "For foreigners, tones are hard."],
            ["他对工作很认真。", "Tā duì gōngzuò hěn rènzhēn.", "He's very conscientious about his work."],
            ["对于这件事，我没有意见。", "Duìyú zhè jiàn shì, wǒ méiyǒu yìjiàn.", "I have no objection regarding this matter."],
            ["我看了一个关于中国历史的节目。", "Wǒ kànle yí ge guānyú Zhōngguó lìshǐ de jiémù.", "I watched a programme about Chinese history."]
          ] },
        { t: "contrast", h: "关于 never takes 来说",
          bad: ["关于我来说，这个不重要。", "Perspective is 对…来说; 关于 only marks a topic."],
          good: ["对我来说，这个不重要。", "Duì wǒ lái shuō, zhège bú zhòngyào.", "To me, this isn't important."] },
        { t: "tip", h: "Position",
          body: "对于 phrases can go before or after the subject (对于这个问题，我… / 我对这个问题…). 关于 phrases usually go before the subject, before a noun with 的 (关于…的书), or stand alone as titles: 关于环保." }
      ],
      quiz: [
        { type: "fill", zh: "___我来说，周末最重要。", en: "For me, the weekend matters most.", options: ["关于", "对", "在"], answer: 1,
          explain: "Perspective: 对…来说." },
        { type: "fill", zh: "这是一部___长城的电影。", en: "This is a film about the Great Wall.", options: ["来说", "对", "关于"], answer: 2,
          explain: "Topic of the film → 关于…的." },
        { type: "choice", q: "‘He's very kind to children.’", options: ["他对孩子很好。", "他关于孩子很好。"], answer: 0,
          explain: "An attitude aimed at someone → 对." },
        { type: "order", en: "For me, Chinese isn't hard.", tokens: ["对", "我", "来说", "中文", "不难"] }
      ]
    },

    {
      id: "s4-budan",
      title: "不但…而且 / 不仅…还 / 甚至",
      kind: "grammar",
      summary: "Not only A but also B, and 甚至 to go one step further.",
      vocab: ["不但", "而且", "不仅", "甚至", "干净"],
      slides: [
        { t: "text", h: "Not only… but also",
          body: "不但 A，而且 B = ‘not only A, but also B’; B should be equal or stronger. 不仅 is a slightly more formal synonym of 不但. The second clause can use 而且, 还 or 也. <b>甚至</b> pushes it further: ‘even’." },
        { t: "pattern", h: "The frame",
          parts: [["Subject", "s"], ["不但/不仅", "k"], ["A", "v"], ["而且/还/也", "k"], ["B (stronger)", "v"]] },
        { t: "examples", h: "In use",
          items: [
            ["她不但会唱歌，而且唱得很好。", "Tā búdàn huì chàng gē, érqiě chàng de hěn hǎo.", "Not only can she sing, she sings well."],
            ["这家饭馆不仅便宜，还很干净。", "Zhè jiā fànguǎn bùjǐn piányi, hái hěn gānjìng.", "This restaurant is not only cheap but also clean."],
            ["不但学生喜欢他，老师也喜欢他。", "Búdàn xuésheng xǐhuan tā, lǎoshī yě xǐhuan tā.", "Not only students but teachers like him too."],
            ["他太忙了，有时候甚至忘了吃饭。", "Tā tài máng le, yǒu shíhou shènzhì wàngle chī fàn.", "He's so busy he sometimes even forgets to eat."]
          ] },
        { t: "contrast", h: "Where does the subject go?",
          bad: ["不但他会说中文，而且会说日语。", "Same subject in both clauses → put it before 不但."],
          good: ["他不但会说中文，而且会说日语。", "Tā búdàn huì shuō Zhōngwén, érqiě huì shuō Rìyǔ.", "He speaks not only Chinese but also Japanese."] },
        { t: "tip", h: "Two upgrades",
          body: "甚至 combines well with 连…都: 他甚至连饭都忘了吃. And the negative version 不但不…反而… means ‘not only not… but on the contrary’: 他不但不帮忙，反而添乱 ‘Far from helping, he made a mess.’" }
      ],
      quiz: [
        { type: "fill", zh: "他不但聪明，___很努力。", en: "He's not only clever but also hard-working.", options: ["但是", "而且", "所以"], answer: 1,
          explain: "不但…而且." },
        { type: "choice", q: "Which is correct?", options: ["不但他会做饭，而且做得很好吃。", "他不但会做饭，而且做得很好吃。"], answer: 1,
          explain: "Same subject → subject before 不但." },
        { type: "fill", zh: "这个问题很难，___老师也不会。", en: "This question is hard; even the teacher can't do it.", options: ["不但", "而且", "甚至"], answer: 2,
          explain: "Going one step further: 甚至 ‘even’." },
        { type: "order", en: "This piece of clothing is not only cheap but also good-looking.", tokens: ["这件衣服", "不但", "便宜", "而且", "好看"] }
      ]
    },

    {
      id: "s4-topic",
      title: "Topic-comment & dropped subjects",
      kind: "grammar",
      summary: "Start with what you're talking about, then drop what's obvious.",
      vocab: [["话题", "huàtí", "topic"], "鼻子", "管", ["大象", "dàxiàng", "elephant"]],
      slides: [
        { t: "text", h: "Topic first",
          body: "Chinese is <b>topic-prominent</b>. A sentence often starts with what you're talking about (the topic), then says something about it (the comment), even when the topic isn't the grammatical subject. 这本书我看过 = ‘This book, I've read (it).’" },
        { t: "pattern", h: "Topic + comment",
          parts: [["这本书", "x"], ["我", "s"], ["看过", "v"]],
          note: "The topic is known, definite information; the comment carries the new part." },
        { t: "examples", h: "In use",
          items: [
            ["这个菜我不吃。", "Zhège cài wǒ bù chī.", "This dish, I don't eat."],
            ["北京我去过两次。", "Běijīng wǒ qùguo liǎng cì.", "I've been to Beijing twice."],
            ["大象鼻子长。", "Dàxiàng bízi cháng.", "Elephants have long trunks."],
            ["这件事你别管了。", "Zhè jiàn shì nǐ bié guǎn le.", "Stay out of this matter."]
          ] },
        { t: "text", h: "Dropping the obvious",
          body: "Once a topic is established, Chinese <b>drops</b> it rather than repeating pronouns. A: 你吃饭了吗？ B: 吃了。 (no 我, no 饭). In a story one subject can carry several clauses: 他回到家，洗了个澡，就睡了。" },
        { t: "tip", h: "Too many pronouns",
          body: "English speakers repeat 我 and 它 too much. 我买了一本书，它很有意思 → 我买了一本书，很有意思. 它 for things is used far less than ‘it’. But keep the subject when dropping it would be ambiguous." }
      ],
      quiz: [
        { type: "choice", q: "Most natural answer to 你看过这部电影吗？", options: ["我看过它。", "是，我看过这部电影。", "看过。"], answer: 2,
          explain: "The topic is clear, so subject and object are dropped." },
        { type: "choice", q: "In 这本书我看过, what is 这本书?", options: ["A time phrase", "The topic (and logical object)", "The subject"], answer: 1,
          explain: "It's the fronted topic; 我 is the subject." },
        { type: "choice", q: "Which sounds more natural?", options: ["我买了一件衣服，很便宜。", "我买了一件衣服，它很便宜。"], answer: 0,
          explain: "Chinese drops 它 when the referent is obvious." },
        { type: "order", en: "I've been to Shanghai three times.", tokens: ["上海", "我", "去过", "三次"] }
      ]
    }

  ]
});

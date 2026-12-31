HY.stage({
  id: "s3",
  n: 3,
  title: "Building",
  zh: "进阶",
  band: "HSK 3",
  hours: "180–250 h",
  goal: "Narrate events and describe how actions turn out: how well, with what result, in which direction, and whether they can happen.",
  lessons: [

    {
      id: "s3-de-degree",
      title: "得: how well it's done",
      kind: "grammar",
      summary: "Verb + 得 + comment. With an object, repeat the verb: 他说中文说得很好.",
      vocab: ["得", "跑", "快", "唱歌", "写", "怎么样"],
      slides: [
        { t: "pattern", h: "Comment on an action",
          parts: [["Subject", "s"], ["Verb", "v"], ["得", "k"], ["(很) Adjective", "m"]],
          note: "The adjective usually takes 很 or another adverb, as everywhere." },
        { t: "examples", h: "How did it go?",
          items: [
            ["他跑得很快。", "Tā pǎo de hěn kuài.", "He runs fast."],
            ["你说得很好！", "Nǐ shuō de hěn hǎo!", "You speak really well!"],
            ["她唱得不好。", "Tā chàng de bù hǎo.", "She doesn't sing well."],
            ["你今天起得很早。", "Nǐ jīntiān qǐ de hěn zǎo.", "You got up early today."],
            ["他汉字写得怎么样？", "Tā Hànzì xiě de zěnmeyàng?", "How well does he write characters?"]
          ] },
        { t: "pattern", h: "With an object: copy the verb",
          parts: [["Subject", "s"], ["Verb + Object", "o"], ["Verb again", "v"], ["得", "k"], ["Adjective", "m"]],
          note: "Or drop the first verb and front the object: 他中文说得很好." },
        { t: "contrast", h: "得 must touch a verb",
          bad: ["他说中文得很好。", "得 attaches to a verb, not to the object."],
          good: ["他说中文说得很好。", "Tā shuō Zhōngwén shuō de hěn hǎo.", "He speaks Chinese very well."] },
        { t: "tip", h: "Negate the comment, not the verb",
          body: "说得不好 'doesn't speak well', never 不说得好. Ask with 说得好不好？ or 说得怎么样？ The three 'de' (的, 得, 地) sound the same; 得 is the one right after a verb." }
      ],
      quiz: [
        { type: "choice", q: "\"He speaks Chinese very well.\"", options: ["他说中文得很好。", "他说中文说得很好。"], answer: 1,
          explain: "With an object, repeat the verb before 得." },
        { type: "fill", zh: "她跑___很快。", en: "She runs fast.", options: ["得", "的", "了"], answer: 0,
          explain: "Verb + 得 + comment." },
        { type: "choice", q: "\"She doesn't sing well.\"", options: ["她唱得不好。", "她不唱得好。"], answer: 0,
          explain: "Negate the comment after 得." },
        { type: "order", en: "He runs very fast.", tokens: ["他", "跑", "得", "很", "快"] }
      ]
    },

    {
      id: "s3-result",
      title: "Result complements: 看完, 找到",
      kind: "grammar",
      summary: "Verb + result shows how an action ended. Negate with 没 and drop 了.",
      vocab: ["完", "懂", "错", "干净", "看见", "找"],
      slides: [
        { t: "text", h: "Looking vs. finding",
          body: "English often hides the result inside the verb: 'look for' vs. 'find'. Chinese spells it out: 找 = look for, 找到 = look for + succeed. The second part tells you how the action turned out." },
        { t: "table", h: "Common results",
          head: ["Verb + result", "Pinyin", "Meaning"],
          rows: [
            ["看完", "kànwán", "finish reading / watching"],
            ["听懂", "tīngdǒng", "understand (by listening)"],
            ["找到", "zhǎodào", "find"],
            ["写错", "xiěcuò", "write wrongly"],
            ["洗干净", "xǐ gānjìng", "wash clean"],
            ["看见", "kànjiàn", "see"]
          ] },
        { t: "examples", h: "How it turned out",
          items: [
            ["我看完这本书了。", "Wǒ kànwán zhè běn shū le.", "I've finished this book."],
            ["你听懂了吗？", "Nǐ tīngdǒng le ma?", "Did you understand?"],
            ["我找到我的手机了。", "Wǒ zhǎodào wǒ de shǒujī le.", "I found my phone."],
            ["这个字你写错了。", "Zhège zì nǐ xiěcuò le.", "You wrote this character wrong."],
            ["衣服洗干净了。", "Yīfu xǐ gānjìng le.", "The clothes are washed clean."]
          ] },
        { t: "contrast", h: "Negative: 没, no 了",
          bad: ["我没找到了。", "没 already says it didn't happen. Drop 了."],
          good: ["我没找到。", "Wǒ méi zhǎodào.", "I didn't find it."] },
        { t: "tip", h: "Effort without success",
          body: "Because the result is separate, Chinese can say 我找了，可是没找到 'I looked, but didn't find it': perfectly logical. Likewise 看 ≠ see and 听 ≠ hear: 我听了，可是没听懂." }
      ],
      quiz: [
        { type: "fill", zh: "我找了半天，可是没找___。", en: "I looked for ages but didn't find it.", options: ["到", "完", "懂"], answer: 0,
          explain: "找到 = find." },
        { type: "choice", q: "\"I didn't understand.\"", options: ["我没听懂。", "我没听懂了。", "我不听懂。"], answer: 0,
          explain: "Negate a result with 没, and drop 了." },
        { type: "fill", zh: "这本书我看___了。", en: "I've finished this book.", options: ["完", "见", "错"], answer: 0,
          explain: "完 = finished." },
        { type: "order", en: "Did you understand?", tokens: ["你", "听懂", "了", "吗"] }
      ]
    },

    {
      id: "s3-direction",
      title: "Directional complements: 进来, 拿出去",
      kind: "grammar",
      summary: "来 = toward the speaker, 去 = away. Place objects go before 来/去.",
      vocab: ["进", "出", "回", "拿", "教室", "楼"],
      slides: [
        { t: "text", h: "Toward me or away?",
          body: "Add 来 (toward the speaker) or 去 (away from the speaker) after a motion verb. Combine with 上 下 进 出 回 过 for compound directions, then put a verb in front: 走进来 'walk in (toward me)', 拿出去 'take out (away)'. In these, 来/去 are usually toneless." },
        { t: "table", h: "Compound directions",
          head: ["", "+ 来 (toward me)", "+ 去 (away)"],
          rows: [
            ["上 up", "上来", "上去"],
            ["下 down", "下来", "下去"],
            ["进 in", "进来", "进去"],
            ["出 out", "出来", "出去"],
            ["回 back", "回来", "回去"],
            ["过 over", "过来", "过去"]
          ] },
        { t: "examples", h: "On the move",
          items: [
            ["快进来！", "Kuài jìnlai!", "Come on in!"],
            ["他走出去了。", "Tā zǒu chūqu le.", "He walked out."],
            ["他拿出来一本书。", "Tā ná chūlai yì běn shū.", "He took out a book."],
            ["她买回来很多水果。", "Tā mǎi huílai hěn duō shuǐguǒ.", "She bought lots of fruit and brought it back."],
            ["他走进教室去了。", "Tā zǒu jìn jiàoshì qu le.", "He walked into the classroom."]
          ] },
        { t: "contrast", h: "Places go before 来/去",
          bad: ["他回去家了。", "A place can't follow 来/去."],
          good: ["他回家去了。", "Tā huí jiā qu le.", "He went back home."] },
        { t: "tip", h: "Where does the object go?",
          body: "<b>Places</b> always sit before 来/去: 走进教室去, 回家来. <b>Ordinary objects</b> can go either before or after: 拿出一本书来 or 拿出来一本书. Pick 来 or 去 by where the speaker is." }
      ],
      quiz: [
        { type: "fill", zh: "外边很冷，快进___吧！", en: "(You're indoors.) It's cold out there: come on in!", options: ["来", "去"], answer: 0,
          explain: "Movement toward the speaker → 来." },
        { type: "choice", q: "\"He went back home.\"", options: ["他回去家了。", "他回家去了。"], answer: 1,
          explain: "The place 家 goes before 去." },
        { type: "fill", zh: "他从楼上走___来了。", en: "He came down from upstairs.", options: ["下", "上", "进"], answer: 0,
          explain: "From upstairs toward the speaker → 下来." },
        { type: "order", en: "He walked into the classroom.", tokens: ["他", "走进", "教室", "去", "了"] }
      ]
    },

    {
      id: "s3-potential",
      title: "Can / can't: 听得懂, 买不到",
      kind: "grammar",
      summary: "Put 得 / 不 between verb and result to say whether the outcome is possible.",
      vocab: ["懂", "完", "看见", "买", ["来得及", "láidejí", "there's still time"], ["来不及", "láibují", "too late; not enough time"]],
      slides: [
        { t: "pattern", h: "Can it turn out?",
          parts: [["Verb", "v"], ["得 / 不", "k"], ["Result or direction", "m"]],
          note: "得 = can; 不 = can't. Both are toneless here." },
        { t: "table", h: "From result to potential",
          head: ["Result", "Can", "Can't"],
          rows: [
            ["看见", "看得见", "看不见"],
            ["听懂", "听得懂", "听不懂"],
            ["吃完", "吃得完", "吃不完"],
            ["买到", "买得到", "买不到"],
            ["回来", "回得来", "回不来"]
          ] },
        { t: "examples", h: "Possible or not",
          items: [
            ["我听不懂。", "Wǒ tīng bu dǒng.", "I can't understand (what I'm hearing)."],
            ["你看得见吗？", "Nǐ kàn de jiàn ma?", "Can you see it?"],
            ["这么多菜，我吃不完。", "Zhème duō cài, wǒ chī bu wán.", "So much food: I can't finish it."],
            ["那本书买不到了。", "Nà běn shū mǎi bu dào le.", "That book can't be bought anymore."],
            ["现在走还来得及。", "Xiànzài zǒu hái láidejí.", "If we leave now, there's still time."]
          ] },
        { t: "contrast", h: "Can't manage it? Not 不能",
          bad: ["我不能听懂。", "When the outcome can't happen, use the potential form."],
          good: ["我听不懂。", "Wǒ tīng bu dǒng.", "I can't understand."] },
        { t: "tip", h: "Answer in kind",
          body: "Echo the form: 你听得懂吗？— 听得懂 / 听不懂. And learn 来不及 as a chunk: 快走吧，要来不及了！ 'Hurry, we're going to be late!'" }
      ],
      quiz: [
        { type: "choice", q: "\"I can't understand (what you're saying).\"", options: ["我听不懂。", "我不听懂。", "我没听得懂。"], answer: 0,
          explain: "Verb + 不 + result = can't manage it." },
        { type: "fill", zh: "菜太多了，我吃不___。", en: "There's too much food: I can't finish it.", options: ["完", "懂", "见"], answer: 0,
          explain: "吃不完 = can't finish eating." },
        { type: "fill", zh: "快点儿，要来不___了！", en: "Hurry up, we're going to be late!", options: ["及", "到", "完"], answer: 0,
          explain: "来不及 = not enough time." },
        { type: "order", en: "Can you see it?", tokens: ["你", "看", "得", "见", "吗"] }
      ]
    },

    {
      id: "s3-ba",
      title: "把: doing something to it",
      kind: "grammar",
      summary: "Subject 把 object + verb + something extra. Required for 'put X on Y'.",
      vocab: ["把", "放", "门", "作业", "关", "告诉"],
      slides: [
        { t: "text", h: "What did you do to it?",
          body: "把 pulls a specific object in front of the verb to show what happens to it: moved, changed, finished, given away. 我把书放在桌子上 'I put the book on the table'. The object is something definite: 'the book', not 'a book'." },
        { t: "pattern", h: "The 把 frame",
          parts: [["Subject", "s"], ["把", "k"], ["Object", "o"], ["Verb", "v"], ["Something extra", "m"]],
          note: "The verb can't stand alone: add a result, direction, place, 了, etc." },
        { t: "examples", h: "Handling things",
          items: [
            ["我把作业写完了。", "Wǒ bǎ zuòyè xiěwán le.", "I finished my homework."],
            ["请把门关上。", "Qǐng bǎ mén guānshang.", "Please close the door."],
            ["他把钱包丢了。", "Tā bǎ qiánbāo diū le.", "He lost his wallet."],
            ["把书放在桌子上。", "Bǎ shū fàng zài zhuōzi shang.", "Put the book on the table."],
            ["你把这件事告诉他吧。", "Nǐ bǎ zhè jiàn shì gàosu tā ba.", "Go ahead and tell him about this."]
          ] },
        { t: "contrast", h: "No bare verb after 把",
          bad: ["我把书看。", "Nothing after the verb: what happened to the book?"],
          good: ["我把书看完了。", "Wǒ bǎ shū kànwán le.", "I finished reading the book."] },
        { t: "tip", h: "When 把 is a must",
          body: "If the verb is followed by 在 / 到 / 给 + destination, you need 把: 我把书放在桌子上, not 我放书在桌子上. Negatives and 'want to' go before 把: 我没把书放在那儿, 我想把房间打扫干净." }
      ],
      quiz: [
        { type: "choice", q: "\"I put the book on the table.\"", options: ["我放书在桌子上。", "我把书放在桌子上。"], answer: 1,
          explain: "Verb + 在 + place requires 把." },
        { type: "choice", q: "Which is correct?", options: ["我把饭吃。", "我把饭吃完了。"], answer: 1,
          explain: "A 把 verb needs something after it: here the result 完 and 了." },
        { type: "fill", zh: "请___门关上。", en: "Please close the door.", options: ["把", "被", "给"], answer: 0,
          explain: "Doing something to the door → 把." },
        { type: "order", en: "I didn't put the book there.", tokens: ["我", "没", "把", "书", "放在", "那儿"] }
      ]
    },

    {
      id: "s3-bei",
      title: "被: things that happened to you",
      kind: "grammar",
      summary: "Receiver 被 (doer) + verb + result. Often unpleasant; 让 / 叫 in casual speech.",
      vocab: ["被", "自行车", "蛋糕", "让", "叫", ["偷", "tōu", "to steal"]],
      slides: [
        { t: "pattern", h: "The passive frame",
          parts: [["Receiver", "s"], ["被 (+ doer)", "k"], ["Verb", "v"], ["Result / 了", "m"]],
          note: "Like 把, the verb needs something after it." },
        { t: "examples", h: "Bad luck stories",
          items: [
            ["我的自行车被偷了。", "Wǒ de zìxíngchē bèi tōu le.", "My bike was stolen."],
            ["蛋糕被弟弟吃完了。", "Dàngāo bèi dìdi chīwán le.", "The cake got eaten up by my little brother."],
            ["我的钱包让小偷偷走了。", "Wǒ de qiánbāo ràng xiǎotōu tōuzǒu le.", "My wallet was taken by a thief."],
            ["杯子叫他打破了。", "Bēizi jiào tā dǎpò le.", "The glass got broken by him."]
          ] },
        { t: "contrast", h: "Don't stop at the verb",
          bad: ["我的手机被偷。", "被 sentences need a result or 了 after the verb."],
          good: ["我的手机被偷了。", "Wǒ de shǒujī bèi tōu le.", "My phone was stolen."] },
        { t: "tip", h: "Most English passives aren't 被",
          body: "被 traditionally signals something unwelcome. Neutral passives are just topic + verb: 饭做好了 'Dinner's ready', 作业写完了 'The homework is done'. 让 / 叫 must name the doer; 被 can drop it: 被偷了." }
      ],
      quiz: [
        { type: "fill", zh: "我的自行车___偷了。", en: "My bike was stolen.", options: ["被", "把", "给"], answer: 0,
          explain: "Something done to the subject → 被." },
        { type: "choice", q: "\"My phone was stolen.\"", options: ["我的手机被偷。", "我的手机被偷了。"], answer: 1,
          explain: "The verb after 被 needs 了 or a result." },
        { type: "choice", q: "\"Dinner is ready.\"", options: ["饭做好了。", "饭被做好了。"], answer: 0,
          explain: "Neutral 'is done' needs no 被, just topic + verb + result." },
        { type: "order", en: "The cake was eaten up by my little brother.", tokens: ["蛋糕", "被", "弟弟", "吃完", "了"] }
      ]
    },

    {
      id: "s3-shi-de",
      title: "是…的: when, where, how",
      kind: "grammar",
      summary: "For a known past event, 是…的 spotlights the time, place, manner or person.",
      vocab: ["是", "的", "去年", "飞机", "一起", ["出生", "chūshēng", "to be born"]],
      slides: [
        { t: "text", h: "The event is known; the detail is news",
          body: "Once everyone knows something happened, 是…的 asks or tells the detail: <b>when</b>, <b>where</b>, <b>how</b>, <b>with whom</b>. 你是什么时候来的？ assumes you came: it only asks when." },
        { t: "pattern", h: "Spotlight the detail",
          parts: [["Subject", "s"], ["是", "k"], ["time / place / manner", "x"], ["Verb", "v"], ["的", "k"]],
          note: "是 often drops in speech; 的 stays." },
        { t: "examples", h: "Telling the details",
          items: [
            ["我是去年来的。", "Wǒ shì qùnián lái de.", "I came last year."],
            ["你是怎么来的？— 坐飞机来的。", "Nǐ shì zěnme lái de? — Zuò fēijī lái de.", "How did you get here? — By plane."],
            ["他是在北京出生的。", "Tā shì zài Běijīng chūshēng de.", "He was born in Beijing."],
            ["我是跟朋友一起去的。", "Wǒ shì gēn péngyou yìqǐ qù de.", "I went with a friend."],
            ["这是谁做的？", "Zhè shì shéi zuò de?", "Who made this?"]
          ] },
        { t: "contrast", h: "Don't mix it with 了",
          bad: ["我是昨天来了。", "了 reports the event; 是…的 focuses on the detail."],
          good: ["我是昨天来的。", "Wǒ shì zuótiān lái de.", "I came yesterday."] },
        { t: "tip", h: "How a conversation flows",
          body: "First mention uses 了 or 过: 我去过上海。 Follow-up questions switch to 是…的: 你是什么时候去的？ 跟谁去的？ The negative is 不是…的: 我不是坐飞机来的 'I didn't come by plane'." }
      ],
      quiz: [
        { type: "choice", q: "\"When did you arrive?\" (You know they're here.)", options: ["你是什么时候来的？", "你什么时候来了？"], answer: 0,
          explain: "Asking about a detail of a known past event → 是…的." },
        { type: "fill", zh: "我是坐火车来___。", en: "I came by train.", options: ["的", "了", "过"], answer: 0,
          explain: "是…的 frame." },
        { type: "choice", q: "\"I didn't come by plane.\"", options: ["我不是坐飞机来的。", "我没是坐飞机来的。"], answer: 0,
          explain: "The negative is 不是…的; 是 is never negated with 没." },
        { type: "order", en: "How did you get here?", tokens: ["你", "是", "怎么", "来", "的"] }
      ]
    },

    {
      id: "s3-yue",
      title: "越来越 and 越…越",
      kind: "grammar",
      summary: "越来越 = more and more; 越 A 越 B = the more A, the more B. No 很.",
      vocab: ["越", "天气", "生气", "明白", "城市"],
      slides: [
        { t: "pattern", h: "More and more",
          parts: [["Subject", "s"], ["越来越", "k"], ["Adjective / feeling verb", "v"], ["(了)", "x"]],
          note: "Often ends with 了, since it describes a change." },
        { t: "examples", h: "Changing over time",
          items: [
            ["天气越来越冷了。", "Tiānqì yuè lái yuè lěng le.", "It's getting colder and colder."],
            ["他的中文越来越好。", "Tā de Zhōngwén yuè lái yuè hǎo.", "His Chinese keeps getting better."],
            ["我越来越喜欢北京了。", "Wǒ yuè lái yuè xǐhuan Běijīng le.", "I like Beijing more and more."]
          ] },
        { t: "contrast", h: "No 很 after 越来越",
          bad: ["天气越来越很冷。", "越来越 already sets the degree. No 很 or 非常."],
          good: ["天气越来越冷了。", "Tiānqì yuè lái yuè lěng le.", "It's getting colder and colder."] },
        { t: "pattern", h: "The more A, the more B",
          parts: [["越", "k"], ["A", "x"], ["越", "k"], ["B", "x"]],
          note: "越学越喜欢 = the more I study, the more I like it." },
        { t: "examples", h: "One thing drives another",
          items: [
            ["雨越下越大。", "Yǔ yuè xià yuè dà.", "The rain kept getting heavier."],
            ["我越想越生气。", "Wǒ yuè xiǎng yuè shēngqì.", "The more I think about it, the angrier I get."],
            ["你越说，我越不明白。", "Nǐ yuè shuō, wǒ yuè bù míngbai.", "The more you explain, the less I understand."]
          ] },
        { t: "tip", h: "Two subjects, two slots",
          body: "With different subjects, each one goes right before its own 越: 你越说，我越不明白. 越 is an adverb, so it always sits before a verb or adjective." }
      ],
      quiz: [
        { type: "choice", q: "\"He's getting taller and taller.\"", options: ["他越来越很高。", "他越来越高了。"], answer: 1,
          explain: "No 很 after 越来越." },
        { type: "fill", zh: "雨越下___大。", en: "The rain kept getting heavier.", options: ["越", "很", "更"], answer: 0,
          explain: "越 A 越 B." },
        { type: "fill", zh: "我___来越喜欢这个城市。", en: "I like this city more and more.", options: ["越", "很", "最"], answer: 0,
          explain: "越来越 is a fixed chunk." },
        { type: "order", en: "My Chinese is getting better and better.", tokens: ["我的", "中文", "越来越", "好", "了"] }
      ]
    },

    {
      id: "s3-connectors",
      title: "虽然, 一…就, 如果…就",
      kind: "grammar",
      summary: "Although…but, as soon as, and if…then, with both halves, and 就 after the subject.",
      vocab: ["虽然", "但是", "如果", "就", "脸"],
      slides: [
        { t: "pattern", h: "Although … (but) …",
          parts: [["虽然", "k"], ["A", "x"], ["但是 / 可是", "k"], ["B", "x"]],
          note: "English uses 'although' OR 'but'. Chinese normally uses both." },
        { t: "pattern", h: "As soon as … / whenever …",
          parts: [["Subject", "s"], ["一", "k"], ["A", "v"], ["就", "k"], ["B", "v"]] },
        { t: "examples", h: "All three in use",
          items: [
            ["虽然很贵，但是很好吃。", "Suīrán hěn guì, dànshì hěn hǎochī.", "Although it's expensive, it's delicious."],
            ["我一到家就睡觉了。", "Wǒ yí dào jiā jiù shuìjiào le.", "As soon as I got home, I went to sleep."],
            ["他一喝酒就脸红。", "Tā yì hē jiǔ jiù liǎn hóng.", "Whenever he drinks, his face turns red."],
            ["如果明天下雨，我们就不去了。", "Rúguǒ míngtiān xià yǔ, wǒmen jiù bú qù le.", "If it rains tomorrow, we won't go."]
          ] },
        { t: "contrast", h: "就 goes after the subject",
          bad: ["如果你去，就我去。", "就 is an adverb: it sits right before the verb."],
          good: ["如果你去，我就去。", "Rúguǒ nǐ qù, wǒ jiù qù.", "If you go, I'll go."] },
        { t: "tip", h: "Keep the pairs together",
          body: "Think of them as frames: 虽然…但是, 一…就, 如果…就. 但是 comes before the second subject (但是我…), but 就 comes after it (我就…). In 一…就, 一 changes tone like a normal 一: 一到 yí dào, 一喝 yì hē." }
      ],
      quiz: [
        { type: "fill", zh: "___这个菜很贵，但是很好吃。", en: "Although this dish is expensive, it's delicious.", options: ["虽然", "因为", "如果"], answer: 0,
          explain: "虽然 pairs with 但是." },
        { type: "fill", zh: "他一下课___回家了。", en: "As soon as class ended, he went home.", options: ["就", "才", "也"], answer: 0,
          explain: "一…就 = as soon as." },
        { type: "choice", q: "\"If you go, I'll go.\"", options: ["如果你去，就我去。", "如果你去，我就去。"], answer: 1,
          explain: "就 follows the subject 我." },
        { type: "order", en: "As soon as I got home, I went to sleep.", tokens: ["我", "一", "到家", "就", "睡觉了"] }
      ]
    },

    {
      id: "s3-you-zai-hai",
      title: "又, 再, 还: again and still",
      kind: "grammar",
      summary: "又 = again (already happened), 再 = again (in the future), 还 = still / also.",
      vocab: ["又", "再", "还", "遍", ["迟到", "chídào", "to be late"]],
      slides: [
        { t: "table", h: "Three adverbs",
          head: ["Word", "Use", "Example"],
          rows: [
            ["又 yòu", "again: it already happened", "他昨天又迟到了。"],
            ["再 zài", "again: it hasn't happened yet", "请再说一遍。"],
            ["还 hái", "still; in addition", "他还在睡觉。"],
            ["还 + 想/要", "want to … again", "我明年还想来。"]
          ] },
        { t: "examples", h: "In conversation",
          items: [
            ["你又来了！", "Nǐ yòu lái le!", "You're here again!"],
            ["明天再见。", "Míngtiān zàijiàn.", "See you tomorrow."],
            ["我还没吃饭。", "Wǒ hái méi chī fàn.", "I still haven't eaten."],
            ["我还想再吃一个。", "Wǒ hái xiǎng zài chī yí ge.", "I'd like to have another one."]
          ] },
        { t: "contrast", h: "Future repeats use 再",
          bad: ["请又说一遍。", "The repeat hasn't happened yet: 又 is for the past."],
          good: ["请再说一遍。", "Qǐng zài shuō yí biàn.", "Please say it again."] },
        { t: "tip", h: "再 can't go before 想/要/能",
          body: "'I want to go again' is 我还想去, not 我再想去. 再 sits right before the main verb: 我还想再去一次. One exception to learn later: 又 for predictable repeats, like 明天又是星期一了 'Monday again tomorrow'." }
      ],
      quiz: [
        { type: "fill", zh: "他昨天___迟到了。", en: "He was late again yesterday.", options: ["又", "再", "还"], answer: 0,
          explain: "The repeat already happened → 又." },
        { type: "fill", zh: "我没听懂，请___说一遍。", en: "I didn't catch that: please say it again.", options: ["再", "又", "还"], answer: 0,
          explain: "A future repeat → 再." },
        { type: "fill", zh: "十点了，他___在睡觉。", en: "It's ten o'clock and he's still asleep.", options: ["还", "再", "又"], answer: 0,
          explain: "Still → 还." },
        { type: "choice", q: "\"I want to come again next year.\"", options: ["我明年还想来。", "我明年再想来。"], answer: 0,
          explain: "Before 想/要, use 还." },
        { type: "order", en: "I still haven't eaten.", tokens: ["我", "还", "没", "吃饭"] }
      ]
    },

    {
      id: "s3-cai-jiu",
      title: "才 vs 就: late or early",
      kind: "grammar",
      summary: "With times, 就 = sooner than expected, 才 = later than expected (and no 了).",
      vocab: ["才", "就", "起床", "开始", "岁"],
      slides: [
        { t: "text", h: "Same fact, different attitude",
          body: "Put 就 or 才 after a time word and before the verb. <b>就</b> says 'already, that early / that fast'. <b>才</b> says 'not until, that late / that slow'. The clock time is the same; the speaker's feeling is opposite." },
        { t: "examples", h: "Early vs. late",
          items: [
            ["他七点就来了。", "Tā qī diǎn jiù lái le.", "He came at seven: that early!"],
            ["他十点才来。", "Tā shí diǎn cái lái.", "He didn't come until ten."],
            ["我五分钟就做完了。", "Wǒ wǔ fēnzhōng jiù zuòwán le.", "I finished in just five minutes."],
            ["他学了三年才会说。", "Tā xuéle sān nián cái huì shuō.", "It took him three years to be able to speak."]
          ] },
        { t: "table", h: "Side by side",
          head: ["", "就 (early / quick)", "才 (late / slow)"],
          rows: [
            ["Feeling", "sooner than expected", "later than expected"],
            ["Ending", "usually …了", "no 了"],
            ["Example", "八点就到了。", "十点才到。"]
          ] },
        { t: "contrast", h: "才 doesn't take 了",
          bad: ["他十点才来了。", "才 already implies it finally happened."],
          good: ["他十点才来。", "Tā shí diǎn cái lái.", "He didn't come until ten."] },
        { t: "tip", h: "才 + number = only",
          body: "Before a number, 才 can mean 'only': 他才十岁 'He's only ten'. And 才 can mean 'only then': 做完作业才能玩儿 'You can play only after finishing your homework'." }
      ],
      quiz: [
        { type: "fill", zh: "电影七点开始，他七点半___来。", en: "The movie started at seven; he didn't show up until seven-thirty.", options: ["才", "就", "又"], answer: 0,
          explain: "Later than expected → 才." },
        { type: "choice", q: "\"He got here at six, so early!\"", options: ["他六点就来了。", "他六点才来。"], answer: 0,
          explain: "Earlier than expected → 就…了." },
        { type: "choice", q: "Which is correct?", options: ["他十点才来了。", "他十点才来。"], answer: 1,
          explain: "No 了 with 才." },
        { type: "order", en: "He's only ten years old.", tokens: ["他", "才", "十", "岁"] }
      ]
    }

  ]
});

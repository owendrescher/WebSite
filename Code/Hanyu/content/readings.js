/* "Real readings": everyday texts and public-domain literature, HSK levels 1–7 (7 = HSK 7–9),
   each with comprehension questions. Questions are in English for levels 1–3, Chinese for 4–7. */
window.HY_READINGS = [
  /* ───────────── Level 1 ───────────── */
  {
    id: "r1-menu",
    level: 1,
    title: "A noodle shop menu",
    zh: "面馆菜单",
    kind: "menu",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "老王面馆",
      "牛肉面　¥18",
      "鸡蛋面　¥12",
      "西红柿鸡蛋面　¥15",
      "小菜　¥6",
      "米饭　¥2",
      "可乐　¥5",
      "大碗加¥3",
      "营业时间：10:00—21:00"
    ],
    notes: [
      ["面馆", "miànguǎn", "noodle shop"],
      ["牛肉", "niúròu", "beef"],
      ["西红柿", "xīhóngshì", "tomato"],
      ["小菜", "xiǎocài", "small side dish"],
      ["加", "jiā", "add; extra"],
      ["营业时间", "yíngyè shíjiān", "business hours"]
    ],
    questions: [
      { q: "How much is a bowl of beef noodles?", options: ["15 yuan", "18 yuan", "12 yuan", "22 yuan"], answer: 1, explain: "牛肉面 ¥18 = 18 yuan." },
      { q: "You order a large bowl of beef noodles. How much do you pay?", options: ["24 yuan", "18 yuan", "21 yuan", "20 yuan"], answer: 2, explain: "牛肉面 ¥18, and 大碗加¥3 (large bowl +3): 18 + 3 = 21." },
      { q: "Which item on the menu is the cheapest?", options: ["Rice", "Cola", "Side dish", "Egg noodles"], answer: 0, explain: "米饭 ¥2 is the lowest price." },
      { q: "When does the shop close?", options: ["10 a.m.", "Midnight", "6 p.m.", "9 p.m."], answer: 3, explain: "营业时间：10:00—21:00, so it closes at 21:00 (9 p.m.)." }
    ]
  },
  {
    id: "r1-signs",
    level: 1,
    title: "Signs in a shopping mall",
    zh: "商场里的标志",
    kind: "sign",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "入口",
      "出口 →",
      "洗手间 ↑",
      "禁止吸烟",
      "请勿拍照",
      "小心地滑",
      "电梯在左边",
      "营业时间：周一至周五 9:00—21:00",
      "周六、周日 10:00—22:00"
    ],
    notes: [
      ["入口", "rùkǒu", "entrance"],
      ["出口", "chūkǒu", "exit"],
      ["洗手间", "xǐshǒujiān", "restroom"],
      ["禁止", "jìnzhǐ", "forbidden; no …"],
      ["吸烟", "xīyān", "to smoke"],
      ["请勿", "qǐng wù", "please do not"],
      ["小心地滑", "xiǎoxīn dì huá", "caution: slippery floor"],
      ["电梯", "diàntī", "elevator"]
    ],
    questions: [
      { q: "Which of these can you NOT do here?", options: ["Use the restroom", "Smoke", "Take the elevator", "Leave by the exit"], answer: 1, explain: "禁止吸烟 = no smoking." },
      { q: "What does 小心地滑 warn you about?", options: ["The floor is slippery", "The floor is being cleaned tomorrow", "The door is heavy", "The stairs are closed"], answer: 0, explain: "小心 = be careful, 地滑 = the floor is slippery." },
      { q: "Where is the restroom?", options: ["To the left", "To the right", "Straight ahead", "Downstairs"], answer: 2, explain: "洗手间 ↑ — the arrow points straight ahead." },
      { q: "On Saturday, when does the mall open?", options: ["9:00", "It is closed", "21:00", "10:00"], answer: 3, explain: "周六、周日 10:00—22:00." }
    ]
  },
  {
    id: "r1-chat",
    level: 1,
    title: "Making plans on WeChat",
    zh: "微信约见面",
    kind: "chat",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "小王：明天你有时间吗？",
      "小李：有。什么事？",
      "小王：我们去喝咖啡吧！",
      "小李：好啊。几点？",
      "小王：下午三点，怎么样？",
      "小李：三点我有课，四点可以吗？",
      "小王：可以。在学校门口见。",
      "小李：好，明天见！"
    ],
    notes: [
      ["有时间", "yǒu shíjiān", "to be free"],
      ["咖啡", "kāfēi", "coffee"],
      ["怎么样", "zěnmeyàng", "how about it?"],
      ["课", "kè", "class, lesson"],
      ["门口", "ménkǒu", "entrance, gate"]
    ],
    questions: [
      { q: "What are they going to do?", options: ["Have dinner", "Watch a film", "Drink coffee", "Go to class"], answer: 2, explain: "小王：我们去喝咖啡吧！" },
      { q: "What time will they meet?", options: ["3 p.m.", "4 p.m.", "10 a.m.", "4 a.m."], answer: 1, explain: "小李：四点可以吗？小王：可以。" },
      { q: "Why can't Xiao Li meet at three?", options: ["She has class", "She is working", "She is tired", "She has no money"], answer: 0, explain: "小李：三点我有课。" },
      { q: "Where will they meet?", options: ["At a café", "At Xiao Wang's home", "At the school gate", "At the station"], answer: 2, explain: "在学校门口见 = meet at the school gate." }
    ]
  },

  /* ───────────── Level 2 ───────────── */
  {
    id: "r2-weather",
    level: 2,
    title: "Three-day weather forecast",
    zh: "北京天气预报",
    kind: "forecast",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "北京未来三天天气预报",
      "今天（星期五）：晴，15～25℃，风不大，很适合出门。",
      "明天（星期六）：多云转小雨，13～20℃。下午有雨，出门请带伞。",
      "后天（星期日）：中雨，10～16℃，气温下降，请注意多穿衣服。",
      "下星期一开始天气转晴。"
    ],
    notes: [
      ["预报", "yùbào", "forecast"],
      ["未来", "wèilái", "coming, next"],
      ["适合", "shìhé", "suitable"],
      ["多云", "duōyún", "cloudy"],
      ["转", "zhuǎn", "turning to (weather)"],
      ["伞", "sǎn", "umbrella"],
      ["气温下降", "qìwēn xiàjiàng", "temperature drops"]
    ],
    questions: [
      { q: "Which day is best for a picnic in the park?", options: ["Saturday", "Sunday", "Friday", "None of them"], answer: 2, explain: "今天（星期五）：晴……很适合出门." },
      { q: "What should you take with you on Saturday afternoon?", options: ["Sunglasses", "An umbrella", "A heavy coat", "Nothing special"], answer: 1, explain: "下午有雨，出门请带伞." },
      { q: "What is the lowest temperature on Sunday?", options: ["16℃", "13℃", "15℃", "10℃"], answer: 3, explain: "后天（星期日）：10～16℃." },
      { q: "How is the weather changing over the three days?", options: ["Getting colder and wetter", "Getting warmer and drier", "Staying the same", "Getting windier but sunny"], answer: 0, explain: "From 晴 15～25℃ to 中雨 10～16℃，气温下降." }
    ]
  },
  {
    id: "r2-train",
    level: 2,
    title: "A train ticket and an announcement",
    zh: "高铁票和广播",
    kind: "ticket",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "G101次　北京南 → 上海虹桥",
      "2026年3月15日　08:00开",
      "05车12F号　二等座",
      "¥553.0",
      "广播：各位旅客请注意，开往上海虹桥的G101次列车现在开始检票，请到十二号检票口检票上车。列车八点整开车，还没有上车的旅客请抓紧时间。"
    ],
    notes: [
      ["二等座", "èrděng zuò", "second-class seat"],
      ["广播", "guǎngbō", "announcement"],
      ["旅客", "lǚkè", "passenger"],
      ["开往", "kāiwǎng", "bound for"],
      ["列车", "lièchē", "train"],
      ["检票口", "jiǎnpiàokǒu", "ticket gate"],
      ["抓紧时间", "zhuājǐn shíjiān", "hurry up"]
    ],
    questions: [
      { q: "Where is this train going?", options: ["Beijing South", "Shanghai Hongqiao", "Tianjin", "Nanjing"], answer: 1, explain: "北京南 → 上海虹桥; 开往上海虹桥的G101次列车." },
      { q: "Which car is the passenger's seat in?", options: ["Car 12", "Car 1", "Car 8", "Car 5"], answer: 3, explain: "05车12F号 = car 5, seat 12F." },
      { q: "Where should passengers go now?", options: ["Ticket gate 12", "Ticket gate 5", "The waiting room", "The ticket office"], answer: 0, explain: "请到十二号检票口检票上车." },
      { q: "What does the announcement say is happening?", options: ["The train is late", "Boarding has started", "The train has left", "The platform has changed"], answer: 1, explain: "现在开始检票 = ticket checking (boarding) has started." }
    ]
  },
  {
    id: "r2-water",
    level: 2,
    title: "Water shut-off notice",
    zh: "停水通知",
    kind: "notice",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "停水通知",
      "各位住户：",
      "因为水管维修，本楼将在本周四（6月12日）上午九点到下午五点停水，一共八个小时。请大家提前准备好用水。如有问题，请给物业打电话：8765 4321。",
      "给大家带来不便，请原谅！",
      "阳光小区物业",
      "2026年6月10日"
    ],
    notes: [
      ["停水", "tíng shuǐ", "water cut off"],
      ["通知", "tōngzhī", "notice"],
      ["住户", "zhùhù", "residents"],
      ["水管", "shuǐguǎn", "water pipe"],
      ["维修", "wéixiū", "repair"],
      ["提前", "tíqián", "in advance"],
      ["物业", "wùyè", "property management"],
      ["不便", "búbiàn", "inconvenience"]
    ],
    questions: [
      { q: "Why will the water be cut off?", options: ["The water bill is unpaid", "Pipes are being repaired", "There is a water shortage", "The building is being cleaned"], answer: 1, explain: "因为水管维修 = because of water-pipe repairs." },
      { q: "How long will there be no water?", options: ["Five hours", "Nine hours", "Twelve hours", "Eight hours"], answer: 3, explain: "上午九点到下午五点……一共八个小时." },
      { q: "What are residents asked to do?", options: ["Store some water beforehand", "Leave the building", "Call the plumber themselves", "Turn off their electricity"], answer: 0, explain: "请大家提前准备好用水." },
      { q: "Who wrote this notice?", options: ["A neighbour", "The water company", "The property management office", "The city government"], answer: 2, explain: "Signed 阳光小区物业: the property management." }
    ]
  },

  /* ───────────── Level 3 ───────────── */
  {
    id: "r3-review",
    level: 3,
    title: "A restaurant review post",
    zh: "小红书探店",
    kind: "post",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "宝藏小店！公司楼下的川菜馆，人均八十",
      "周末和朋友去了这家新开的川菜馆，店不大，但是很干净。我们点了水煮鱼、麻婆豆腐和干煸豆角。水煮鱼特别香，鱼肉很嫩，就是有点儿太辣了，不太能吃辣的朋友记得提前跟服务员说少放辣。",
      "缺点是排队时间太长，我们六点到的，等了四十分钟才有位子。建议早点儿去，或者提前在网上订位。",
      "总的来说，还会再来！#美食探店 #川菜"
    ],
    notes: [
      ["宝藏", "bǎozàng", "treasure; hidden gem"],
      ["人均", "rénjūn", "per person (average)"],
      ["川菜", "chuāncài", "Sichuan cuisine"],
      ["水煮鱼", "shuǐzhǔ yú", "Sichuan boiled fish in chili oil"],
      ["嫩", "nèn", "tender"],
      ["缺点", "quēdiǎn", "drawback"],
      ["订位", "dìng wèi", "to reserve a table"],
      ["总的来说", "zǒng de lái shuō", "all in all"]
    ],
    questions: [
      { q: "What did the writer say about the boiled fish?", options: ["Tasty but a bit too spicy", "Too salty", "Cold and dry", "Not spicy enough"], answer: 0, explain: "水煮鱼特别香，鱼肉很嫩，就是有点儿太辣了." },
      { q: "What was the main drawback of the restaurant?", options: ["High prices", "Dirty tables", "The long wait for a table", "Rude staff"], answer: 2, explain: "缺点是排队时间太长." },
      { q: "If you can't eat spicy food, what does the writer suggest?", options: ["Don't go at all", "Only order tofu", "Bring your own food", "Ask the waiter for less chili in advance"], answer: 3, explain: "不太能吃辣的朋友记得提前跟服务员说少放辣." },
      { q: "About how much does a meal cost per person?", options: ["40 yuan", "80 yuan", "60 yuan", "160 yuan"], answer: 1, explain: "人均八十 = about 80 yuan per person." },
      { q: "What is the writer's overall opinion?", options: ["Positive: will come back", "Negative: won't return", "Neutral: nothing special", "Only good for takeaway"], answer: 0, explain: "总的来说，还会再来！" }
    ]
  },
  {
    id: "r3-email",
    level: 3,
    title: "Rescheduling a meeting",
    zh: "会议改时间",
    kind: "email",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "主题：周五会议改时间",
      "王经理：",
      "您好！原定本周五上午十点的项目会议，因为客户那边临时有事，需要改到下周一下午两点，地点不变，还是在三楼会议室。",
      "另外，会议资料我已经发到您的邮箱了，麻烦您有空看一下。如果时间不合适，请告诉我，我再跟客户联系。",
      "谢谢！",
      "小李"
    ],
    notes: [
      ["主题", "zhǔtí", "subject (of an email)"],
      ["经理", "jīnglǐ", "manager"],
      ["原定", "yuándìng", "originally scheduled"],
      ["项目", "xiàngmù", "project"],
      ["客户", "kèhù", "client"],
      ["临时", "línshí", "at the last minute"],
      ["资料", "zīliào", "materials, documents"],
      ["联系", "liánxì", "to contact"]
    ],
    questions: [
      { q: "Why is the meeting being moved?", options: ["Manager Wang is busy", "Xiao Li is sick", "Something came up for the client", "The room is not available"], answer: 2, explain: "因为客户那边临时有事." },
      { q: "When is the new meeting time?", options: ["Friday 10 a.m.", "Monday 2 p.m.", "Monday 10 a.m.", "Friday 2 p.m."], answer: 1, explain: "需要改到下周一下午两点." },
      { q: "Where will the meeting be held?", options: ["In the same third-floor meeting room", "At the client's office", "Online", "In Manager Wang's office"], answer: 0, explain: "地点不变，还是在三楼会议室." },
      { q: "What does Xiao Li ask Manager Wang to do?", options: ["Call the client", "Book a new room", "Prepare the materials", "Look over the materials in his inbox"], answer: 3, explain: "会议资料我已经发到您的邮箱了，麻烦您有空看一下." }
    ]
  },
  {
    id: "r3-tang-poems",
    level: 3,
    title: "Two Tang quatrains",
    zh: "唐诗两首",
    kind: "poem",
    source: "李白《静夜思》; 孟浩然《春晓》 — Tang dynasty, 8th century (public domain)",
    authentic: true,
    layout: "lines",
    paras: [
      "静夜思　李白",
      "床前明月光，疑是地上霜。",
      "举头望明月，低头思故乡。",
      "春晓　孟浩然",
      "春眠不觉晓，处处闻啼鸟。",
      "夜来风雨声，花落知多少。"
    ],
    notes: [
      ["疑", "yí", "to suspect, to take for"],
      ["霜", "shuāng", "frost"],
      ["举头", "jǔ tóu", "to raise one's head"],
      ["思", "sī", "to think of, to miss"],
      ["故乡", "gùxiāng", "hometown"],
      ["晓", "xiǎo", "dawn"],
      ["闻", "wén", "to hear (classical)"],
      ["啼鸟", "tí niǎo", "singing birds"]
    ],
    questions: [
      { q: "In 静夜思, what does the poet at first take the moonlight to be?", options: ["Snow", "Water", "Frost on the ground", "Lamplight"], answer: 2, explain: "床前明月光，疑是地上霜: he suspects it is frost (霜) on the ground." },
      { q: "When the poet lowers his head, what is he thinking of?", options: ["His hometown", "The moon", "The next morning", "A friend far away"], answer: 0, explain: "低头思故乡: he thinks of his hometown." },
      { q: "In 春晓, why didn't the poet notice the dawn?", options: ["It was cloudy", "He slept soundly in spring", "He was working all night", "The birds were silent"], answer: 1, explain: "春眠不觉晓: sleeping in spring, he didn't notice daybreak." },
      { q: "What does 花落知多少 mean?", options: ["The flowers are about to bloom", "He counted the fallen flowers", "No flowers fell at all", "Who knows how many blossoms have fallen"], answer: 3, explain: "After 夜来风雨声 (wind and rain in the night), he wonders how many flowers fell." }
    ]
  },

  /* ───────────── Level 4 ───────────── */
  {
    id: "r4-chabuduo-1",
    level: 4,
    title: "Mr. Close Enough (opening)",
    zh: "差不多先生传（开头）",
    kind: "essay",
    source: "胡适《差不多先生传》, 1919 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "你知道中国最有名的人是谁？",
      "提起此人，人人皆晓，处处闻名。他姓差，名不多，是各省各县各村人氏。你一定见过他，一定听过别人谈起他。差不多先生的名字天天挂在大家的口头，因为他是中国全国人的代表。",
      "差不多先生的相貌和你和我都差不多。他有一双眼睛，但看的不很清楚；有两只耳朵，但听的不很分明；有鼻子和嘴，但他对于气味和口味都不很讲究。他的脑子也不小，但他的记性却不很精明，他的思想也不很细密。",
      "他常常说：“凡事只要差不多，就好了。何必太精明呢？”"
    ],
    notes: [
      ["皆晓", "jiē xiǎo", "everyone knows (literary)"],
      ["人氏", "rénshì", "native of (a place)"],
      ["挂在口头", "guà zài kǒutóu", "always on people's lips"],
      ["相貌", "xiàngmào", "appearance, looks"],
      ["讲究", "jiǎngjiu", "particular about"],
      ["记性", "jìxing", "memory"],
      ["精明", "jīngmíng", "sharp, shrewd"],
      ["细密", "xìmì", "careful, meticulous"],
      ["何必", "hébì", "why bother; there's no need"]
    ],
    questions: [
      { q: "差不多先生是哪里人？", options: ["北京人", "各省各县各村都有他", "作者的同乡", "外国人"], answer: 1, explain: "文中说他“是各省各县各村人氏”，到处都有。" },
      { q: "作者说他“是中国全国人的代表”，意思是：", options: ["他是一位有名的官员", "他代表中国参加过比赛", "很多中国人都有他这种“差不多”的态度", "他是全国最聪明的人"], answer: 2, explain: "他的名字“天天挂在大家的口头”，说明这种态度很普遍。" },
      { q: "关于差不多先生的眼睛，文中怎么说？", options: ["看的不很清楚", "非常好", "只有一只", "看不见颜色"], answer: 0, explain: "“他有一双眼睛，但看的不很清楚”。" },
      { q: "下面哪一句最能代表差不多先生的生活态度？", options: ["何必差不多呢？", "凡事都要做到最好。", "不知道就要问。", "凡事只要差不多，就好了。"], answer: 3, explain: "他常常说：“凡事只要差不多，就好了。”" }
    ]
  },
  {
    id: "r4-canteen",
    level: 4,
    title: "Community canteens catch on",
    zh: "社区食堂受欢迎",
    kind: "news",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "本报讯　最近，本市不少社区开起了“社区食堂”，受到居民，特别是老年人和年轻上班族的欢迎。",
      "记者在和平路社区食堂看到，中午十一点半，已经有几十位居民在排队。一份两荤一素的套餐只要十五元，六十岁以上的老人还可以打九折。七十二岁的张阿姨说：“自己做饭麻烦，一个人也吃不了多少，在这儿吃又便宜又方便，还能跟老邻居聊聊天。”",
      "在附近公司上班的小刘也常来：“比外卖健康，价格也合适。”",
      "据了解，明年全市还将新开五十家社区食堂。"
    ],
    notes: [
      ["本报讯", "běnbào xùn", "(news) from our correspondent"],
      ["社区", "shèqū", "community, neighbourhood"],
      ["食堂", "shítáng", "canteen"],
      ["上班族", "shàngbānzú", "office workers"],
      ["两荤一素", "liǎng hūn yí sù", "two meat dishes and one vegetable dish"],
      ["套餐", "tàocān", "set meal"],
      ["打九折", "dǎ jiǔ zhé", "10% off"],
      ["据了解", "jù liǎojiě", "it is understood that"]
    ],
    questions: [
      { q: "一份套餐多少钱？", options: ["十元", "九元", "十五元", "七十二元"], answer: 2, explain: "“一份两荤一素的套餐只要十五元”。" },
      { q: "一位七十岁的老人买一份套餐，要付多少钱？", options: ["十三块五", "十五块", "十块", "九块"], answer: 0, explain: "六十岁以上“打九折”：十五元 × 九折 = 十三块五。" },
      { q: "张阿姨喜欢社区食堂，下面哪一个不是她说的理由？", options: ["便宜", "方便", "可以跟邻居聊天", "饭菜比外卖健康"], answer: 3, explain: "“比外卖健康”是小刘说的，不是张阿姨。" },
      { q: "关于明年的计划，文中说了什么？", options: ["套餐要涨价", "全市还要新开五十家社区食堂", "和平路食堂要关门", "只给老人提供服务"], answer: 1, explain: "“明年全市还将新开五十家社区食堂”。" }
    ]
  },

  /* ───────────── Level 5 ───────────── */
  {
    id: "r5-chabuduo-2",
    level: 5,
    title: "Mr. Close Enough (brown sugar, Shanxi, and 十 vs 千)",
    zh: "差不多先生传（节选）",
    kind: "essay",
    source: "胡适《差不多先生传》, 1919 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "他小的时候，他妈叫他去买红糖，他买了白糖回来。他妈骂他，他摇摇头说：“红糖白糖不是差不多吗？”",
      "他在学堂的时候，先生问他：“直隶省的西边是哪一省？”他说是陕西。先生说：“错了。是山西，不是陕西。”他说：“陕西同山西，不是差不多吗？”",
      "后来他在一个钱铺里做伙计；他也会写，也会算，只是总不会精细。十字常常写成千字，千字常常写成十字。掌柜的生气了，常常骂他。他只是笑嘻嘻地赔小心道：“千字比十字只多一小撇，不是差不多吗？”"
    ],
    notes: [
      ["学堂", "xuétáng", "school (old term)"],
      ["直隶省", "Zhílì shěng", "Zhili, old province around Beijing"],
      ["钱铺", "qiánpù", "old-style money shop"],
      ["伙计", "huǒji", "shop assistant"],
      ["精细", "jīngxì", "careful, precise"],
      ["掌柜的", "zhǎngguìde", "shopkeeper, boss"],
      ["赔小心", "péi xiǎoxīn", "to apologize meekly, placate"],
      ["撇", "piě", "left-falling stroke (丿)"]
    ],
    questions: [
      { q: "妈妈叫他买红糖，他买回来的是什么？", options: ["红糖", "黑糖", "白糖", "什么也没买"], answer: 2, explain: "“他妈叫他去买红糖，他买了白糖回来。”" },
      { q: "直隶省西边的省份，正确答案是：", options: ["山西", "陕西", "山东", "直隶"], answer: 0, explain: "先生说：“错了。是山西，不是陕西。”" },
      { q: "他在钱铺里为什么常常挨骂？", options: ["不会写字", "常把“十”和“千”写错", "上班迟到", "偷了钱"], answer: 1, explain: "“十字常常写成千字，千字常常写成十字。掌柜的生气了，常常骂他。”" },
      { q: "“赔小心”在文中的意思最接近：", options: ["更加小心", "赔钱", "生气地反驳", "陪着笑脸道歉"], answer: 3, explain: "他“笑嘻嘻地赔小心”，即带着笑小心地向掌柜道歉、讨好。" },
      { q: "这三个小故事有什么共同点？", options: ["他总觉得错一点也没关系", "他总是很努力", "他的家人都很严格", "他喜欢学习地理"], answer: 0, explain: "每次犯错他都说“不是差不多吗？”" }
    ]
  },
  {
    id: "r5-beiying",
    level: 5,
    title: "The View of Father's Back (the oranges)",
    zh: "背影（节选）",
    kind: "essay",
    source: "朱自清《背影》, 1925 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "我说道：“爸爸，你走吧。”他望车外看了看，说：“我买几个橘子去。你就在此地，不要走动。”我看那边月台的栅栏外有几个卖东西的等着顾客。走到那边月台，须穿过铁道，须跳下去又爬上去。父亲是一个胖子，走过去自然要费事些。我本来要去的，他不肯，只好让他去。",
      "我看见他戴着黑布小帽，穿着黑布大马褂，深青布棉袍，蹒跚地走到铁道边，慢慢探身下去，尚不大难。可是他穿过铁道，要爬上那边月台，就不容易了。他用两手攀着上面，两脚再向上缩；他肥胖的身子向左微倾，显出努力的样子。这时我看见他的背影，我的泪很快地流下来了。"
    ],
    notes: [
      ["橘子", "júzi", "orange, tangerine"],
      ["月台", "yuètái", "railway platform"],
      ["栅栏", "zhàlan", "railing, fence"],
      ["须", "xū", "must, have to"],
      ["马褂", "mǎguà", "mandarin jacket"],
      ["棉袍", "miánpáo", "cotton-padded gown"],
      ["蹒跚", "pánshān", "to stagger, walk unsteadily"],
      ["探身", "tànshēn", "to lean forward"],
      ["攀", "pān", "to grip and climb"],
      ["微倾", "wēi qīng", "to lean slightly"]
    ],
    questions: [
      { q: "父亲为什么要到那边的月台去？", options: ["去找朋友", "去买橘子", "去买车票", "去坐另一辆车"], answer: 1, explain: "父亲说：“我买几个橘子去。”" },
      { q: "为什么说父亲“走过去自然要费事些”？", options: ["他年纪太大了", "他不认识路", "他是个胖子，要跳下铁道再爬上月台", "铁道上有很多火车"], answer: 2, explain: "“须跳下去又爬上去。父亲是一个胖子”。" },
      { q: "“蹒跚”最可能的意思是：", options: ["走得很快", "高高兴兴地走", "大步地走", "走得慢而不稳"], answer: 3, explain: "胖胖的父亲“蹒跚地走到铁道边”，说明他走路不稳、吃力。" },
      { q: "作者在什么时候流下了眼泪？", options: ["看见父亲努力爬上月台的背影时", "父亲说“不要走动”时", "火车开动时", "吃到橘子时"], answer: 0, explain: "“这时我看见他的背影，我的泪很快地流下来了。”" }
    ]
  },
  {
    id: "r5-opinion",
    level: 5,
    title: "Don't let check-ins replace travel",
    zh: "别让“打卡”代替旅行",
    kind: "essay",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "如今，每到节假日，热门景点总是人山人海。不少游客到了一个地方，第一件事不是欣赏风景，而是找角度拍照，发到朋友圈“打卡”，拍完马上赶往下一个景点。",
      "不可否认，拍照能留下美好的回忆，分享也能带来快乐。但是，如果旅行只剩下拍照，我们看到的风景就只是手机屏幕里的一张张图片。一位导游告诉笔者，有的游客在古城里待了不到一个小时，连城墙的历史都没听完就离开了。",
      "旅行的意义，本来在于放慢脚步，去感受一个地方的文化和生活。与其匆匆忙忙地赶路，不如少去几个景点，多留一点时间给自己。毕竟，风景是用来看的，不只是用来拍的。"
    ],
    notes: [
      ["人山人海", "rén shān rén hǎi", "huge crowds"],
      ["打卡", "dǎkǎ", "to “check in” (post proof of visiting)"],
      ["不可否认", "bùkě fǒurèn", "it cannot be denied"],
      ["笔者", "bǐzhě", "the present writer"],
      ["城墙", "chéngqiáng", "city wall"],
      ["与其……不如……", "yǔqí… bùrú…", "rather than … better to …"],
      ["匆匆忙忙", "cōngcōng mángmáng", "in a great hurry"],
      ["毕竟", "bìjìng", "after all"]
    ],
    questions: [
      { q: "作者的主要观点是：", options: ["旅行时不应该拍照", "热门景点人太多，不要去", "旅行应该放慢脚步，用心感受，而不只是拍照打卡", "应该多去几个景点"], answer: 2, explain: "“旅行的意义，本来在于放慢脚步……风景是用来看的，不只是用来拍的。”" },
      { q: "作者对拍照的态度是：", options: ["承认它有好处，但反对只拍照", "完全反对", "非常支持", "没有提到"], answer: 0, explain: "“不可否认，拍照能留下美好的回忆……但是，如果旅行只剩下拍照……”" },
      { q: "导游举的例子说明了什么？", options: ["古城的历史很短", "有的游客来去匆匆，没有真正了解景点", "导游讲得不好", "游客对城墙不感兴趣是正常的"], answer: 1, explain: "游客“待了不到一个小时，连城墙的历史都没听完就离开了”。" },
      { q: "作者给读者的建议是：", options: ["只在节假日旅行", "旅行前先在网上看图片", "跟着导游走", "少去几个景点，多留时间给自己"], answer: 3, explain: "“与其匆匆忙忙地赶路，不如少去几个景点，多留一点时间给自己。”" }
    ]
  },

  /* ───────────── Level 6 ───────────── */
  {
    id: "r6-kongyiji",
    level: 6,
    title: "Kong Yiji (opening)",
    zh: "孔乙己（开头）",
    kind: "fiction",
    source: "鲁迅《孔乙己》, 1919 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "鲁镇的酒店的格局，是和别处不同的：都是当街一个曲尺形的大柜台，柜里面预备着热水，可以随时温酒。做工的人，傍午傍晚散了工，每每花四文铜钱，买一碗酒，……靠柜外站着，热热的喝了休息；……只有穿长衫的，才踱进店面隔壁的房子里，要酒要菜，慢慢地坐喝。",
      "我从十二岁起，便在镇口的咸亨酒店里当伙计……",
      "孔乙己是站着喝酒而穿长衫的唯一的人。他身材很高大；青白脸色，皱纹间时常夹些伤痕；一部乱蓬蓬的花白的胡子。穿的虽然是长衫，可是又脏又破，似乎十多年没有补，也没有洗。他对人说话，总是满口之乎者也，叫人半懂不懂的。"
    ],
    notes: [
      ["格局", "géjú", "layout"],
      ["曲尺形", "qūchǐ xíng", "L-shaped"],
      ["温酒", "wēn jiǔ", "to warm rice wine"],
      ["傍午", "bàngwǔ", "around noon"],
      ["文", "wén", "copper cash (old coin)"],
      ["长衫", "chángshān", "long gown (worn by scholars, the better-off)"],
      ["踱", "duó", "to stroll, pace slowly"],
      ["伙计", "huǒji", "waiter, shop boy"],
      ["之乎者也", "zhī hū zhě yě", "classical particles: pedantic bookish talk"]
    ],
    questions: [
      { q: "在咸亨酒店，做工的人一般怎样喝酒？", options: ["进隔壁房间坐着喝", "靠柜台外面站着喝", "买了带回家喝", "只在晚上喝"], answer: 1, explain: "“靠柜外站着，热热的喝了休息”。" },
      { q: "孔乙己和别的客人有什么不同？", options: ["他只喝茶", "他是酒店的老板", "他穿长衫，却站着喝酒", "他每天都坐在隔壁房间"], answer: 2, explain: "“孔乙己是站着喝酒而穿长衫的唯一的人。”" },
      { q: "从“又脏又破，似乎十多年没有补，也没有洗”的长衫可以推断：", options: ["他很穷，却还要保留读书人的样子", "他刚从外地回来", "他是一个裁缝", "他很有钱但不在乎衣服"], answer: 0, explain: "长衫是读书人的标志，又脏又破说明他穷困，但仍不肯脱下。" },
      { q: "“满口之乎者也”说明孔乙己：", options: ["说话很幽默", "说话很少", "是外地口音", "说话爱用文言，别人听不太懂"], answer: 3, explain: "“之乎者也”是文言虚词，所以“叫人半懂不懂的”。" },
      { q: "文中的“我”是什么身份？", options: ["酒店的伙计", "孔乙己的学生", "酒店的掌柜", "一个短衣帮客人"], answer: 0, explain: "“我从十二岁起，便在镇口的咸亨酒店里当伙计”。" }
    ]
  },
  {
    id: "r6-guxiang",
    level: 6,
    title: "My Old Home (ending)",
    zh: "故乡（结尾）",
    kind: "fiction",
    source: "鲁迅《故乡》, 1921 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "我躺着，听船底潺潺的水声，知道我在走我的路。……他们应该有新的生活，为我们所未经生活过的。",
      "我想到希望，忽然害怕起来了。闰土要香炉和烛台的时候，我还暗地里笑他，以为他总是崇拜偶像，什么时候都不忘却。现今我所谓希望，不也是我自己手制的偶像么？只是他的愿望切近，我的愿望茫远罢了。",
      "我在朦胧中，眼前展开一片海边碧绿的沙地来，上面深蓝的天空中挂着一轮金黄的圆月。我想：希望是本无所谓有，无所谓无的。这正如地上的路；其实地上本没有路，走的人多了，也便成了路。"
    ],
    notes: [
      ["潺潺", "chánchán", "murmuring (of water)"],
      ["未经", "wèijīng", "never having experienced"],
      ["闰土", "Rùntǔ", "Runtu, the narrator's childhood friend"],
      ["香炉", "xiānglú", "incense burner"],
      ["烛台", "zhútái", "candlestick"],
      ["崇拜偶像", "chóngbài ǒuxiàng", "to worship idols"],
      ["切近", "qièjìn", "close at hand, practical"],
      ["茫远", "mángyuǎn", "vague and distant"],
      ["朦胧", "ménglóng", "drowsy, hazy"],
      ["无所谓", "wúsuǒwèi", "cannot be said to (be)"]
    ],
    questions: [
      { q: "“我”想到希望时为什么“忽然害怕起来”？", options: ["怕船会出事", "怕闰土生气", "怕自己回不了家", "觉得自己的希望或许也只是自己造的偶像"], answer: 3, explain: "“现今我所谓希望，不也是我自己手制的偶像么？”" },
      { q: "“我”觉得自己的愿望和闰土的愿望有什么不同？", options: ["闰土的愿望更远大", "闰土的愿望切近，我的愿望茫远", "两者完全一样", "我的愿望更现实"], answer: 1, explain: "“只是他的愿望切近，我的愿望茫远罢了。”" },
      { q: "“其实地上本没有路，走的人多了，也便成了路”主要想说：", options: ["希望能否实现，要靠很多人去努力实践", "城市需要修更多的路", "走路对身体有好处", "人不应该走别人走过的路"], answer: 0, explain: "作者把希望比作路：“希望是本无所谓有，无所谓无的。这正如地上的路”。" },
      { q: "“我”希望“他们”过怎样的生活？", options: ["和闰土一样的生活", "和“我”一样的生活", "一种我们从来没有过的新生活", "回到过去的生活"], answer: 2, explain: "“他们应该有新的生活，为我们所未经生活过的。”" }
    ]
  },

  /* ───────────── Level 7 ───────────── */
  {
    id: "r7-taohuayuan",
    level: 7,
    title: "The Peach Blossom Spring",
    zh: "桃花源记（节选）",
    kind: "classical",
    source: "陶渊明《桃花源记》, c. 421 (public domain)",
    authentic: true,
    layout: "prose",
    paras: [
      "晋太元中，武陵人捕鱼为业。缘溪行，忘路之远近。忽逢桃花林，夹岸数百步，中无杂树，芳草鲜美，落英缤纷。渔人甚异之。复前行，欲穷其林。",
      "林尽水源，便得一山，山有小口，仿佛若有光。便舍船，从口入。初极狭，才通人。复行数十步，豁然开朗。土地平旷，屋舍俨然，有良田美池桑竹之属。阡陌交通，鸡犬相闻。其中往来种作，男女衣着，悉如外人。黄发垂髫，并怡然自乐。",
      "见渔人，乃大惊，问所从来。具答之。便要还家，设酒杀鸡作食。村中闻有此人，咸来问讯。自云先世避秦时乱，率妻子邑人来此绝境，不复出焉，遂与外人间隔。问今是何世，乃不知有汉，无论魏晋。"
    ],
    notes: [
      ["缘", "yuán", "to follow, go along"],
      ["落英缤纷", "luòyīng bīnfēn", "fallen petals scattered everywhere"],
      ["穷", "qióng", "to go to the end of"],
      ["豁然开朗", "huòrán kāilǎng", "suddenly opening out wide and bright"],
      ["俨然", "yǎnrán", "neat and orderly"],
      ["阡陌", "qiānmò", "paths between fields"],
      ["黄发垂髫", "huángfà chuítiáo", "the old and the young"],
      ["要", "yāo", "to invite (= 邀)"],
      ["咸", "xián", "all"],
      ["无论", "wúlùn", "let alone, not to mention"]
    ],
    questions: [
      { q: "渔人是怎样发现桃花林的？", options: ["有人带他去的", "沿着小溪走，忘了走了多远", "在山上迷了路", "听说那里有桃花"], answer: 1, explain: "“缘溪行，忘路之远近。忽逢桃花林”。" },
      { q: "“豁然开朗”在文中描写的是：", options: ["渔人心情变好", "天亮了", "穿过狭窄的洞口后眼前突然变得开阔", "桃花全开了"], answer: 2, explain: "“初极狭，才通人。复行数十步，豁然开朗。土地平旷……”" },
      { q: "村里的人为什么住在这里？", options: ["祖先为了躲避秦朝时的战乱来到这里", "这里土地便宜", "他们是从汉朝来做生意的", "他们被皇帝赶到这里"], answer: 0, explain: "“自云先世避秦时乱，率妻子邑人来此绝境”。" },
      { q: "“乃不知有汉，无论魏晋”的意思是：", options: ["他们不喜欢汉朝和魏晋", "他们知道汉朝，但不谈魏晋", "他们刚从魏晋来", "他们竟不知道有过汉朝，更不用说魏和晋了"], answer: 3, explain: "“无论”在这里是“更不必说”的意思。" },
      { q: "“黄发垂髫，并怡然自乐”说明桃花源：", options: ["只有老人住在那里", "老老少少都生活得安乐自在", "孩子们都很淘气", "人们都很忙碌"], answer: 1, explain: "“黄发”指老人，“垂髫”指小孩，“怡然自乐”即快乐自在。" }
    ]
  },
  {
    id: "r7-lunyu",
    level: 7,
    title: "Selections from the Analects",
    zh: "《论语》选读",
    kind: "classical",
    source: "《论语》, compiled c. 5th–4th century BCE (public domain)",
    authentic: true,
    layout: "lines",
    paras: [
      "子曰：“学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？”",
      "子曰：“温故而知新，可以为师矣。”",
      "子曰：“学而不思则罔，思而不学则殆。”",
      "子曰：“知之为知之，不知为不知，是知也。”",
      "子曰：“三军可夺帅也，匹夫不可夺志也。”",
      "子曰：“三人行，必有我师焉。择其善者而从之，其不善者而改之。”",
      "子贡问曰：“有一言而可以终身行之者乎？”子曰：“其恕乎！己所不欲，勿施于人。”"
    ],
    notes: [
      ["说", "yuè", "= 悦, pleased"],
      ["愠", "yùn", "resentful, annoyed"],
      ["君子", "jūnzǐ", "a person of virtue, gentleman"],
      ["罔", "wǎng", "confused, misled"],
      ["殆", "dài", "in danger, at risk"],
      ["是知也", "shì zhì yě", "this is wisdom (知 = 智)"],
      ["匹夫", "pǐfū", "an ordinary man"],
      ["子贡", "Zǐgòng", "one of Confucius's disciples"],
      ["恕", "shù", "reciprocity, considerateness"],
      ["施", "shī", "to impose on"]
    ],
    questions: [
      { q: "“温故而知新，可以为师矣”的意思是：", options: ["老师应该常常换新课本", "复习旧知识而能有新的体会，就可以当老师了", "老人比年轻人懂得多", "只学新知识就够了"], answer: 1, explain: "“温故”是复习学过的，“知新”是得到新的理解。" },
      { q: "“学而不思则罔”指的是：", options: ["只思考不读书很危险", "学习要快", "只学习不思考，就会迷惑", "不学习也不思考最好"], answer: 2, explain: "“罔”是迷惑不解；后半句“思而不学则殆”才是只想不学。" },
      { q: "“知之为知之，不知为不知”强调的是：", options: ["对待知识要诚实", "要多说话", "不懂的东西不必学", "知识越多越好"], answer: 0, explain: "知道就说知道，不知道就说不知道，“是知也”——这才是智慧。" },
      { q: "孔子认为“三人行”时，对别人的缺点应该怎么做？", options: ["当面批评他", "离开他", "假装没看见", "对照自己，有的话就改正"], answer: 3, explain: "“其不善者而改之”——看到别人的缺点，就反省改正自己。" },
      { q: "子贡问可以终身奉行的一个字，孔子的回答是：", options: ["学", "恕", "仁", "礼"], answer: 1, explain: "子曰：“其恕乎！己所不欲，勿施于人。”" }
    ]
  }
];

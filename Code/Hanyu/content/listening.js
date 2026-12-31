/* Listening comprehension: dialogues, phone calls, announcements, interviews and radio pieces,
   HSK levels 1–7 (7 = HSK 7–9). Each line is read aloud by text-to-speech, one voice per speaker.
   Many questions can only be answered if you tracked WHO said what.
   Questions are in English for levels 1–3, Chinese for 4–7. All content written for this app. */
window.HY_LISTENING = [
  /* ───────────── Level 1 ───────────── */
  {
    id: "l1-coffee",
    level: 1,
    title: "Ordering coffee",
    zh: "点咖啡",
    kind: "dialogue",
    setting: "A café counter. A customer orders drinks from a barista.",
    speakers: [
      { id: "A", name: "服务员", role: "barista", gender: "f", age: "young" },
      { id: "B", name: "王先生", role: "customer", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "你好！你要喝什么？"],
      ["B", "一杯咖啡，一杯茶。"],
      ["A", "好的。咖啡要热的吗？"],
      ["B", "不要热的，要冰的。"],
      ["A", "好。一共三十五块。"],
      ["B", "三十五？不是三十块吗？"],
      ["A", "冰咖啡二十块，茶十五块。"],
      ["B", "哦，对。给你钱。"]
    ],
    notes: [
      ["咖啡", "kāfēi", "coffee"],
      ["热", "rè", "hot"],
      ["冰", "bīng", "ice; iced"],
      ["一共", "yígòng", "altogether"]
    ],
    questions: [
      { q: "What does the man order?", options: ["Two coffees", "A coffee and a tea", "Two teas", "A coffee and a cola"], answer: 1, explain: "王先生 says “一杯咖啡，一杯茶” (one coffee, one tea)." },
      { q: "What kind of coffee does the man want?", options: ["Hot coffee", "Coffee with milk", "Iced coffee", "A small coffee"], answer: 2, explain: "The barista asks if he wants it hot; 王先生 answers “不要热的，要冰的”." },
      { q: "How much does the man first think it costs?", options: ["30 yuan", "35 yuan", "20 yuan", "15 yuan"], answer: 0, explain: "王先生 asks “不是三十块吗？” — he thought it was 30." },
      { q: "How much does he really pay?", options: ["30 yuan", "20 yuan", "15 yuan", "35 yuan"], answer: 3, explain: "The barista says “一共三十五块”: iced coffee 20 + tea 15." }
    ]
  },
  {
    id: "l1-home-time",
    level: 1,
    title: "What time are you coming home?",
    zh: "你几点回家？",
    kind: "phone",
    setting: "A mother phones her son, who is at a friend's place.",
    speakers: [
      { id: "A", name: "妈妈", role: "mother", gender: "f", age: "adult" },
      { id: "B", name: "小明", role: "son", gender: "m", age: "child" }
    ],
    lines: [
      ["A", "喂，小明，你在哪儿？"],
      ["B", "妈妈，我在同学家。"],
      ["A", "你几点回家？"],
      ["B", "五点。"],
      ["A", "五点？太晚了。四点回来。"],
      ["B", "好的，妈妈。我四点回家。"],
      ["A", "晚上我们去饭店吃饭。"],
      ["B", "太好了！谢谢妈妈！"]
    ],
    notes: [
      ["喂", "wéi", "hello (on the phone)"],
      ["同学", "tóngxué", "classmate"],
      ["晚", "wǎn", "late"],
      ["饭店", "fàndiàn", "restaurant"]
    ],
    questions: [
      { q: "Where is Xiaoming?", options: ["At school", "At home", "At a classmate's home", "At a restaurant"], answer: 2, explain: "小明 says “我在同学家”." },
      { q: "What time does the boy first say he will come home?", options: ["4:00", "5:00", "3:00", "6:00"], answer: 1, explain: "小明 answers “五点”." },
      { q: "What time does his mother want him home?", options: ["5:00", "6:00", "3:00", "4:00"], answer: 3, explain: "妈妈 says “太晚了。四点回来”." },
      { q: "What will they do this evening?", options: ["Eat at a restaurant", "Visit the classmate", "Cook at home", "Go to school"], answer: 0, explain: "妈妈 says “晚上我们去饭店吃饭”." }
    ]
  },
  {
    id: "l1-fruit",
    level: 1,
    title: "Buying fruit",
    zh: "买水果",
    kind: "dialogue",
    setting: "A fruit stall at a market. A mother and her little daughter talk to an old seller.",
    speakers: [
      { id: "A", name: "老板", role: "fruit seller", gender: "m", age: "old" },
      { id: "B", name: "妈妈", role: "mother", gender: "f", age: "adult" },
      { id: "C", name: "乐乐", role: "daughter", gender: "f", age: "child" }
    ],
    lines: [
      ["C", "妈妈，我想吃苹果！"],
      ["B", "好。老板，苹果多少钱一斤？"],
      ["A", "苹果八块一斤。"],
      ["B", "那西瓜呢？"],
      ["A", "西瓜三块一斤。"],
      ["C", "妈妈，我不想吃西瓜。"],
      ["B", "好，我们买两斤苹果。"],
      ["A", "两斤，十六块。谢谢！"]
    ],
    notes: [
      ["苹果", "píngguǒ", "apple"],
      ["西瓜", "xīguā", "watermelon"],
      ["斤", "jīn", "jin (half a kilo)"],
      ["老板", "lǎobǎn", "boss; shopkeeper"]
    ],
    questions: [
      { q: "Who wants to eat apples?", options: ["The mother", "The seller", "The little girl", "Nobody"], answer: 2, explain: "乐乐 (the girl) says “妈妈，我想吃苹果！”" },
      { q: "How much is one jin of apples?", options: ["3 yuan", "8 yuan", "16 yuan", "2 yuan"], answer: 1, explain: "The seller says “苹果八块一斤”. 3 yuan is the watermelon price." },
      { q: "Who doesn't want watermelon?", options: ["The little girl", "The mother", "The seller", "The father"], answer: 0, explain: "乐乐 says “妈妈，我不想吃西瓜”." },
      { q: "How much do they pay?", options: ["8 yuan", "3 yuan", "6 yuan", "16 yuan"], answer: 3, explain: "The seller says “两斤，十六块”." }
    ]
  },

  /* ───────────── Level 2 ───────────── */
  {
    id: "l2-restaurant",
    level: 2,
    title: "Dinner with a teacher",
    zh: "跟老师吃饭",
    kind: "dialogue",
    setting: "A restaurant. A young woman takes her old teacher out to dinner; a waiter serves them.",
    speakers: [
      { id: "A", name: "服务员", role: "waiter", gender: "m", age: "young" },
      { id: "B", name: "小李", role: "former student", gender: "f", age: "young" },
      { id: "C", name: "张老师", role: "her old teacher", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "你们好，几位？"],
      ["B", "两位。我们坐窗户旁边，可以吗？"],
      ["A", "可以，请坐。这是菜单。"],
      ["C", "小李，你想吃什么？"],
      ["B", "我想吃鱼。这儿的鱼很好吃。"],
      ["C", "我不能吃鱼。我要一个鸡蛋汤。"],
      ["B", "那再要一个牛肉吧。张老师，您喜欢吃牛肉吗？"],
      ["C", "喜欢。别要米饭了，我们要面条。"],
      ["A", "好的。一个鱼、一个牛肉、一个鸡蛋汤、两碗面条。"],
      ["B", "对。还要两杯茶。"],
      ["A", "不好意思，今天没有茶了，有果汁。"],
      ["C", "那就两杯果汁吧。"]
    ],
    notes: [
      ["窗户", "chuānghu", "window"],
      ["旁边", "pángbiān", "beside"],
      ["菜单", "càidān", "menu"],
      ["鸡蛋汤", "jīdàn tāng", "egg soup"],
      ["面条", "miàntiáo", "noodles"],
      ["果汁", "guǒzhī", "juice"]
    ],
    questions: [
      { q: "Who wants to eat fish?", options: ["Teacher Zhang", "The waiter", "Xiao Li", "Both of them"], answer: 2, explain: "小李 says “我想吃鱼。这儿的鱼很好吃”." },
      { q: "Why does Teacher Zhang order egg soup?", options: ["He can't eat fish", "He doesn't like beef", "Fish is too expensive", "The waiter suggests it"], answer: 0, explain: "张老师 says “我不能吃鱼。我要一个鸡蛋汤”." },
      { q: "What does Teacher Zhang want instead of rice?", options: ["Dumplings", "Bread", "Noodles", "More soup"], answer: 2, explain: "张老师 says “别要米饭了，我们要面条”." },
      { q: "What do they drink in the end?", options: ["Tea", "Coffee", "Water", "Juice"], answer: 3, explain: "小李 asks for tea, but the waiter says there is none left; 张老师 says “那就两杯果汁吧”." }
    ]
  },
  {
    id: "l2-voicemail-class",
    level: 2,
    title: "A message about tomorrow's class",
    zh: "关于明天上课的留言",
    kind: "voicemail",
    setting: "A voicemail left on David's phone by his classmate Wang Fang.",
    speakers: [
      { id: "A", name: "王芳", role: "classmate", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "喂，大卫，我是王芳。你现在不在家吧？"],
      ["A", "我们明天下午的汉语课不在三楼了。"],
      ["A", "老师说，课在五楼的五零二教室。"],
      ["A", "时间也变了，不是两点，是两点半。"],
      ["A", "对了，你借我的那本书，明天别忘了带来。"],
      ["A", "我晚上九点以后在家，你可以给我打电话。"],
      ["A", "我的手机号是一三九，八八六五，二零四七。"],
      ["A", "好，明天见！"]
    ],
    notes: [
      ["教室", "jiàoshì", "classroom"],
      ["变", "biàn", "to change"],
      ["借", "jiè", "to borrow; to lend"],
      ["别忘了", "bié wàng le", "don't forget"],
      ["以后", "yǐhòu", "after"]
    ],
    questions: [
      { q: "Where is tomorrow's class?", options: ["On the third floor", "Room 302", "Room 502", "Room 205"], answer: 2, explain: "王芳 says “课在五楼的五零二教室” — not on the third floor any more." },
      { q: "What time does the class start?", options: ["2:00", "2:30", "3:00", "9:00"], answer: 1, explain: "王芳 corrects the time: “不是两点，是两点半”." },
      { q: "What should David bring tomorrow?", options: ["The book he borrowed from her", "His phone", "His homework", "A dictionary"], answer: 0, explain: "王芳 says “你借我的那本书，明天别忘了带来”." },
      { q: "When can David call her?", options: ["Before 9 p.m. tonight", "Tomorrow afternoon", "Any time this evening", "After 9 p.m. tonight"], answer: 3, explain: "王芳 says “我晚上九点以后在家”." }
    ]
  },
  {
    id: "l2-weekend-plan",
    level: 2,
    title: "Cinema or park?",
    zh: "看电影还是去公园？",
    kind: "phone",
    setting: "Two friends make plans for Saturday on the phone.",
    speakers: [
      { id: "A", name: "张明", role: "friend", gender: "m", age: "young" },
      { id: "B", name: "王丽", role: "friend", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "喂，王丽，明天是星期六，我们去看电影吧？"],
      ["B", "看电影？我上个星期刚看过。"],
      ["B", "明天天气很好，我们去公园走走吧。"],
      ["A", "公园？可是我听说明天下午有雨。"],
      ["B", "是吗？那上午去公园，下午去看电影，怎么样？"],
      ["A", "好啊！电影几点开始？"],
      ["B", "我看看……下午三点和四点半都有。"],
      ["A", "三点太早了，我们看四点半的吧。"],
      ["B", "好。那我们几点在公园门口见？"],
      ["A", "九点？"],
      ["B", "九点我还没起床呢！十点吧。"],
      ["A", "好的，明天十点见。"]
    ],
    notes: [
      ["电影", "diànyǐng", "film"],
      ["公园", "gōngyuán", "park"],
      ["听说", "tīngshuō", "to hear that"],
      ["门口", "ménkǒu", "entrance; doorway"],
      ["起床", "qǐchuáng", "to get up"]
    ],
    questions: [
      { q: "Who first wants to go to the cinema?", options: ["Wang Li", "Zhang Ming", "Both of them", "Neither of them"], answer: 1, explain: "张明 (the man) opens with “我们去看电影吧？”" },
      { q: "Why is the man unsure about the park?", options: ["He saw it last week", "It is too far", "He heard it will rain in the afternoon", "He has to work"], answer: 2, explain: "张明 says “我听说明天下午有雨”. “Saw it last week” is what 王丽 said about the film." },
      { q: "Which film showing will they see?", options: ["3:00", "9:00", "10:00", "4:30"], answer: 3, explain: "张明 says “三点太早了，我们看四点半的吧”." },
      { q: "When and where will they meet?", options: ["9:00 at the cinema", "10:00 at the park gate", "9:00 at the park gate", "10:00 at the cinema"], answer: 1, explain: "张明 suggests nine, but 王丽 says “九点我还没起床呢！十点吧” — at the park entrance." }
    ]
  },

  /* ───────────── Level 3 ───────────── */
  {
    id: "l3-train-ticket",
    level: 3,
    title: "Buying a train ticket",
    zh: "买火车票",
    kind: "dialogue",
    setting: "A ticket window at a railway station. An old man buys a ticket to Shanghai.",
    speakers: [
      { id: "A", name: "售票员", role: "ticket seller", gender: "f", age: "young" },
      { id: "B", name: "老人", role: "passenger", gender: "m", age: "old" }
    ],
    lines: [
      ["B", "你好，我买一张去上海的火车票。"],
      ["A", "您要哪天的？"],
      ["B", "明天上午的，越早越好。"],
      ["A", "明天上午七点二十有一趟，九点十分还有一趟。"],
      ["B", "七点二十太早了，我住得远，赶不上。"],
      ["B", "就买九点十分的吧。"],
      ["A", "好的。您要一等座还是二等座？"],
      ["B", "多少钱？"],
      ["A", "一等座二百三，二等座一百四十五。"],
      ["B", "二等座吧。有靠窗的座位吗？"],
      ["A", "靠窗的没有了，只有靠走廊的，可以吗？"],
      ["B", "可以。我这是老年卡，能便宜吗？"],
      ["A", "对不起，火车票不打折。"],
      ["A", "一共一百四十五，请给我您的身份证。"]
    ],
    notes: [
      ["趟", "tàng", "measure word for trips/trains"],
      ["赶不上", "gǎn bu shàng", "can't make it in time"],
      ["一等座", "yīděng zuò", "first-class seat"],
      ["靠窗", "kào chuāng", "by the window"],
      ["走廊", "zǒuláng", "aisle; corridor"],
      ["打折", "dǎzhé", "to give a discount"],
      ["身份证", "shēnfènzhèng", "ID card"]
    ],
    questions: [
      { q: "Which train does the man buy a ticket for?", options: ["7:20 today", "7:20 tomorrow", "9:10 tomorrow", "9:10 today"], answer: 2, explain: "The old man says “就买九点十分的吧” for tomorrow morning." },
      { q: "Why doesn't he take the earlier train?", options: ["It is sold out", "He lives far away and can't get there in time", "It is too expensive", "It has no window seats"], answer: 1, explain: "The old man says “七点二十太早了，我住得远，赶不上”." },
      { q: "What seat does he get?", options: ["First class, by the window", "Second class, aisle", "Second class, by the window", "First class, aisle"], answer: 1, explain: "He chooses “二等座”, and the seller says “靠窗的没有了，只有靠走廊的”." },
      { q: "What does the ticket seller say about his senior card?", options: ["Train tickets have no discount", "He gets half price", "He gets 10% off", "It only works for first class"], answer: 0, explain: "The ticket seller says “对不起，火车票不打折”." }
    ]
  },
  {
    id: "l3-station-delay",
    level: 3,
    title: "A delayed train",
    zh: "列车晚点",
    kind: "announcement",
    setting: "A loudspeaker announcement in a railway station waiting hall.",
    speakers: [
      { id: "A", name: "广播", role: "station announcer", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "各位旅客请注意，各位旅客请注意。"],
      ["A", "开往北京西的G六零二次列车晚点了。"],
      ["A", "原来九点四十五分到站，现在预计晚点四十分钟。"],
      ["A", "到站时间为十点二十五分。"],
      ["A", "检票口由三号改为七号，请您注意。"],
      ["A", "不是三号检票口，是七号检票口。"],
      ["A", "请乘坐G六零二次列车的旅客在七号检票口等候。"],
      ["A", "车站二楼有餐厅和休息室，需要帮助的旅客可以到服务台。"],
      ["A", "因为天气原因，给您带来不便，我们非常抱歉。"]
    ],
    notes: [
      ["旅客", "lǚkè", "passenger; traveller"],
      ["列车", "lièchē", "train"],
      ["晚点", "wǎndiǎn", "to be late (of trains, flights)"],
      ["检票口", "jiǎnpiàokǒu", "ticket gate"],
      ["等候", "děnghòu", "to wait"],
      ["抱歉", "bàoqiàn", "sorry"]
    ],
    questions: [
      { q: "Where is train G602 going?", options: ["Shanghai", "Beijing West", "Xi'an", "Nanjing"], answer: 1, explain: "“开往北京西的G六零二次列车” — bound for Beijing West." },
      { q: "How late is the train?", options: ["25 minutes", "45 minutes", "40 minutes", "10 minutes"], answer: 2, explain: "“预计晚点四十分钟”: 9:45 becomes 10:25." },
      { q: "Which gate should passengers go to?", options: ["Gate 3", "Gate 2", "Gate 6", "Gate 7"], answer: 3, explain: "“不是三号检票口，是七号检票口” — gate 3 was the old gate." },
      { q: "Why is the train late?", options: ["The weather", "An engine problem", "Too many passengers", "The reason is not given"], answer: 0, explain: "The announcement ends “因为天气原因……我们非常抱歉”." }
    ]
  },
  {
    id: "l3-lost-bag",
    level: 3,
    title: "A bag left on the metro",
    zh: "包丢在地铁上了",
    kind: "dialogue",
    setting: "A metro service desk. A woman and her young son report a lost bag.",
    speakers: [
      { id: "A", name: "工作人员", role: "metro staff", gender: "m", age: "adult" },
      { id: "B", name: "刘女士", role: "passenger", gender: "f", age: "young" },
      { id: "C", name: "儿子", role: "her son", gender: "m", age: "child" }
    ],
    lines: [
      ["B", "您好，我的包丢了，可能丢在地铁上了。"],
      ["A", "别着急。您是什么时候下车的？"],
      ["B", "大概二十分钟以前，在人民广场站下的车。"],
      ["C", "妈妈，不对，我们是在前一站下的车！"],
      ["B", "哦，对，是在南京路站。"],
      ["A", "您的包是什么样子的？"],
      ["B", "黑色的，不太大，里面有钱包和一把伞。"],
      ["C", "还有我的游戏机！"],
      ["A", "钱包里有什么重要的东西吗？"],
      ["B", "有身份证、银行卡，还有三百多块钱。"],
      ["A", "刚才有人送来一个黑包，我拿给您看看。"],
      ["B", "啊，就是这个！太谢谢您了！"],
      ["C", "我的游戏机也在！"],
      ["A", "不客气。请在这儿写一下您的名字和电话。"]
    ],
    notes: [
      ["丢", "diū", "to lose"],
      ["着急", "zháojí", "worried; anxious"],
      ["广场", "guǎngchǎng", "square; plaza"],
      ["钱包", "qiánbāo", "wallet"],
      ["伞", "sǎn", "umbrella"],
      ["游戏机", "yóuxìjī", "game console"]
    ],
    questions: [
      { q: "Who corrects the name of the station?", options: ["The staff member", "Ms Liu", "The boy", "Nobody"], answer: 2, explain: "The boy says “妈妈，不对，我们是在前一站下的车！”" },
      { q: "At which station did they get off?", options: ["People's Square", "Nanjing Road", "The stop after People's Square", "They don't remember"], answer: 1, explain: "After her son corrects her, 刘女士 says “是在南京路站” — not 人民广场." },
      { q: "Who mentions the game console?", options: ["The boy", "Ms Liu", "The staff member", "Ms Liu and the staff member"], answer: 0, explain: "The boy adds “还有我的游戏机！”" },
      { q: "What does the staff member ask her to do at the end?", options: ["Pay a fee", "Show her ID card", "Write her name and phone number", "Come back tomorrow"], answer: 2, explain: "The staff member says “请在这儿写一下您的名字和电话”." }
    ]
  },

  /* ───────────── Level 4 ───────────── */
  {
    id: "l4-doctor",
    level: 4,
    title: "At the doctor's",
    zh: "看病",
    kind: "dialogue",
    setting: "A clinic. A young woman sees a doctor; her mother has come with her.",
    speakers: [
      { id: "A", name: "医生", role: "doctor", gender: "m", age: "adult" },
      { id: "B", name: "小周", role: "patient", gender: "f", age: "young" },
      { id: "C", name: "周妈妈", role: "patient's mother", gender: "f", age: "old" }
    ],
    lines: [
      ["A", "请坐。哪儿不舒服？"],
      ["B", "医生，我这两天一直咳嗽，嗓子也疼。"],
      ["C", "她昨天晚上还发烧了，三十八度五。"],
      ["B", "妈，没那么高，是三十七度八。"],
      ["A", "现在量一下吧……三十七度六，有一点儿发烧。"],
      ["A", "你最近睡得怎么样？"],
      ["B", "不太好。最近工作特别忙，每天都加班到十一点。"],
      ["C", "我跟她说了好几次，她就是不听。"],
      ["A", "你妈妈说得对，身体比工作重要。"],
      ["A", "你这是感冒，不太严重，不用打针。"],
      ["A", "我给你开点儿药，一天三次，饭后吃。"],
      ["B", "我明天还有一个重要的会，能去上班吗？"],
      ["A", "最好在家休息两天，多喝水。"],
      ["C", "听见了吧？明天的会让同事替你去。"],
      ["B", "好吧，我一会儿给经理打个电话。"]
    ],
    notes: [
      ["咳嗽", "késou", "to cough"],
      ["嗓子", "sǎngzi", "throat"],
      ["发烧", "fāshāo", "to have a fever"],
      ["量", "liáng", "to measure"],
      ["加班", "jiābān", "to work overtime"],
      ["打针", "dǎzhēn", "to get an injection"],
      ["替", "tì", "to stand in for"]
    ],
    questions: [
      { q: "谁说小周昨天晚上发烧到三十八度五？", options: ["医生", "小周自己", "小周的妈妈", "小周的经理"], answer: 2, explain: "周妈妈说：“她昨天晚上还发烧了，三十八度五。”小周自己说是三十七度八。" },
      { q: "医生给小周量的体温是多少？", options: ["三十七度八", "三十七度六", "三十八度五", "三十六度八"], answer: 1, explain: "医生说：“三十七度六，有一点儿发烧。”" },
      { q: "医生同意谁的看法？", options: ["小周的：工作比身体重要", "小周的：明天可以去开会", "两个人的都不同意", "妈妈的：身体比工作重要"], answer: 3, explain: "医生说：“你妈妈说得对，身体比工作重要。”" },
      { q: "小周最后打算怎么办？", options: ["给经理打电话", "明天去开会", "去打针", "让妈妈去开会"], answer: 0, explain: "妈妈让同事替她开会，小周说：“好吧，我一会儿给经理打个电话。”" }
    ]
  },
  {
    id: "l4-renting",
    level: 4,
    title: "Viewing a flat",
    zh: "看房子",
    kind: "dialogue",
    setting: "An empty flat. A letting agent shows it to a woman who wants to rent.",
    speakers: [
      { id: "A", name: "小马", role: "letting agent", gender: "m", age: "young" },
      { id: "B", name: "林小姐", role: "prospective tenant", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "林小姐，这就是我电话里说的那套房子，您看看。"],
      ["B", "房子挺干净的，客厅也很大。"],
      ["B", "不过离地铁站有点儿远吧？"],
      ["A", "不远，走路只要十分钟。"],
      ["B", "十分钟？我刚才走过来用了快二十分钟。"],
      ["A", "哦，您是从北门过来的，走南门近多了。"],
      ["B", "房租是每个月四千五吗？"],
      ["A", "不是四千五，是四千八，包括物业费。"],
      ["B", "比你在电话里说的贵了三百啊。"],
      ["A", "价格是房东定的。不过家具和电器都是新的。"],
      ["B", "押金怎么付？"],
      ["A", "押一付三，就是一次先付四个月的钱。"],
      ["B", "我一下子拿不出那么多钱。押一付一可以吗？"],
      ["A", "我跟房东商量一下，明天给您回电话。"],
      ["B", "好。另外，可以养猫吗？"],
      ["A", "这个房东说过，不能养宠物。"],
      ["B", "那就有点儿麻烦了，我再考虑考虑吧。"]
    ],
    notes: [
      ["房租", "fángzū", "rent"],
      ["物业费", "wùyèfèi", "property management fee"],
      ["房东", "fángdōng", "landlord"],
      ["押金", "yājīn", "deposit"],
      ["商量", "shāngliang", "to discuss"],
      ["宠物", "chǒngwù", "pet"],
      ["考虑", "kǎolǜ", "to consider"]
    ],
    questions: [
      { q: "谁说从这里走到地铁站只要十分钟？", options: ["林小姐", "房东", "中介小马", "林小姐的朋友"], answer: 2, explain: "中介小马说：“不远，走路只要十分钟。”林小姐说她走了快二十分钟。" },
      { q: "房租每个月多少钱？", options: ["四千五", "四千八", "四千二", "五千"], answer: 1, explain: "小马纠正说：“不是四千五，是四千八，包括物业费。”" },
      { q: "林小姐最后为什么说“再考虑考虑”？", options: ["房子不干净", "家具太旧", "客厅太小", "房东不让养宠物"], answer: 3, explain: "她问能不能养猫，小马说：“不能养宠物。”她说：“那就有点儿麻烦了。”" },
      { q: "关于押金，下面哪一项是对的？", options: ["林小姐希望押一付一", "小马已经同意押一付一", "林小姐要先付五个月的钱", "房东不要押金"], answer: 0, explain: "林小姐问：“押一付一可以吗？”小马说要跟房东商量，还没同意。" }
    ]
  },
  {
    id: "l4-holiday-family",
    level: 4,
    title: "Where to go for the National Day holiday",
    zh: "国庆节去哪儿？",
    kind: "dialogue",
    setting: "At home after dinner. A father, his teenage daughter and the grandmother discuss holiday plans.",
    speakers: [
      { id: "A", name: "爸爸", role: "father", gender: "m", age: "adult" },
      { id: "B", name: "奶奶", role: "grandmother", gender: "f", age: "old" },
      { id: "C", name: "小雨", role: "daughter", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "今年国庆节放七天假，我们全家出去旅游吧。"],
      ["C", "太好了！我想去海南，在海边游泳！"],
      ["A", "海南机票太贵了，国庆节要三千多一张。"],
      ["A", "我觉得开车去杭州不错，只要四个小时。"],
      ["C", "杭州去年不是去过了吗？多没意思啊。"],
      ["B", "你们去吧，我就不去了。"],
      ["A", "妈，为什么不去？一家人一起多好。"],
      ["B", "国庆节到处都是人，排队就要排半天。"],
      ["B", "再说我腿不好，走不了那么多路。"],
      ["C", "那我们晚几天去，人就少了。"],
      ["A", "不行，我只有国庆节有假。"],
      ["B", "要不这样，你们在家多陪我几天，我给你们包饺子。"],
      ["C", "奶奶，那我们去郊区的农家乐吧，开车一个小时就到。"],
      ["B", "这个主意好，又不远，空气也好。"],
      ["A", "行，就这么定了。海南等明年寒假再去。"],
      ["C", "说好了啊，明年一定去海南！"]
    ],
    notes: [
      ["国庆节", "Guóqìng Jié", "National Day"],
      ["放假", "fàngjià", "to have a holiday"],
      ["排队", "páiduì", "to queue"],
      ["陪", "péi", "to keep someone company"],
      ["郊区", "jiāoqū", "suburbs; outskirts"],
      ["农家乐", "nóngjiālè", "farm-stay / countryside guesthouse"],
      ["寒假", "hánjià", "winter vacation"]
    ],
    questions: [
      { q: "谁最想去海南？", options: ["爸爸", "奶奶", "小雨", "全家人"], answer: 2, explain: "小雨说：“我想去海南，在海边游泳！”" },
      { q: "爸爸为什么不想去海南？", options: ["去年去过了", "机票太贵", "奶奶腿不好", "开车要四个小时"], answer: 1, explain: "爸爸说：“海南机票太贵了，国庆节要三千多一张。”“去年去过了”是小雨说杭州的。" },
      { q: "奶奶一开始为什么不想去？", options: ["节日人太多，而且她腿不好", "她不喜欢杭州", "机票太贵", "她要在家包饺子"], answer: 0, explain: "奶奶说：“国庆节到处都是人……再说我腿不好。”" },
      { q: "最后他们决定国庆节去哪儿？", options: ["海南", "杭州", "哪儿也不去", "郊区的农家乐"], answer: 3, explain: "小雨建议去郊区的农家乐，奶奶说“这个主意好”，爸爸说“就这么定了”。" }
    ]
  },

  /* ───────────── Level 5 ───────────── */
  {
    id: "l5-job-interview",
    level: 5,
    title: "A job interview",
    zh: "面试",
    kind: "interview",
    setting: "An office. A manager interviews a young man for a marketing job.",
    speakers: [
      { id: "A", name: "张经理", role: "hiring manager", gender: "f", age: "adult" },
      { id: "B", name: "陈浩", role: "applicant", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "请坐。先简单介绍一下你自己吧。"],
      ["B", "好的。我叫陈浩，今年二十六岁，大学学的是市场营销。"],
      ["B", "毕业以后在一家广告公司工作了三年。"],
      ["A", "简历上写的是两年，是吗？"],
      ["B", "不好意思，简历是去年写的，到现在已经三年了。"],
      ["A", "明白了。那你为什么想离开现在的公司？"],
      ["B", "现在的公司规模比较小，发展机会有限。"],
      ["B", "我希望能在更大的平台上锻炼自己。"],
      ["A", "我们这个职位经常要出差，有时候一个月要出去两三次，你能接受吗？"],
      ["B", "没问题。我还没结婚，时间比较自由。"],
      ["A", "你对工资有什么要求？"],
      ["B", "我现在每个月八千，希望能达到一万左右。"],
      ["A", "我们这个职位试用期是三个月，试用期工资是八千五。"],
      ["A", "转正以后是一万二，另外还有奖金。"],
      ["B", "这比我想的还好。请问我什么时候能知道结果？"],
      ["A", "我们下周三以前会给你打电话。"],
      ["A", "对了，你有什么问题想问我们吗？"],
      ["B", "我想了解一下，公司有没有培训的机会？"],
      ["A", "有，新员工入职第一个月都有培训。"]
    ],
    notes: [
      ["市场营销", "shìchǎng yíngxiāo", "marketing"],
      ["简历", "jiǎnlì", "CV; résumé"],
      ["规模", "guīmó", "scale; size"],
      ["出差", "chūchāi", "to go on a business trip"],
      ["试用期", "shìyòngqī", "probation period"],
      ["转正", "zhuǎnzhèng", "to become a permanent employee"],
      ["奖金", "jiǎngjīn", "bonus"],
      ["培训", "péixùn", "training"]
    ],
    questions: [
      { q: "陈浩在广告公司工作了多长时间？", options: ["两年", "三年", "一年半", "一年"], answer: 1, explain: "张经理说简历上写的是两年，陈浩解释：“简历是去年写的，到现在已经三年了。”" },
      { q: "陈浩为什么想换工作？", options: ["工资太低", "经常出差太累", "现在的公司小，发展机会有限", "他快结婚了"], answer: 2, explain: "陈浩说：“现在的公司规模比较小，发展机会有限。”" },
      { q: "试用期的工资是多少？", options: ["八千", "一万", "一万二", "八千五"], answer: 3, explain: "张经理说：“试用期工资是八千五。”八千是陈浩现在的工资，一万二是转正以后的。" },
      { q: "根据对话，下面哪一项是对的？", options: ["陈浩的简历上的工作时间没有更新", "陈浩不愿意出差", "陈浩下周三开始上班", "公司没有培训"], answer: 0, explain: "陈浩说“简历是去年写的”，所以上面还是两年。他接受出差；下周三以前只是通知结果。" }
    ]
  },
  {
    id: "l5-weather-report",
    level: 5,
    title: "Evening weather report",
    zh: "天气预报",
    kind: "news",
    setting: "A radio weather bulletin on a city station.",
    speakers: [
      { id: "A", name: "播音员", role: "radio announcer", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "各位听众，晚上好，下面是今天的天气预报。"],
      ["A", "受冷空气影响，从明天开始，本市将出现大风降温天气。"],
      ["A", "明天白天多云转阴，最高气温十二度，比今天低了八度左右。"],
      ["A", "夜间到后天有中到大雨，局部地区可能有雷电。"],
      ["A", "请市民出门带好雨具，注意防寒保暖。"],
      ["A", "另外，受大雨影响，原定于后天举行的城市马拉松比赛将推迟一周举行。"],
      ["A", "已经报名的选手不需要重新报名，具体时间请关注官方网站。"],
      ["A", "交通部门提醒，雨天路滑，开车的朋友请减速慢行。"],
      ["A", "预计这次降温天气将持续三到四天，周末气温会慢慢回升。"],
      ["A", "以上是今天的天气预报，感谢收听。"]
    ],
    notes: [
      ["冷空气", "lěng kōngqì", "cold air mass"],
      ["降温", "jiàngwēn", "drop in temperature"],
      ["局部", "júbù", "local; in some areas"],
      ["雷电", "léidiàn", "thunder and lightning"],
      ["推迟", "tuīchí", "to postpone"],
      ["选手", "xuǎnshǒu", "competitor; athlete"],
      ["回升", "huíshēng", "to rise again"]
    ],
    questions: [
      { q: "明天的最高气温大约是多少？", options: ["二十度", "八度", "十二度", "四度"], answer: 2, explain: "“明天白天……最高气温十二度，比今天低了八度左右。”" },
      { q: "城市马拉松比赛怎么了？", options: ["取消了", "推迟一周", "提前了一天", "改到这个周末"], answer: 1, explain: "“原定于后天举行的城市马拉松比赛将推迟一周举行。”" },
      { q: "已经报名的选手需要做什么？", options: ["重新报名", "去官网退钱", "明天去体育场", "不需要重新报名"], answer: 3, explain: "“已经报名的选手不需要重新报名。”" },
      { q: "这次降温大概会持续多久？", options: ["三到四天", "一个星期", "两天", "一个月"], answer: 0, explain: "“预计这次降温天气将持续三到四天，周末气温会慢慢回升。”" }
    ]
  },
  {
    id: "l5-reschedule-meeting",
    level: 5,
    title: "Moving a meeting",
    zh: "改约时间",
    kind: "phone",
    setting: "A company assistant phones a client to change the date of a contract signing.",
    speakers: [
      { id: "A", name: "小陈", role: "assistant at Tianhua Co.", gender: "f", age: "young" },
      { id: "B", name: "赵经理", role: "client", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "喂，赵经理您好，我是天华公司的小陈。"],
      ["B", "小陈你好，有什么事吗？"],
      ["A", "是这样的，我们原来约的是周四上午十点见面，对吧？"],
      ["B", "对，在你们公司签合同。"],
      ["A", "真不好意思，我们王总周四临时要去广州出差。"],
      ["A", "所以想问问您，能不能把时间改一下？"],
      ["B", "改到什么时候？"],
      ["A", "王总周五下午就回来了，您看周五下午三点可以吗？"],
      ["B", "周五下午我要去机场接人，恐怕不行。"],
      ["B", "下周一呢？"],
      ["A", "下周一上午王总要开会，下午两点以后都可以。"],
      ["B", "那就下周一下午三点吧。"],
      ["A", "好的，下周一下午三点。地点还是在我们公司吗？"],
      ["B", "这次换个地方吧，你们来我们公司怎么样？"],
      ["B", "我把合同的修改意见也准备好，见面直接谈。"],
      ["A", "没问题。那我们下周一下午三点到您公司。"],
      ["A", "我一会儿把确认邮件发给您。"],
      ["B", "好，那就这样。"]
    ],
    notes: [
      ["约", "yuē", "to arrange (to meet)"],
      ["签合同", "qiān hétong", "to sign a contract"],
      ["临时", "línshí", "at short notice; temporary"],
      ["恐怕", "kǒngpà", "I'm afraid (that)"],
      ["修改", "xiūgǎi", "to revise"],
      ["确认", "quèrèn", "to confirm"]
    ],
    questions: [
      { q: "为什么要改见面时间？", options: ["赵经理要去机场接人", "王总要去广州出差", "小陈周四要开会", "合同还没准备好"], answer: 1, explain: "小陈说：“我们王总周四临时要去广州出差。”去机场接人是赵经理周五的安排。" },
      { q: "周五下午为什么不行？", options: ["王总还没回来", "小陈有别的会", "赵经理要去机场接人", "公司放假"], answer: 2, explain: "赵经理说：“周五下午我要去机场接人，恐怕不行。”" },
      { q: "最后约定的时间是什么时候？", options: ["周四上午十点", "周五下午三点", "下周一下午两点", "下周一下午三点"], answer: 3, explain: "小陈说下午两点以后都可以，赵经理选了：“那就下周一下午三点吧。”" },
      { q: "最后在哪儿见面？是谁提出的？", options: ["赵经理的公司，赵经理提出的", "天华公司，小陈提出的", "赵经理的公司，小陈提出的", "天华公司，王总提出的"], answer: 0, explain: "赵经理说：“这次换个地方吧，你们来我们公司怎么样？”" }
    ]
  },

  /* ───────────── Level 6 ───────────── */
  {
    id: "l6-wfh-debate",
    level: 6,
    title: "Is working from home a good idea?",
    zh: "在家办公，好不好？",
    kind: "debate",
    setting: "A radio talk show. The host invites a programmer and a company boss to debate remote work.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "m", age: "adult" },
      { id: "B", name: "赵琳", role: "programmer, works from home", gender: "f", age: "young" },
      { id: "C", name: "孙总", role: "company owner", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "今天我们聊一个很多人关心的话题：在家办公，到底好不好？"],
      ["A", "赵琳是一名程序员，已经在家工作两年了。孙总是一家公司的老板。"],
      ["A", "赵琳，你先说说吧。"],
      ["B", "嗯，对我来说，最大的好处就是省时间。"],
      ["B", "以前我每天上下班路上要花将近三个小时。"],
      ["B", "现在这些时间都能用来工作或者休息。"],
      ["C", "你说的也有道理，可是那个……效率怎么保证呢？"],
      ["C", "我们公司试过一个月，结果有的项目明显拖慢了。"],
      ["B", "那是因为管理方法没跟上。应该看结果，别光看打卡时间嘛。"],
      ["C", "对对对，看结果当然重要，但是团队之间的沟通呢？"],
      ["C", "很多好点子都是在茶水间聊天聊出来的，视频会议代替不了。"],
      ["B", "这一点我承认，我有时候也觉得挺孤独的。"],
      ["A", "那有没有折中的办法呢？"],
      ["B", "我们公司现在是一周来两天，在家三天，大家都挺满意的。"],
      ["C", "嗯，这个模式我倒是可以考虑。"],
      ["C", "不过新员工最好还是先在办公室待半年。"],
      ["B", "这个我同意，刚来的人确实需要有人带。"],
      ["A", "看来两位在某些方面还是能达成共识的。"],
      ["A", "感谢两位，也欢迎听众朋友在节目后留言，谈谈您的看法。"]
    ],
    notes: [
      ["效率", "xiàolǜ", "efficiency"],
      ["拖慢", "tuōmàn", "to slow down; to drag"],
      ["打卡", "dǎkǎ", "to clock in"],
      ["茶水间", "cháshuǐjiān", "office pantry"],
      ["孤独", "gūdú", "lonely"],
      ["折中", "zhézhōng", "compromise"],
      ["达成共识", "dáchéng gòngshí", "to reach a consensus"]
    ],
    questions: [
      { q: "赵琳认为在家办公最大的好处是什么？", options: ["工作效率更高", "节省上下班路上的时间", "不用打卡", "方便和同事沟通"], answer: 1, explain: "赵琳说：“最大的好处就是省时间。以前我每天上下班路上要花将近三个小时。”" },
      { q: "孙总为什么怀疑在家办公的效果？", options: ["他们公司试过，有的项目明显变慢了", "员工觉得孤独", "上下班时间太长", "新员工太多"], answer: 0, explain: "孙总说：“我们公司试过一个月，结果有的项目明显拖慢了。”觉得孤独的是赵琳。" },
      { q: "关于“茶水间聊天”，下面哪种说法正确？", options: ["是赵琳举的例子，说明在家办公好", "主持人认为它浪费时间", "是孙总举的例子，说明面对面沟通很重要", "两人都认为视频会议可以代替它"], answer: 2, explain: "孙总说：“很多好点子都是在茶水间聊天聊出来的，视频会议代替不了。”" },
      { q: "两位嘉宾最后在哪一点上看法一致？", options: ["每周应该在家办公三天", "打卡时间最重要", "视频会议可以代替面对面交流", "新员工应该先在办公室工作一段时间"], answer: 3, explain: "孙总说新员工最好先在办公室待半年，赵琳说：“这个我同意，刚来的人确实需要有人带。”" }
    ]
  },
  {
    id: "l6-back-home-startup",
    level: 6,
    title: "Coming home to sell tea",
    zh: "返乡卖茶的年轻人",
    kind: "interview",
    setting: "A radio reporter interviews a young man who left a city job to start a tea business in his home village.",
    speakers: [
      { id: "A", name: "记者", role: "reporter", gender: "f", age: "adult" },
      { id: "B", name: "吴先生", role: "entrepreneur", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "吴先生，听说你大学毕业后在深圳工作了五年，后来又回到了老家？"],
      ["B", "对，准确地说是五年半。前年春天回来的。"],
      ["A", "当时为什么做这个决定呢？很多人可能不理解。"],
      ["B", "嗯，一开始我父母也特别反对。"],
      ["B", "他们觉得好不容易走出去了，怎么又回来了。"],
      ["B", "其实主要是我发现，家乡的茶叶质量特别好，但一直卖不上价钱。"],
      ["A", "问题出在哪儿呢？"],
      ["B", "一个是包装太土，另一个是没有自己的品牌，只能便宜卖给收购商。"],
      ["A", "那你回来以后做了些什么？"],
      ["B", "我先注册了一个品牌，然后开始在网上直播卖茶。"],
      ["B", "刚开始的时候，直播间只有十几个人，其中一半还是我亲戚。"],
      ["A", "哈哈，那现在呢？"],
      ["B", "现在好的时候一场能有两三万人看，去年销售额差不多三百万。"],
      ["A", "这对村里有什么影响？"],
      ["B", "现在村里有四十多户跟我们合作，收入比以前翻了一番。"],
      ["B", "不少年轻人也愿意回来了，帮着拍视频、做客服。"],
      ["A", "最后，对想回乡创业的年轻人，你有什么建议？"],
      ["B", "别光看到别人成功。一定要先找准当地的特色，"],
      ["B", "而且要做好吃苦的准备。"]
    ],
    notes: [
      ["品牌", "pǐnpái", "brand"],
      ["包装", "bāozhuāng", "packaging"],
      ["收购商", "shōugòushāng", "wholesale buyer"],
      ["直播", "zhíbō", "livestream"],
      ["销售额", "xiāoshòu'é", "sales revenue"],
      ["翻了一番", "fān le yì fān", "doubled"],
      ["创业", "chuàngyè", "to start a business"]
    ],
    questions: [
      { q: "吴先生在深圳工作了多长时间？", options: ["五年", "两年", "五年半", "三年"], answer: 2, explain: "记者说五年，吴先生纠正：“准确地说是五年半。”" },
      { q: "吴先生的父母开始对他回乡是什么态度？", options: ["很支持", "特别反对", "无所谓", "很高兴"], answer: 1, explain: "吴先生说：“一开始我父母也特别反对。”" },
      { q: "吴先生认为家乡的茶叶卖不上价钱的原因是什么？", options: ["茶叶质量不好", "没人会做直播", "年轻人都走了", "包装太土，也没有自己的品牌"], answer: 3, explain: "吴先生说：“一个是包装太土，另一个是没有自己的品牌。”他还说质量特别好。" },
      { q: "记者为什么笑了？", options: ["吴先生说刚开始直播间只有十几个人，一半是亲戚", "吴先生的销售额很高", "吴先生的父母反对", "吴先生说包装太土"], answer: 0, explain: "吴先生说直播间“只有十几个人，其中一半还是我亲戚”，记者接着笑：“哈哈，那现在呢？”" }
    ]
  },

  /* ───────────── Level 7 (HSK 7–9) ───────────── */
  {
    id: "l7-dialect-radio",
    level: 7,
    title: "Can dialects survive?",
    zh: "方言还能传下去吗？",
    kind: "interview",
    setting: "A late-night radio talk show. The host talks with a linguistics professor and a young dialect video creator.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "f", age: "young" },
      { id: "B", name: "何教授", role: "linguist", gender: "m", age: "old" },
      { id: "C", name: "阿杰", role: "dialect video creator", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "欢迎收听《城市夜话》。今晚我们聊聊方言的传承问题。"],
      ["A", "演播室里有两位嘉宾：语言学家何教授，还有做方言短视频的博主阿杰。"],
      ["A", "何教授，先请您谈谈，方言的现状到底有多严峻？"],
      ["B", "嗯，这么说吧，根据我们的调查，城市里十岁以下的孩子，"],
      ["B", "能用方言完整交流的，不到百分之二十。"],
      ["B", "而在他们的祖父母那一代，这个比例超过百分之九十。"],
      ["A", "差距这么大。阿杰，你怎么看？"],
      ["C", "对对对，这个我有切身体会。我自己小时候在家也是说普通话。"],
      ["C", "方言是我上大学以后，跟奶奶视频的时候才重新捡起来的。"],
      ["A", "那你后来为什么想到要做方言视频？"],
      ["C", "那个……一开始纯粹是好玩儿，用方言给电影片段配音。"],
      ["C", "没想到很多在外地工作的老乡留言说，听着特别亲切，想家了。"],
      ["B", "这其实说明了一个问题：方言承载的不只是语音，还有情感和记忆。"],
      ["A", "不过也有人担心，过分强调方言，会不会影响推广普通话？"],
      ["B", "我认为这两者并不矛盾。普通话解决的是沟通问题，"],
      ["B", "方言保留的是文化的多样性，完全可以并存。"],
      ["C", "我稍微补充一点。光靠拍视频、搞活动，其实是治标不治本。"],
      ["C", "关键还是得有使用的场景，家里人愿不愿意跟孩子说。"],
      ["B", "你说的也有道理，政策和家庭，缺了哪一个都不行。"],
      ["A", "好，感谢两位嘉宾。听众朋友们，您家里还说方言吗？欢迎来电分享。"]
    ],
    notes: [
      ["传承", "chuánchéng", "to pass down (heritage)"],
      ["严峻", "yánjùn", "severe; grim"],
      ["切身体会", "qièshēn tǐhuì", "first-hand experience"],
      ["配音", "pèiyīn", "to dub"],
      ["承载", "chéngzài", "to carry; to bear"],
      ["并存", "bìngcún", "to coexist"],
      ["治标不治本", "zhì biāo bú zhì běn", "to treat the symptoms, not the root cause"]
    ],
    questions: [
      { q: "根据何教授的调查，城市里十岁以下能用方言完整交流的孩子占多少？", options: ["超过百分之九十", "不到百分之二十", "大约一半", "不到百分之十"], answer: 1, explain: "何教授说：“能用方言完整交流的，不到百分之二十。”超过百分之九十是祖父母那一代。" },
      { q: "阿杰是什么时候重新学会说方言的？", options: ["小时候在家里", "开始做视频以后", "上大学后跟奶奶视频的时候", "去外地工作以后"], answer: 2, explain: "阿杰说：“方言是我上大学以后，跟奶奶视频的时候才重新捡起来的。”" },
      { q: "关于方言和普通话的关系，何教授的观点是什么？", options: ["推广普通话一定会让方言消失", "应该优先保护方言", "方言会影响人们沟通", "两者并不矛盾，可以并存"], answer: 3, explain: "何教授说：“我认为这两者并不矛盾……完全可以并存。”" },
      { q: "阿杰认为传承方言的关键是什么？", options: ["要有真实的使用场景，比如家里人跟孩子说方言", "多拍方言短视频", "多举办方言活动", "在学校开方言课"], answer: 0, explain: "阿杰说光靠拍视频、搞活动是“治标不治本”，“关键还是得有使用的场景，家里人愿不愿意跟孩子说”。" }
    ]
  }
];

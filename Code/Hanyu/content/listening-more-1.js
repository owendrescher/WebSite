/* More listening, HSK 1–3. */
window.HY_LISTENING = (window.HY_LISTENING || []).concat([
  /* ───────────── Level 1 ───────────── */
  {
    id: "l1-taxi",
    level: 1,
    title: "Taking a taxi",
    zh: "坐出租车",
    kind: "dialogue",
    setting: "In a taxi. A young woman tells the driver where she is going.",
    speakers: [
      { id: "A", name: "司机", role: "taxi driver", gender: "m", age: "adult" },
      { id: "B", name: "小林", role: "passenger", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "你好，去哪儿？"],
      ["B", "去北京大学。"],
      ["A", "北京大学东门还是西门？"],
      ["B", "东门……不对，不是东门，是西门。"],
      ["A", "好的。现在三点，三点半能到。"],
      ["B", "太好了，我四点有课。"],
      ["A", "到了。三十二块。"],
      ["B", "给你三十五块，不用找了。"]
    ],
    notes: [
      ["出租车", "chūzūchē", "taxi"],
      ["东门", "dōngmén", "east gate"],
      ["西门", "xīmén", "west gate"],
      ["到", "dào", "to arrive"],
      ["不用找了", "búyòng zhǎo le", "keep the change"]
    ],
    questions: [
      { q: "Which gate does the passenger want to go to?", options: ["The east gate", "The west gate", "The south gate", "The north gate"], answer: 1, explain: "小林 first says 东门, then corrects herself: “不对，不是东门，是西门”." },
      { q: "What time does the driver say they will arrive?", options: ["3:00", "4:00", "3:30", "3:20"], answer: 2, explain: "The driver says “现在三点，三点半能到”." },
      { q: "Who has a class at four o'clock?", options: ["The driver", "Both of them", "Neither of them", "The passenger"], answer: 3, explain: "小林 (the passenger) says “我四点有课”." },
      { q: "How much is the taxi fare?", options: ["32 yuan", "35 yuan", "30 yuan", "23 yuan"], answer: 0, explain: "The driver says “三十二块”. 35 is what 小林 hands him: “不用找了”." }
    ]
  },
  {
    id: "l1-new-classmate",
    level: 1,
    title: "Meeting a new classmate",
    zh: "认识新同学",
    kind: "dialogue",
    setting: "A primary-school classroom before lessons. A boy talks to a new girl in his class.",
    speakers: [
      { id: "A", name: "小东", role: "pupil", gender: "m", age: "child" },
      { id: "B", name: "安娜", role: "new pupil", gender: "f", age: "child" }
    ],
    lines: [
      ["A", "你好！你是新同学吗？"],
      ["B", "是。我叫安娜，我是美国人。"],
      ["A", "我叫小东。你几岁？"],
      ["B", "我九岁。你呢？"],
      ["A", "我也九岁……不，我十岁了！昨天是我的生日。"],
      ["B", "生日快乐！你家在哪儿？"],
      ["A", "我家在学校后面。你呢？"],
      ["B", "我家很远，我坐出租车来学校。"]
    ],
    notes: [
      ["新", "xīn", "new"],
      ["岁", "suì", "years old"],
      ["生日快乐", "shēngrì kuàilè", "happy birthday"],
      ["后面", "hòumiàn", "behind"],
      ["远", "yuǎn", "far"]
    ],
    questions: [
      { q: "Where is Anna from?", options: ["China", "England", "America", "Japan"], answer: 2, explain: "安娜 says “我是美国人”." },
      { q: "How old is Xiaodong?", options: ["10", "9", "8", "11"], answer: 0, explain: "小东 starts to say 九岁, then corrects himself: “不，我十岁了！” Nine is Anna's age." },
      { q: "Who lives behind the school?", options: ["Anna", "The teacher", "Both of them", "Xiaodong"], answer: 3, explain: "小东 says “我家在学校后面”. Anna lives far away." },
      { q: "How does Anna come to school?", options: ["She walks", "By taxi", "By bus", "Her father drives her"], answer: 1, explain: "安娜 says “我坐出租车来学校”." }
    ]
  },
  {
    id: "l1-clothes",
    level: 1,
    title: "Buying clothes",
    zh: "买衣服",
    kind: "dialogue",
    setting: "A clothes shop. A young man asks a shop assistant about a jacket.",
    speakers: [
      { id: "A", name: "售货员", role: "shop assistant", gender: "f", age: "adult" },
      { id: "B", name: "李文", role: "customer", gender: "m", age: "young" }
    ],
    lines: [
      ["B", "你好，这件衣服多少钱？"],
      ["A", "一百二十块。你要什么颜色的？"],
      ["B", "我要红色的。"],
      ["A", "红色的没有了，有白色的和黑色的。"],
      ["B", "那我要黑色的。你看，这件小不小？"],
      ["A", "你试试。"],
      ["B", "太小了，我要大一点儿的。"],
      ["A", "好，这件大。一百块，便宜一点儿给你。"]
    ],
    notes: [
      ["件", "jiàn", "measure word for clothes"],
      ["颜色", "yánsè", "colour"],
      ["红色", "hóngsè", "red"],
      ["试", "shì", "to try (on)"],
      ["便宜", "piányi", "cheap"]
    ],
    questions: [
      { q: "What colour does the man ask for first?", options: ["Black", "White", "Blue", "Red"], answer: 3, explain: "李文 says “我要红色的”, but the assistant says “红色的没有了”." },
      { q: "Which colour does he choose in the end?", options: ["Red", "Black", "White", "Yellow"], answer: 1, explain: "李文 says “那我要黑色的”." },
      { q: "What does the man say after trying it on?", options: ["It's too small", "It's too big", "It's too expensive", "He doesn't like the colour"], answer: 0, explain: "李文 says “太小了，我要大一点儿的”." },
      { q: "How much does the bigger one cost?", options: ["120 yuan", "20 yuan", "100 yuan", "110 yuan"], answer: 2, explain: "The shop assistant says “一百块，便宜一点儿给你”. 120 was her first price." }
    ]
  },
  {
    id: "l1-weather-clothes",
    level: 1,
    title: "Is it cold today?",
    zh: "今天冷不冷？",
    kind: "phone",
    setting: "A grandmother phones her grandson to ask about the weather.",
    speakers: [
      { id: "A", name: "奶奶", role: "grandmother", gender: "f", age: "old" },
      { id: "B", name: "小文", role: "grandson", gender: "m", age: "child" }
    ],
    lines: [
      ["A", "喂，小文，今天冷不冷？"],
      ["B", "不冷，奶奶。今天很热，三十度。"],
      ["A", "三十度？电视上说今天下雨。"],
      ["B", "下雨是明天，不是今天。"],
      ["A", "那明天你穿什么？"],
      ["B", "我穿新衣服，那件蓝色的。"],
      ["A", "好。明天你要带雨伞！"],
      ["B", "好的，奶奶。我爱你！"]
    ],
    notes: [
      ["冷", "lěng", "cold"],
      ["热", "rè", "hot"],
      ["度", "dù", "degree"],
      ["穿", "chuān", "to wear"],
      ["雨伞", "yǔsǎn", "umbrella"]
    ],
    questions: [
      { q: "What is the weather like today?", options: ["Hot", "Cold", "Rainy", "Windy"], answer: 0, explain: "小文 says “今天很热，三十度”." },
      { q: "Who thinks it will rain today?", options: ["Xiaowen", "Xiaowen's mother", "Nobody", "Grandma"], answer: 3, explain: "奶奶 says “电视上说今天下雨”; 小文 corrects her." },
      { q: "When will it rain?", options: ["Today", "This evening", "Tomorrow", "It won't rain"], answer: 2, explain: "小文 says “下雨是明天，不是今天”." },
      { q: "What does Grandma tell him to take tomorrow?", options: ["A coat", "An umbrella", "His new clothes", "A hat"], answer: 1, explain: "奶奶 says “明天你要带雨伞！” The blue clothes were 小文's own idea." }
    ]
  },
  {
    id: "l1-classroom-date",
    level: 1,
    title: "What's the date today?",
    zh: "今天几号？",
    kind: "dialogue",
    setting: "A primary-school classroom. The teacher talks to two pupils at the start of the lesson.",
    speakers: [
      { id: "A", name: "王老师", role: "teacher", gender: "f", age: "adult" },
      { id: "B", name: "明明", role: "pupil", gender: "m", age: "child" },
      { id: "C", name: "丽丽", role: "pupil", gender: "f", age: "child" }
    ],
    lines: [
      ["A", "同学们好！今天是几月几号？"],
      ["B", "老师，今天是九月十号。"],
      ["C", "不对，今天是九月十一号。"],
      ["A", "丽丽说得对。今天是十一号。"],
      ["A", "明明，你的书呢？"],
      ["B", "老师，对不起，我的书在家里。"],
      ["C", "明明，我们一起看我的书吧。"],
      ["A", "好。请看第八页。"]
    ],
    notes: [
      ["月", "yuè", "month"],
      ["号", "hào", "day of the month"],
      ["对不起", "duìbuqǐ", "sorry"],
      ["一起", "yìqǐ", "together"],
      ["页", "yè", "page"]
    ],
    questions: [
      { q: "What date does Mingming say it is?", options: ["September 11", "September 10", "October 10", "September 1"], answer: 1, explain: "明明 says “今天是九月十号”." },
      { q: "What is the real date?", options: ["September 10", "October 11", "September 1", "September 11"], answer: 3, explain: "丽丽 says “今天是九月十一号”, and 王老师 says “丽丽说得对”." },
      { q: "Who left his book at home?", options: ["Mingming", "Lili", "The teacher", "Nobody"], answer: 0, explain: "明明 says “对不起，我的书在家里”." },
      { q: "What does Lili offer to do?", options: ["Go home and get the book", "Give Mingming a new book", "Share her book with Mingming", "Tell the teacher the page"], answer: 2, explain: "丽丽 says “明明，我们一起看我的书吧”." }
    ]
  },
  {
    id: "l1-mom-birthday",
    level: 1,
    title: "A present for Mum",
    zh: "妈妈的生日",
    kind: "dialogue",
    setting: "At home. A brother and his little sister plan their mother's birthday; Grandma joins in.",
    speakers: [
      { id: "A", name: "哥哥", role: "older brother", gender: "m", age: "young" },
      { id: "B", name: "小雪", role: "little sister", gender: "f", age: "child" },
      { id: "C", name: "奶奶", role: "grandmother", gender: "f", age: "old" }
    ],
    lines: [
      ["B", "哥哥，星期六是妈妈的生日。"],
      ["A", "对。我们给妈妈买什么？"],
      ["B", "买一个大蛋糕！"],
      ["C", "不用买蛋糕，我给妈妈做。"],
      ["A", "谢谢奶奶！那我们买花吧。"],
      ["B", "好！我有五十块钱。"],
      ["A", "我有一百块。我们中午去买。"],
      ["C", "不是中午，下午去吧，中午我们吃饭。"]
    ],
    notes: [
      ["生日", "shēngrì", "birthday"],
      ["蛋糕", "dàngāo", "cake"],
      ["做", "zuò", "to make"],
      ["花", "huā", "flower"],
      ["中午", "zhōngwǔ", "noon"]
    ],
    questions: [
      { q: "Whose birthday is on Saturday?", options: ["Grandma's", "The brother's", "Mum's", "The little sister's"], answer: 2, explain: "小雪 says “星期六是妈妈的生日”." },
      { q: "Who wants to buy a big cake?", options: ["The little sister", "Grandma", "The brother", "Mum"], answer: 0, explain: "小雪 says “买一个大蛋糕！”" },
      { q: "Who will make the cake?", options: ["The little sister", "Grandma", "The brother", "A cake shop"], answer: 1, explain: "奶奶 says “不用买蛋糕，我给妈妈做”." },
      { q: "When will they go and buy flowers?", options: ["Saturday morning", "At noon", "In the evening", "In the afternoon"], answer: 3, explain: "哥哥 says 中午, but 奶奶 corrects: “不是中午，下午去吧”." }
    ]
  },
  {
    id: "l1-supermarket-ad",
    level: 1,
    title: "Today at the supermarket",
    zh: "超市广播",
    kind: "announcement",
    setting: "A loudspeaker announcement in a supermarket.",
    speakers: [
      { id: "A", name: "广播", role: "supermarket announcer", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "各位顾客，你们好！欢迎来大华超市。"],
      ["A", "今天下午，牛奶很便宜。"],
      ["A", "一瓶牛奶三块，不是五块，是三块。"],
      ["A", "鸡蛋十块钱一斤。"],
      ["A", "买两斤鸡蛋，送一瓶牛奶。"],
      ["A", "二楼有新衣服，九十九块一件。"],
      ["A", "超市晚上十点关门。"],
      ["A", "谢谢大家！"]
    ],
    notes: [
      ["顾客", "gùkè", "customer"],
      ["超市", "chāoshì", "supermarket"],
      ["瓶", "píng", "bottle"],
      ["送", "sòng", "to give (for free)"],
      ["关门", "guānmén", "to close"]
    ],
    questions: [
      { q: "How much is a bottle of milk this afternoon?", options: ["5 yuan", "10 yuan", "2 yuan", "3 yuan"], answer: 3, explain: "The announcer says “一瓶牛奶三块，不是五块，是三块”." },
      { q: "What do you get free if you buy two jin of eggs?", options: ["More eggs", "A jin of apples", "A bottle of milk", "A shirt"], answer: 2, explain: "The announcer says “买两斤鸡蛋，送一瓶牛奶”." },
      { q: "What is on the second floor?", options: ["Milk", "New clothes", "Eggs", "A restaurant"], answer: 1, explain: "The announcer says “二楼有新衣服，九十九块一件”." },
      { q: "When does the supermarket close?", options: ["10 p.m.", "9 p.m.", "10 a.m.", "12 noon"], answer: 0, explain: "The announcer says “超市晚上十点关门”." }
    ]
  },

  /* ───────────── Level 2 ───────────── */
  {
    id: "l2-directions",
    level: 2,
    title: "The way to the zoo",
    zh: "去动物园怎么走？",
    kind: "dialogue",
    setting: "A street corner. A young tourist asks an old man for directions.",
    speakers: [
      { id: "A", name: "玛丽", role: "tourist", gender: "f", age: "young" },
      { id: "B", name: "大爷", role: "old man", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "大爷，您好！请问，去动物园怎么走？"],
      ["B", "动物园？往前走，到第二个路口往左。"],
      ["A", "第二个路口往左，对吗？"],
      ["B", "哦，不对，不是往左，是往右。"],
      ["A", "远不远？走路要多长时间？"],
      ["B", "不太远，走路二十分钟吧。"],
      ["A", "有公共汽车吗？"],
      ["B", "有，坐八路车，三站就到。"],
      ["A", "车站在哪儿？"],
      ["B", "就在前面，那个银行旁边。"],
      ["A", "太谢谢您了！"],
      ["B", "不客气。动物园五点关门，你快去吧。"]
    ],
    notes: [
      ["大爷", "dàye", "uncle (polite for an old man)"],
      ["动物园", "dòngwùyuán", "zoo"],
      ["路口", "lùkǒu", "crossing; intersection"],
      ["往右", "wǎng yòu", "towards the right"],
      ["公共汽车", "gōnggòng qìchē", "bus"],
      ["银行", "yínháng", "bank"]
    ],
    questions: [
      { q: "Which way should she turn at the second crossing?", options: ["Left", "Right", "Straight on", "Back"], answer: 1, explain: "The old man corrects himself: “不对，不是往左，是往右”." },
      { q: "Who first says “turn left”?", options: ["The woman", "Both of them", "Nobody", "The old man"], answer: 3, explain: "大爷 first says “到第二个路口往左”, then corrects it to right. The woman only repeats it." },
      { q: "Which bus can she take?", options: ["No. 8", "No. 3", "No. 20", "No. 5"], answer: 0, explain: "大爷 says “坐八路车，三站就到”. Three is the number of stops." },
      { q: "Where is the bus stop?", options: ["In front of the zoo", "At the second crossing", "Next to the bank", "Behind the old man"], answer: 2, explain: "大爷 says “就在前面，那个银行旁边”." }
    ]
  },
  {
    id: "l2-borrow-dictionary",
    level: 2,
    title: "Borrowing a dictionary",
    zh: "借词典",
    kind: "phone",
    setting: "Two university students talk on the phone.",
    speakers: [
      { id: "A", name: "小王", role: "student", gender: "m", age: "young" },
      { id: "B", name: "李静", role: "classmate", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "李静，听说你有一本很好的汉语词典？"],
      ["B", "对，我有两本。你想借吗？"],
      ["A", "想借。我下个星期有考试。"],
      ["B", "可以。你什么时候还给我？"],
      ["A", "星期五还你，好吗？"],
      ["B", "星期五我要用。你星期四还吧。"],
      ["A", "好，星期四。你现在在宿舍吗？"],
      ["B", "不在，我在图书馆。你来三楼找我吧。"],
      ["A", "三楼？图书馆三楼人太多了。"],
      ["B", "那我们在图书馆门口见，十分钟以后。"],
      ["A", "好的，谢谢你！我请你喝咖啡。"]
    ],
    notes: [
      ["词典", "cídiǎn", "dictionary"],
      ["借", "jiè", "to borrow; to lend"],
      ["还", "huán", "to give back"],
      ["宿舍", "sùshè", "dormitory"],
      ["图书馆", "túshūguǎn", "library"],
      ["请", "qǐng", "to treat (someone)"]
    ],
    questions: [
      { q: "Why does the man want to borrow the dictionary?", options: ["He has an exam next week", "He lost his own", "It's for a friend", "His teacher told him to"], answer: 0, explain: "小王 says “我下个星期有考试”." },
      { q: "When will he give it back?", options: ["Friday", "Next week", "Thursday", "Saturday"], answer: 2, explain: "小王 offers Friday, but 李静 says “星期五我要用。你星期四还吧”." },
      { q: "Where will they meet?", options: ["On the library's third floor", "In her dormitory", "In a café", "At the library entrance"], answer: 3, explain: "小王 says the third floor is too crowded, so 李静 says “那我们在图书馆门口见”." },
      { q: "Who will pay for coffee?", options: ["Li Jing", "Xiao Wang", "They each pay", "Nobody"], answer: 1, explain: "小王 says “谢谢你！我请你喝咖啡”." }
    ]
  },
  {
    id: "l2-takeout",
    level: 2,
    title: "Ordering takeout",
    zh: "点外卖",
    kind: "phone",
    setting: "A woman phones a small restaurant to order food to her home.",
    speakers: [
      { id: "A", name: "店员", role: "restaurant worker", gender: "m", age: "young" },
      { id: "B", name: "陈太太", role: "customer", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "喂，您好，这里是好味道饭馆。"],
      ["B", "你好，我要点外卖。"],
      ["A", "好的，您要什么？"],
      ["B", "两碗牛肉面，一个鸡蛋汤。"],
      ["A", "对不起，牛肉面今天没有了。"],
      ["B", "那要两碗鸡肉面吧。"],
      ["A", "好。一共四十八块。您家在哪儿？"],
      ["B", "我家在花园小区，八号楼六零三。"],
      ["A", "八号楼六零三。三十分钟送到。"],
      ["B", "三十分钟？太慢了，我们六点要出门。"],
      ["A", "那我们二十分钟送到，可以吗？"],
      ["B", "可以，谢谢！"]
    ],
    notes: [
      ["外卖", "wàimài", "takeout; delivery food"],
      ["碗", "wǎn", "bowl"],
      ["牛肉面", "niúròu miàn", "beef noodles"],
      ["小区", "xiǎoqū", "housing estate"],
      ["送", "sòng", "to deliver"],
      ["出门", "chūmén", "to go out"]
    ],
    questions: [
      { q: "What does the woman order first?", options: ["Two chicken noodles", "Only egg soup", "Two beef noodles and an egg soup", "Fried rice"], answer: 2, explain: "陈太太 says “两碗牛肉面，一个鸡蛋汤”." },
      { q: "Why does she change her order?", options: ["Beef is too expensive", "There are no beef noodles left today", "She doesn't like beef", "Her son wants chicken"], answer: 1, explain: "The restaurant worker says “牛肉面今天没有了”." },
      { q: "What is her address?", options: ["Building 6, Room 803", "Building 3, Room 608", "Building 48, Room 6", "Building 8, Room 603"], answer: 3, explain: "陈太太 says “八号楼六零三”." },
      { q: "How long will the delivery take in the end?", options: ["20 minutes", "30 minutes", "48 minutes", "6 minutes"], answer: 0, explain: "The worker first says 三十分钟; 陈太太 says it's too slow, so he says “那我们二十分钟送到”." }
    ]
  },
  {
    id: "l2-lost-phone",
    level: 2,
    title: "A lost phone",
    zh: "手机丢了",
    kind: "dialogue",
    setting: "The service desk of a shopping centre. A young man asks about his phone.",
    speakers: [
      { id: "A", name: "张小东", role: "shopper", gender: "m", age: "young" },
      { id: "B", name: "工作人员", role: "service desk staff", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "您好，我的手机丢了。"],
      ["B", "别着急。什么时候丢的？"],
      ["A", "一个小时以前，在二楼的咖啡店。"],
      ["B", "你的手机是什么颜色的？"],
      ["A", "白色的……不对，我上个月买了新的，是黑色的。"],
      ["B", "我们这儿有两个黑色的手机。"],
      ["A", "我的手机后面有一只小猫。"],
      ["B", "是这个吗？"],
      ["A", "对，就是它！太好了！"],
      ["B", "请你打开手机，给我看看。"],
      ["A", "好的。你看，这是我和我妈妈的照片。"],
      ["B", "好，你可以拿走了。下次小心点儿。"]
    ],
    notes: [
      ["丢", "diū", "to lose"],
      ["着急", "zháojí", "worried"],
      ["只", "zhī", "measure word for animals"],
      ["照片", "zhàopiàn", "photo"],
      ["小心", "xiǎoxīn", "careful"]
    ],
    questions: [
      { q: "Where did he lose his phone?", options: ["In a restaurant on the third floor", "On the bus", "In a bookshop", "In a café on the second floor"], answer: 3, explain: "张小东 says “在二楼的咖啡店”." },
      { q: "What colour is his phone?", options: ["Black", "White", "Red", "Blue"], answer: 0, explain: "张小东 says 白色的, then corrects: “不对，我上个月买了新的，是黑色的”." },
      { q: "What is on the back of his phone?", options: ["A little dog", "His name", "A little cat", "A photo of his mother"], answer: 2, explain: "张小东 says “我的手机后面有一只小猫”. The photo with his mother is on the screen." },
      { q: "Who says “be more careful next time”?", options: ["Zhang Xiaodong", "The service desk worker", "His mother", "A café worker"], answer: 1, explain: "The worker says “你可以拿走了。下次小心点儿”." }
    ]
  },
  {
    id: "l2-hospital-desk",
    level: 2,
    title: "At the hospital front desk",
    zh: "在医院挂号",
    kind: "dialogue",
    setting: "A hospital registration desk. A father brings his young son to see a doctor.",
    speakers: [
      { id: "A", name: "护士", role: "nurse", gender: "f", age: "young" },
      { id: "B", name: "爸爸", role: "father", gender: "m", age: "adult" },
      { id: "C", name: "乐乐", role: "son", gender: "m", age: "child" }
    ],
    lines: [
      ["A", "您好，挂号吗？"],
      ["B", "对。我儿子不舒服，我们看儿科。"],
      ["A", "孩子几岁了？"],
      ["B", "六岁。"],
      ["C", "爸爸，我七岁了！"],
      ["B", "哦，对，七岁了。"],
      ["A", "哪儿不舒服？"],
      ["C", "我肚子疼，昨天晚上就疼。"],
      ["A", "好。请去三楼，三零五房间。"],
      ["B", "三楼？电梯在哪儿？"],
      ["A", "电梯在左边。挂号费二十块。"],
      ["C", "爸爸，看完病我能吃冰激凌吗？"]
    ],
    notes: [
      ["挂号", "guàhào", "to register (at a hospital)"],
      ["儿科", "érkē", "paediatrics"],
      ["舒服", "shūfu", "comfortable; well"],
      ["肚子", "dùzi", "belly; stomach"],
      ["电梯", "diàntī", "lift; elevator"],
      ["冰激凌", "bīngjīlíng", "ice cream"]
    ],
    questions: [
      { q: "How old is the boy?", options: ["6", "7", "8", "5"], answer: 1, explain: "The father says 六岁, but 乐乐 corrects him: “爸爸，我七岁了！”" },
      { q: "Who says the boy is six?", options: ["The nurse", "The boy", "The doctor", "The father"], answer: 3, explain: "When the nurse asks his age, 爸爸 answers “六岁”." },
      { q: "What is wrong with the boy?", options: ["His stomach hurts", "He has a headache", "He has a fever", "He has a cough"], answer: 0, explain: "乐乐 says “我肚子疼，昨天晚上就疼”." },
      { q: "Where should they go?", options: ["Room 503 on the fifth floor", "Room 3 on the first floor", "Room 305 on the third floor", "Room 350 on the third floor"], answer: 2, explain: "The nurse says “请去三楼，三零五房间”." }
    ]
  },
  {
    id: "l2-new-shoes",
    level: 2,
    title: "New shoes",
    zh: "买鞋",
    kind: "dialogue",
    setting: "A shoe shop. A mother buys sports shoes for her daughter.",
    speakers: [
      { id: "A", name: "店员", role: "shop assistant", gender: "m", age: "young" },
      { id: "B", name: "妈妈", role: "mother", gender: "f", age: "adult" },
      { id: "C", name: "婷婷", role: "daughter", gender: "f", age: "child" }
    ],
    lines: [
      ["A", "欢迎光临！你们想看什么？"],
      ["B", "我想给女儿买一双运动鞋。"],
      ["C", "妈妈，我喜欢那双黄色的！"],
      ["A", "小朋友，你穿多大的？"],
      ["B", "她穿三十二号的。"],
      ["C", "妈妈，那双太小了，我现在穿三十三号。"],
      ["A", "好，这是三十三号的，你试试。"],
      ["C", "正好！妈妈，我们买吧。"],
      ["B", "多少钱？"],
      ["A", "三百二十块。"],
      ["B", "太贵了，三百块可以吗？"],
      ["A", "好吧，三百块。再送你们一双袜子。"]
    ],
    notes: [
      ["双", "shuāng", "pair"],
      ["运动鞋", "yùndòngxié", "sports shoes; trainers"],
      ["号", "hào", "size (number)"],
      ["正好", "zhènghǎo", "just right"],
      ["贵", "guì", "expensive"],
      ["袜子", "wàzi", "socks"]
    ],
    questions: [
      { q: "Which shoes does the girl like?", options: ["The red ones", "The black ones", "The yellow ones", "The white ones"], answer: 2, explain: "婷婷 says “妈妈，我喜欢那双黄色的！”" },
      { q: "What size does the girl wear now?", options: ["33", "32", "23", "30"], answer: 0, explain: "婷婷 says “那双太小了，我现在穿三十三号”." },
      { q: "Who says the girl wears size 32?", options: ["The girl", "The shop assistant", "Her father", "Her mother"], answer: 3, explain: "妈妈 says “她穿三十二号的”, and her daughter corrects her." },
      { q: "How much do they pay?", options: ["320 yuan", "300 yuan", "330 yuan", "200 yuan"], answer: 1, explain: "妈妈 asks “三百块可以吗？” and the assistant agrees: “好吧，三百块”." }
    ]
  },
  {
    id: "l2-campus-news",
    level: 2,
    title: "School radio news",
    zh: "学校新闻",
    kind: "news",
    setting: "The school radio station reads this week's news.",
    speakers: [
      { id: "A", name: "播音员", role: "student announcer", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "同学们好，这里是学校广播站。"],
      ["A", "下面是这个星期的学校新闻。"],
      ["A", "第一，运动会不在星期三了。"],
      ["A", "因为星期三有雨，运动会改到星期五。"],
      ["A", "第二，从下个星期开始，图书馆晚上十点关门。"],
      ["A", "以前是九点关门，现在晚一个小时。"],
      ["A", "第三，三年级的李华同学在汉语比赛中得了第一名。"],
      ["A", "她说她每天早上六点起床读书。"],
      ["A", "好，今天的新闻就到这里，明天见！"]
    ],
    notes: [
      ["广播站", "guǎngbōzhàn", "radio station"],
      ["新闻", "xīnwén", "news"],
      ["运动会", "yùndònghuì", "sports day"],
      ["改", "gǎi", "to change"],
      ["比赛", "bǐsài", "competition"],
      ["第一名", "dì yī míng", "first place"]
    ],
    questions: [
      { q: "When is the sports day now?", options: ["Friday", "Wednesday", "Thursday", "Saturday"], answer: 0, explain: "The announcer says “运动会改到星期五”." },
      { q: "Why was the sports day moved?", options: ["The teachers are busy", "The library is closed", "There is a competition", "It will rain on Wednesday"], answer: 3, explain: "The announcer says “因为星期三有雨”." },
      { q: "From next week, when does the library close?", options: ["9 p.m.", "10 p.m.", "11 p.m.", "6 p.m."], answer: 1, explain: "The announcer says “晚上十点关门。以前是九点关门”." },
      { q: "What did Li Hua do?", options: ["Won a race at sports day", "Opened the library", "Won first place in a Chinese competition", "Started a radio station"], answer: 2, explain: "The announcer says “李华同学在汉语比赛中得了第一名”." }
    ]
  },

  /* ───────────── Level 3 ───────────── */
  {
    id: "l3-hotel-booking",
    level: 3,
    title: "Booking a hotel room",
    zh: "打电话订房间",
    kind: "phone",
    setting: "A man phones a hotel to book a room for himself and his son.",
    speakers: [
      { id: "A", name: "前台", role: "hotel receptionist", gender: "f", age: "young" },
      { id: "B", name: "刘先生", role: "guest", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "您好，长城酒店，请问有什么需要？"],
      ["B", "你好，我想订一个房间，下个星期五住。"],
      ["A", "好的，您住几个晚上？"],
      ["B", "两个晚上，星期五和星期六。"],
      ["A", "您要大床房还是双床房？"],
      ["B", "双床房吧，我和我儿子一起住。"],
      ["A", "双床房一晚上四百八十块，包括早饭。"],
      ["B", "我在网上看到的是四百二啊。"],
      ["A", "那是不包括早饭的价格。"],
      ["B", "那我不要早饭了，我们早上要很早出门。"],
      ["A", "好的。您需要机场接送吗？"],
      ["B", "需要。我的飞机星期五晚上八点到。"],
      ["A", "不好意思，我们的车晚上七点以后就不接了。"],
      ["B", "没关系，那我自己打车过去吧。"]
    ],
    notes: [
      ["订", "dìng", "to book"],
      ["双床房", "shuāngchuáng fáng", "twin room"],
      ["包括", "bāokuò", "to include"],
      ["价格", "jiàgé", "price"],
      ["接送", "jiēsòng", "pick-up and drop-off"],
      ["打车", "dǎchē", "to take a taxi"]
    ],
    questions: [
      { q: "How many nights will Mr Liu stay?", options: ["One", "Two", "Three", "Four"], answer: 1, explain: "刘先生 says “两个晚上，星期五和星期六”." },
      { q: "Who will share the room with him?", options: ["His wife", "A friend", "His son", "Nobody"], answer: 2, explain: "刘先生 says “我和我儿子一起住”." },
      { q: "How much will he pay per night?", options: ["480 yuan", "400 yuan", "380 yuan", "420 yuan"], answer: 3, explain: "The receptionist says 420 is the price without breakfast, and 刘先生 says “那我不要早饭了”. 480 includes breakfast." },
      { q: "Why can't the hotel pick him up?", options: ["The hotel car doesn't go after 7 p.m.", "The hotel has no car", "The airport is too far", "His plane lands on Saturday"], answer: 0, explain: "The receptionist says “我们的车晚上七点以后就不接了”; his plane lands at eight." }
    ]
  },
  {
    id: "l3-bike-bargain",
    level: 3,
    title: "Bargaining for a bike",
    zh: "买自行车",
    kind: "dialogue",
    setting: "A small bike shop. A student wants a cheap bike; the old owner bargains with her.",
    speakers: [
      { id: "A", name: "老板", role: "bike shop owner", gender: "m", age: "old" },
      { id: "B", name: "小周", role: "student", gender: "f", age: "young" }
    ],
    lines: [
      ["B", "老板，这辆自行车多少钱？"],
      ["A", "这辆是新的，六百五。"],
      ["B", "太贵了。我是学生，有没有便宜一点儿的？"],
      ["A", "旁边那辆是旧的，三百。"],
      ["B", "旧的？骑起来怎么样？"],
      ["A", "你试一下，骑起来跟新的差不多。"],
      ["B", "嗯，还不错，就是车铃坏了。"],
      ["A", "车铃我给你换个新的，不要钱。"],
      ["B", "二百五卖不卖？"],
      ["A", "二百五太少了，二百八吧。"],
      ["B", "二百七，我现在就买。"],
      ["A", "好吧好吧，二百七。"],
      ["B", "能用手机付钱吗？"],
      ["A", "可以，扫这个码就行。"]
    ],
    notes: [
      ["辆", "liàng", "measure word for vehicles"],
      ["旧", "jiù", "old; used"],
      ["骑", "qí", "to ride"],
      ["车铃", "chēlíng", "bicycle bell"],
      ["坏", "huài", "broken"],
      ["扫码", "sǎo mǎ", "to scan a QR code"]
    ],
    questions: [
      { q: "How much is the new bike?", options: ["300 yuan", "280 yuan", "270 yuan", "650 yuan"], answer: 3, explain: "The owner says “这辆是新的，六百五”." },
      { q: "What is wrong with the old bike?", options: ["The tyre is flat", "The bell is broken", "The seat is too high", "Nothing"], answer: 1, explain: "小周 says “还不错，就是车铃坏了”." },
      { q: "Who suggests 280 yuan?", options: ["The shop owner", "Xiao Zhou", "Both of them", "Neither of them"], answer: 0, explain: "The owner says “二百五太少了，二百八吧”. 小周 offered 250 and then 270." },
      { q: "What price do they agree on?", options: ["250 yuan", "280 yuan", "270 yuan", "300 yuan"], answer: 2, explain: "小周 says “二百七，我现在就买”, and the owner says “好吧好吧，二百七”." }
    ]
  },
  {
    id: "l3-cafe-job",
    level: 3,
    title: "A part-time job at a café",
    zh: "咖啡店打工",
    kind: "interview",
    setting: "A café. The manager interviews a university student for a weekend job.",
    speakers: [
      { id: "A", name: "店长", role: "café manager", gender: "m", age: "adult" },
      { id: "B", name: "王小雨", role: "student", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "请坐。你叫王小雨，是大二的学生，对吗？"],
      ["B", "不是大二，是大三。我今年二十一岁。"],
      ["A", "哦，对不起。你为什么想来我们咖啡店工作？"],
      ["B", "我很喜欢咖啡，也想多练习跟人说话。"],
      ["A", "你以前做过服务员吗？"],
      ["B", "去年暑假在一家饭馆做过两个月。"],
      ["A", "我们需要周末工作的人，你周末有时间吗？"],
      ["B", "星期六可以，星期天上午我要上英语课。"],
      ["A", "那星期天下午呢？"],
      ["B", "下午一点以后没问题。"],
      ["A", "好。我们一个小时二十五块。"],
      ["B", "二十五块？广告上写的是三十块。"],
      ["A", "前三个月是二十五，以后就是三十。"],
      ["B", "明白了。那我什么时候可以开始？"]
    ],
    notes: [
      ["大三", "dà sān", "third year of university"],
      ["练习", "liànxí", "to practise"],
      ["暑假", "shǔjià", "summer holiday"],
      ["周末", "zhōumò", "weekend"],
      ["广告", "guǎnggào", "advertisement"]
    ],
    questions: [
      { q: "Which year of university is she in?", options: ["First year", "Second year", "Third year", "Fourth year"], answer: 2, explain: "The manager says 大二, but 王小雨 corrects him: “不是大二，是大三”." },
      { q: "Where has she worked before?", options: ["In a restaurant", "In a café", "In a supermarket", "In a school"], answer: 0, explain: "王小雨 says “去年暑假在一家饭馆做过两个月”." },
      { q: "When can't she work?", options: ["Saturday", "Sunday morning", "Sunday afternoon", "Saturday evening"], answer: 1, explain: "王小雨 says “星期天上午我要上英语课”; after one o'clock is fine." },
      { q: "How much will she earn per hour for the first three months?", options: ["30 yuan", "20 yuan", "35 yuan", "25 yuan"], answer: 3, explain: "The manager says “前三个月是二十五，以后就是三十”. 30 is what the advert said." }
    ]
  },
  {
    id: "l3-broken-aircon",
    level: 3,
    title: "The air conditioner is broken",
    zh: "空调坏了",
    kind: "phone",
    setting: "A young tenant phones his landlady about a problem in his flat.",
    speakers: [
      { id: "A", name: "小高", role: "tenant", gender: "m", age: "young" },
      { id: "B", name: "张阿姨", role: "landlady", gender: "f", age: "old" }
    ],
    lines: [
      ["A", "喂，张阿姨，我是三零二的小高。"],
      ["B", "小高啊，有什么事？"],
      ["A", "我房间的空调坏了，一点儿也不凉快。"],
      ["B", "什么时候坏的？"],
      ["A", "昨天晚上就坏了，我一晚上没睡好。"],
      ["B", "我马上给修空调的师傅打电话。"],
      ["B", "我叫他今天下午三点去，你在家吗？"],
      ["A", "三点我有课，五点以后在家。"],
      ["B", "那我让他五点半去。"],
      ["A", "好的。修空调的钱谁付？"],
      ["B", "当然是我付，你别担心。"],
      ["A", "太好了。阿姨，还有，厨房的灯也不太亮。"],
      ["B", "行，让师傅一起看看。"],
      ["A", "谢谢阿姨！"]
    ],
    notes: [
      ["空调", "kōngtiáo", "air conditioner"],
      ["凉快", "liángkuai", "cool"],
      ["师傅", "shīfu", "master worker; repairman"],
      ["修", "xiū", "to repair"],
      ["担心", "dānxīn", "to worry"],
      ["亮", "liàng", "bright"]
    ],
    questions: [
      { q: "What is broken in Xiao Gao's room?", options: ["The air conditioner", "The kitchen door", "The TV", "The bed"], answer: 0, explain: "小高 says “我房间的空调坏了”. The kitchen light is only “不太亮”." },
      { q: "When did it break?", options: ["This morning", "A week ago", "At three o'clock", "Last night"], answer: 3, explain: "小高 says “昨天晚上就坏了，我一晚上没睡好”." },
      { q: "What time will the repairman come?", options: ["3:00", "5:00", "5:30", "3:30"], answer: 2, explain: "张阿姨 first suggests three, but 小高 has class, so she says “那我让他五点半去”." },
      { q: "Who will pay for the repair?", options: ["Xiao Gao", "The landlady", "The repairman", "They will split it"], answer: 1, explain: "张阿姨 says “当然是我付，你别担心”." }
    ]
  },
  {
    id: "l3-class-trip",
    level: 3,
    title: "A class trip to the Great Wall",
    zh: "去长城",
    kind: "dialogue",
    setting: "A language classroom. The teacher tells two foreign students about Saturday's trip.",
    speakers: [
      { id: "A", name: "李老师", role: "teacher", gender: "m", age: "adult" },
      { id: "B", name: "安娜", role: "student", gender: "f", age: "young" },
      { id: "C", name: "马克", role: "student", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "同学们，下个星期六我们去长城，大家都能去吗？"],
      ["B", "老师，我能去。我们几点出发？"],
      ["A", "早上七点在学校门口坐车。"],
      ["C", "七点？太早了吧，能不能八点？"],
      ["A", "八点路上车多，到长城就十一点了。"],
      ["B", "马克，你早点儿睡觉就行了。"],
      ["C", "好吧。老师，我们要带午饭吗？"],
      ["A", "不用带，学校给大家准备了面包和水。"],
      ["B", "我听说长城上风很大，要穿厚衣服吗？"],
      ["A", "对，那天只有五度，一定要多穿点儿。"],
      ["C", "老师，门票多少钱？"],
      ["A", "门票四十，学生证半价，二十块。"],
      ["B", "我的学生证还没拿到，怎么办？"],
      ["A", "别担心，我明天帮你问问。"]
    ],
    notes: [
      ["长城", "Chángchéng", "the Great Wall"],
      ["出发", "chūfā", "to set off"],
      ["准备", "zhǔnbèi", "to prepare"],
      ["厚", "hòu", "thick"],
      ["门票", "ménpiào", "admission ticket"],
      ["半价", "bànjià", "half price"]
    ],
    questions: [
      { q: "What time will they leave?", options: ["8:00", "11:00", "7:30", "7:00"], answer: 3, explain: "李老师 says “早上七点在学校门口坐车”. Eight was 马克's suggestion." },
      { q: "Who thinks seven o'clock is too early?", options: ["Anna", "Mark", "The teacher", "Everyone"], answer: 1, explain: "马克 says “七点？太早了吧，能不能八点？”" },
      { q: "What will the temperature be that day?", options: ["15 degrees", "0 degrees", "5 degrees", "10 degrees"], answer: 2, explain: "李老师 says “那天只有五度，一定要多穿点儿”." },
      { q: "Who doesn't have a student card yet?", options: ["Anna", "Mark", "The teacher", "Both students"], answer: 0, explain: "安娜 says “我的学生证还没拿到，怎么办？”" }
    ]
  },
  {
    id: "l3-phone-debate",
    level: 3,
    title: "Phones at school?",
    zh: "学生能带手机吗？",
    kind: "debate",
    setting: "A radio programme. The host asks a high-school student and a mother whether students should bring phones to school.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "m", age: "adult" },
      { id: "B", name: "小林", role: "high-school student", gender: "f", age: "young" },
      { id: "C", name: "刘女士", role: "parent", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "今天我们讨论一个问题：学生能不能带手机去学校？"],
      ["A", "先请高中生小林说说。"],
      ["B", "我觉得应该可以带。放学以后我要给爸妈打电话。"],
      ["C", "打电话可以用学校的电话啊。"],
      ["B", "学校只有一个电话，放学的时候要排很长的队。"],
      ["C", "可是很多学生上课的时候玩儿手机，成绩都下降了。"],
      ["B", "那是少数人。大部分同学上课不用手机。"],
      ["A", "刘女士，您的孩子有手机吗？"],
      ["C", "有，不过只能周末用，每天不超过一个小时。"],
      ["A", "小林，你一天用多长时间手机？"],
      ["B", "大概两个小时……哦，不对，周末差不多四个小时。"],
      ["C", "你看，四个小时，太长了！"],
      ["B", "好吧，我同意上课的时候应该把手机交给老师。"],
      ["A", "看来两位还是有一样的看法的。"]
    ],
    notes: [
      ["讨论", "tǎolùn", "to discuss"],
      ["放学", "fàngxué", "to finish school for the day"],
      ["排队", "páiduì", "to queue"],
      ["成绩", "chéngjì", "grades; results"],
      ["下降", "xiàjiàng", "to drop"],
      ["交", "jiāo", "to hand in"]
    ],
    questions: [
      { q: "Why does Xiao Lin want to bring a phone?", options: ["To play games", "To call her parents after school", "To look up words in class", "To listen to music"], answer: 1, explain: "小林 says “放学以后我要给爸妈打电话”." },
      { q: "Who says students' grades have dropped?", options: ["Ms Liu", "Xiao Lin", "The host", "Xiao Lin's teacher"], answer: 0, explain: "刘女士 says “很多学生上课的时候玩儿手机，成绩都下降了”." },
      { q: "How does Ms Liu's child use a phone?", options: ["Two hours a day", "Four hours at weekends", "The child has no phone", "Only at weekends, under an hour a day"], answer: 3, explain: "刘女士 says “只能周末用，每天不超过一个小时”. Two and four hours are 小林's numbers." },
      { q: "What do they agree on in the end?", options: ["Students shouldn't own phones", "One school phone is enough", "Phones should be handed to the teacher during class", "Phones are only for weekends"], answer: 2, explain: "小林 says “我同意上课的时候应该把手机交给老师”, and the host says they share a view." }
    ]
  },
  {
    id: "l3-flight-gate",
    level: 3,
    title: "A gate change",
    zh: "登机口变了",
    kind: "announcement",
    setting: "A boarding announcement at an airport departure gate.",
    speakers: [
      { id: "A", name: "广播", role: "airport announcer", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "各位旅客请注意，这里是登机广播。"],
      ["A", "飞往成都的CA四一五三次航班马上开始登机。"],
      ["A", "这次航班的登机口有变化。"],
      ["A", "不是十二号登机口，是二十一号登机口。"],
      ["A", "请您带好登机牌和身份证，到二十一号登机口登机。"],
      ["A", "带小孩的旅客和老人可以先登机。"],
      ["A", "登机口会在起飞前十五分钟关闭。"],
      ["A", "本次航班起飞时间是十点五十分，不是十点二十分。"],
      ["A", "因为成都下大雨，航班推迟了半个小时。"],
      ["A", "飞机上会提供午饭，有米饭和面条两种。"],
      ["A", "祝您旅途愉快，谢谢！"]
    ],
    notes: [
      ["登机", "dēngjī", "to board a plane"],
      ["航班", "hángbān", "flight"],
      ["登机口", "dēngjīkǒu", "boarding gate"],
      ["登机牌", "dēngjīpái", "boarding pass"],
      ["起飞", "qǐfēi", "to take off"],
      ["推迟", "tuīchí", "to postpone; to delay"]
    ],
    questions: [
      { q: "Which gate should passengers go to?", options: ["Gate 12", "Gate 15", "Gate 21", "Gate 20"], answer: 2, explain: "The announcer says “不是十二号登机口，是二十一号登机口”." },
      { q: "What time does the flight take off?", options: ["10:20", "10:15", "10:30", "10:50"], answer: 3, explain: "The announcer says “起飞时间是十点五十分，不是十点二十分”." },
      { q: "Why is the flight late?", options: ["Heavy rain in Chengdu", "A problem with the plane", "Some passengers are late", "The gate changed"], answer: 0, explain: "The announcer says “因为成都下大雨，航班推迟了半个小时”." },
      { q: "Who can board first?", options: ["Business-class passengers", "Passengers with children, and old people", "Passengers with lots of luggage", "Airline staff"], answer: 1, explain: "The announcer says “带小孩的旅客和老人可以先登机”." }
    ]
  }
]);

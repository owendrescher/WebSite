/* More listening, HSK 4–5. */
window.HY_LISTENING = (window.HY_LISTENING || []).concat([
  /* ───────────── Level 4 ───────────── */
  {
    id: "l4-faulty-kettle",
    level: 4,
    title: "Returning a faulty kettle",
    zh: "退电水壶",
    kind: "dialogue",
    setting: "A shop's customer service desk. A man brings back an electric kettle that stopped working.",
    speakers: [
      { id: "A", name: "客服", role: "customer service assistant", gender: "f", age: "young" },
      { id: "B", name: "黄先生", role: "customer", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "您好，这里是客服中心，请问有什么可以帮您？"],
      ["B", "你好，我在你们店买了一个电水壶，才用了三天就坏了。"],
      ["A", "真抱歉。请问是哪天买的？您带发票了吗？"],
      ["B", "是十二月三号买的，发票在这儿。"],
      ["A", "我看一下……发票上写的是十二月五号。"],
      ["B", "哦，对，三号是我在网上看的，五号才来买的。"],
      ["A", "没关系，七天之内都可以退换。具体是什么问题？"],
      ["B", "水烧不开，而且一插电就有一股奇怪的味道。"],
      ["A", "那可能是质量问题。您是想退货，还是换一个新的？"],
      ["B", "我本来想换一个，不过有味道的东西我不太放心。"],
      ["B", "还是退了吧。一百九十八块，能全部退吗？"],
      ["A", "可以全退。不过您是用信用卡付的，钱要三到五天才能到账。"],
      ["B", "三到五天？不能退现金吗？"],
      ["A", "不好意思，按规定只能原路退回。"],
      ["A", "要不您看看这款新的，二百二十八，质量好很多。"],
      ["B", "谢谢，我再考虑考虑吧。今天先办退货。"]
    ],
    notes: [
      ["发票", "fāpiào", "receipt; invoice"],
      ["退换", "tuìhuàn", "to return or exchange"],
      ["插电", "chā diàn", "to plug in"],
      ["退货", "tuìhuò", "to return goods for a refund"],
      ["到账", "dàozhàng", "to arrive in an account"],
      ["原路退回", "yuánlù tuìhuí", "to refund to the original payment method"]
    ],
    questions: [
      { q: "黄先生是哪天买的电水壶？", options: ["十二月三号", "十二月七号", "十二月五号", "上个月五号"], answer: 2, explain: "客服说：“发票上写的是十二月五号。”黄先生承认：“五号才来买的。”三号是他在网上看的日子。" },
      { q: "“那可能是质量问题”是谁说的？", options: ["客服", "黄先生", "黄先生的妻子", "商店经理"], answer: 0, explain: "听完黄先生说的问题以后，客服说：“那可能是质量问题。”" },
      { q: "黄先生为什么最后决定退货，不换新的？", options: ["新的太贵", "退货钱可以马上到账", "店里没有新的了", "有味道的东西他不放心"], answer: 3, explain: "黄先生说：“我本来想换一个，不过有味道的东西我不太放心。”" },
      { q: "客服推荐新款时，黄先生说“我再考虑考虑吧”，是什么意思？", options: ["他很想买", "他其实不太想买", "他要回家问妻子", "他觉得价格很合适"], answer: 1, explain: "黄先生说：“我再考虑考虑吧。今天先办退货。”这是委婉的拒绝。" }
    ]
  },
  {
    id: "l4-bank-appointment",
    level: 4,
    title: "Booking a bank appointment",
    zh: "预约办卡",
    kind: "phone",
    setting: "An elderly woman phones her bank's service line to book an appointment to open a debit card.",
    speakers: [
      { id: "A", name: "银行客服", role: "bank service agent", gender: "m", age: "young" },
      { id: "B", name: "孙阿姨", role: "customer", gender: "f", age: "old" }
    ],
    lines: [
      ["A", "您好，这里是东方银行，请问有什么可以帮您？"],
      ["B", "你好，我想预约一下，去银行办一张新卡。"],
      ["A", "好的。请问您想去哪个网点？"],
      ["B", "就是我家附近的人民路支行。"],
      ["A", "人民路支行这个星期五上午还有时间，十点可以吗？"],
      ["B", "星期五上午我要带孙子去医院，下午行不行？"],
      ["A", "下午只有四点半，不过四点五十就关门了。"],
      ["B", "那太紧张了。下个星期一呢？"],
      ["A", "星期一上午九点半可以。"],
      ["B", "好，就九点半吧。我要带什么东西？"],
      ["A", "带上身份证就可以了。您是办借记卡吗？"],
      ["B", "对。我女儿说还可以顺便办个手机银行。"],
      ["A", "可以的。不过手机银行需要用您本人的手机号。"],
      ["B", "我的手机是女儿以前用的，号码是她的名字。"],
      ["A", "那您得先去营业厅把号码改成您自己的名字。"],
      ["B", "哎呀，这么麻烦。那手机银行下次再说吧。"]
    ],
    notes: [
      ["预约", "yùyuē", "to make an appointment"],
      ["网点", "wǎngdiǎn", "branch; service outlet"],
      ["支行", "zhīháng", "sub-branch (of a bank)"],
      ["借记卡", "jièjìkǎ", "debit card"],
      ["顺便", "shùnbiàn", "while you're at it"],
      ["营业厅", "yíngyètīng", "service hall (of a phone company)"]
    ],
    questions: [
      { q: "孙阿姨为什么星期五上午不能去银行？", options: ["银行不开门", "要带孙子去医院", "女儿没时间陪她", "要去营业厅改号码"], answer: 1, explain: "孙阿姨说：“星期五上午我要带孙子去医院。”" },
      { q: "最后预约的是什么时间？", options: ["星期五上午十点", "星期五下午四点半", "星期一上午十点", "星期一上午九点半"], answer: 3, explain: "客服说“星期一上午九点半可以”，孙阿姨说：“好，就九点半吧。”" },
      { q: "办手机银行是谁的主意？", options: ["孙阿姨的女儿", "银行客服", "孙阿姨的孙子", "支行经理"], answer: 0, explain: "孙阿姨说：“我女儿说还可以顺便办个手机银行。”" },
      { q: "孙阿姨最后对手机银行是什么态度？", options: ["马上去改号码，然后办", "让女儿替她办", "这次先不办了", "觉得手机银行不安全"], answer: 2, explain: "孙阿姨说：“哎呀，这么麻烦。那手机银行下次再说吧。”" }
    ]
  },
  {
    id: "l4-roommate-chores",
    level: 4,
    title: "Who does the dishes?",
    zh: "谁来洗碗？",
    kind: "dialogue",
    setting: "A shared flat. Three flatmates argue about dirty dishes and agree on a cleaning rota.",
    speakers: [
      { id: "A", name: "小王", role: "flatmate", gender: "m", age: "young" },
      { id: "B", name: "李丽", role: "flatmate", gender: "f", age: "young" },
      { id: "C", name: "陈姐", role: "older flatmate", gender: "f", age: "adult" }
    ],
    lines: [
      ["B", "小王，厨房的碗又放了两天了，是你的吧？"],
      ["A", "不全是我的，昨天晚上陈姐也做饭了。"],
      ["C", "我做完就洗了，水池里的碗都是你的。"],
      ["A", "好吧好吧，我一会儿就洗。"],
      ["B", "每次都说“一会儿”，最后还是我洗的。"],
      ["C", "我看我们还是排个值日表吧。"],
      ["C", "一个人负责一周，打扫厨房和卫生间。"],
      ["A", "可以。不过我下周要出差五天，能不能从第二周开始？"],
      ["B", "那下周我来，你回来以后连着做三周。"],
      ["A", "三周？这不太公平吧。"],
      ["C", "他出差也不是故意的，我看连着做两周就行了。"],
      ["B", "行，听陈姐的。垃圾呢？谁倒？"],
      ["A", "垃圾我包了，每天早上出门顺便带下去。"],
      ["B", "真的？那太好了。"],
      ["C", "那就这么定了，我今天晚上把表贴在冰箱上。"]
    ],
    notes: [
      ["水池", "shuǐchí", "sink"],
      ["值日表", "zhírìbiǎo", "duty roster; rota"],
      ["负责", "fùzé", "to be responsible for"],
      ["公平", "gōngpíng", "fair"],
      ["故意", "gùyì", "on purpose"],
      ["倒垃圾", "dào lājī", "to take out the rubbish"],
      ["包", "bāo", "to take on the whole job"]
    ],
    questions: [
      { q: "谁说水池里的碗都是小王的？", options: ["李丽", "小王自己", "房东", "陈姐"], answer: 3, explain: "陈姐说：“我做完就洗了，水池里的碗都是你的。”" },
      { q: "排值日表是谁提出来的？", options: ["李丽", "陈姐", "小王", "三个人一起"], answer: 1, explain: "陈姐说：“我看我们还是排个值日表吧。”" },
      { q: "小王出差回来以后要连着打扫几周？", options: ["一周", "三周", "两周", "四周"], answer: 2, explain: "李丽先说三周，陈姐说：“我看连着做两周就行了。”李丽说：“行，听陈姐的。”" },
      { q: "根据对话，下面哪一项是对的？", options: ["小王每天早上负责倒垃圾", "李丽下周出差", "值日表贴在门上", "陈姐昨天没做饭"], answer: 0, explain: "小王说：“垃圾我包了，每天早上出门顺便带下去。”" }
    ]
  },
  {
    id: "l4-parent-teacher",
    level: 4,
    title: "A parent–teacher meeting",
    zh: "家长会",
    kind: "dialogue",
    setting: "A classroom after school. A teacher talks with a father about his son, who is also there.",
    speakers: [
      { id: "A", name: "刘老师", role: "class teacher", gender: "f", age: "adult" },
      { id: "B", name: "乐乐爸爸", role: "father", gender: "m", age: "adult" },
      { id: "C", name: "乐乐", role: "pupil", gender: "m", age: "child" }
    ],
    lines: [
      ["A", "乐乐爸爸，谢谢您今天过来，我们聊聊乐乐最近的情况。"],
      ["B", "刘老师，他是不是又在学校犯错误了？"],
      ["A", "没有，您别紧张。他这学期进步挺大的。"],
      ["A", "数学期中考试考了八十六分，比上次高了十几分。"],
      ["C", "是八十九分！老师您后来又给我加了三分。"],
      ["A", "对，对，最后一道题改过了，是八十九分。"],
      ["B", "那太好了。不过他在家写作业总是很慢。"],
      ["A", "我也发现了，他上课有时候不太专心，喜欢跟同桌说话。"],
      ["C", "是同桌先跟我说话的！"],
      ["B", "乐乐，老师说话的时候别插嘴。"],
      ["A", "我建议给他换个座位，坐到前面来。"],
      ["B", "好啊。另外，他想参加学校的足球队，您觉得呢？"],
      ["A", "运动是好事，不过训练是每周二、四下午，要到六点。"],
      ["B", "六点？我和他妈妈都还没下班呢。"],
      ["C", "爸爸，我可以自己坐公交车回家！"],
      ["B", "这个……我们回家再商量吧。"]
    ],
    notes: [
      ["犯错误", "fàn cuòwù", "to do something wrong"],
      ["进步", "jìnbù", "progress; to improve"],
      ["期中考试", "qīzhōng kǎoshì", "midterm exam"],
      ["专心", "zhuānxīn", "focused; attentive"],
      ["同桌", "tóngzhuō", "deskmate"],
      ["插嘴", "chāzuǐ", "to interrupt"],
      ["训练", "xùnliàn", "training; practice"]
    ],
    questions: [
      { q: "乐乐的数学期中考试最后是多少分？", options: ["八十六分", "七十六分", "八十九分", "九十六分"], answer: 2, explain: "刘老师先说八十六分，乐乐纠正：“是八十九分！”老师说：“对，对……是八十九分。”" },
      { q: "“是同桌先跟我说话的”是谁说的？", options: ["乐乐", "乐乐爸爸", "刘老师", "乐乐的同桌"], answer: 0, explain: "老师说他上课喜欢跟同桌说话，乐乐马上说：“是同桌先跟我说话的！”" },
      { q: "刘老师建议怎么解决乐乐上课不专心的问题？", options: ["让爸爸检查作业", "给他换到前面的座位", "让他参加足球队", "让他多做数学题"], answer: 1, explain: "刘老师说：“我建议给他换个座位，坐到前面来。”" },
      { q: "爸爸最后说“我们回家再商量吧”，他对踢足球是什么态度？", options: ["非常支持", "已经同意了", "坚决不让参加", "有顾虑，没有马上同意"], answer: 3, explain: "爸爸担心训练到六点没人接，乐乐说能自己回家，爸爸说：“这个……我们回家再商量吧。”" }
    ]
  },
  {
    id: "l4-noise-neighbour",
    level: 4,
    title: "Too much noise upstairs",
    zh: "楼上太吵了",
    kind: "dialogue",
    setting: "A doorway in an apartment block. An elderly neighbour from downstairs complains to a young man about noise.",
    speakers: [
      { id: "A", name: "赵奶奶", role: "downstairs neighbour", gender: "f", age: "old" },
      { id: "B", name: "小林", role: "upstairs neighbour", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "小伙子，你好。我是住你楼下的，五零二的。"],
      ["B", "奶奶您好！有什么事吗？"],
      ["A", "最近这几天晚上，你家是不是特别吵？"],
      ["B", "吵吗？我们晚上就是看看电视。"],
      ["A", "昨天晚上十二点多，还有很大的音乐声，还有人跳。"],
      ["B", "哦，昨天是我女朋友过生日，来了七八个朋友。"],
      ["B", "真对不起，我们没想到声音传下去这么大。"],
      ["A", "一次两次没关系，可这个星期已经第三次了。"],
      ["B", "第三次？星期二那次是我在搬家具，八点就完了。"],
      ["A", "八点我不管，可是我老伴儿心脏不好，晚上要早睡。"],
      ["B", "明白了。以后晚上十点以后我们一定注意。"],
      ["A", "还有，你家地板上铺块地毯就好多了。"],
      ["B", "好主意，我这个周末就去买。"],
      ["A", "那就麻烦你了。年轻人热闹热闹也正常。"],
      ["B", "哪里，是我们不对。改天请您尝尝我包的饺子。"]
    ],
    notes: [
      ["吵", "chǎo", "noisy"],
      ["传", "chuán", "to carry (of sound)"],
      ["老伴儿", "lǎobànr", "(elderly) spouse"],
      ["心脏", "xīnzàng", "heart"],
      ["地板", "dìbǎn", "floor"],
      ["地毯", "dìtǎn", "carpet; rug"],
      ["热闹", "rènao", "lively; to have fun"]
    ],
    questions: [
      { q: "昨天晚上为什么那么吵？", options: ["小林的女朋友过生日，来了朋友", "小林在搬家具", "小林在看电视", "楼下有人在跳舞"], answer: 0, explain: "小林说：“昨天是我女朋友过生日，来了七八个朋友。”" },
      { q: "星期二晚上的声音是怎么回事？", options: ["有人过生日", "有人在跳舞", "小林在搬家具", "赵奶奶的老伴儿病了"], answer: 2, explain: "小林说：“星期二那次是我在搬家具，八点就完了。”" },
      { q: "赵奶奶为什么希望晚上安静一点儿？", options: ["她要早起上班", "她孙子要考试", "她自己睡不着", "她老伴儿心脏不好，要早睡"], answer: 3, explain: "赵奶奶说：“我老伴儿心脏不好，晚上要早睡。”" },
      { q: "铺地毯是谁提出来的？", options: ["小林", "赵奶奶", "小林的女朋友", "物业"], answer: 1, explain: "赵奶奶说：“你家地板上铺块地毯就好多了。”小林说：“好主意。”" }
    ]
  },
  {
    id: "l4-metro-announcement",
    level: 4,
    title: "Metro service disruption",
    zh: "地铁故障通知",
    kind: "announcement",
    setting: "A loudspeaker announcement on a metro platform during a signal failure.",
    speakers: [
      { id: "A", name: "广播", role: "metro announcer", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "乘客们请注意，这里是地铁二号线。"],
      ["A", "由于信号设备故障，本线列车目前运行缓慢。"],
      ["A", "人民广场站到东湖站之间，列车每十五分钟一趟。"],
      ["A", "平时是每五分钟一趟，请您合理安排出行时间。"],
      ["A", "维修人员正在抢修，预计下午六点恢复正常。"],
      ["A", "去火车站的乘客，建议在中山路站换乘四号线。"],
      ["A", "注意，是中山路站，不是人民广场站。"],
      ["A", "人民广场站的换乘通道今天下午关闭。"],
      ["A", "已经进站的乘客，如果想出站，可以到服务台办理。"],
      ["A", "车票费用将全额退还，不收任何手续费。"],
      ["A", "今晚末班车时间不变，仍然是十一点半。"],
      ["A", "给您带来的不便，我们深表歉意。"]
    ],
    notes: [
      ["信号", "xìnhào", "signal"],
      ["故障", "gùzhàng", "breakdown; fault"],
      ["缓慢", "huǎnmàn", "slow"],
      ["抢修", "qiǎngxiū", "to carry out emergency repairs"],
      ["换乘", "huànchéng", "to change lines; to transfer"],
      ["通道", "tōngdào", "passage; corridor"],
      ["全额", "quán'é", "full amount"],
      ["末班车", "mòbānchē", "last train/bus"]
    ],
    questions: [
      { q: "现在人民广场站到东湖站之间，列车多长时间一趟？", options: ["五分钟", "十五分钟", "三十分钟", "一个小时"], answer: 1, explain: "“列车每十五分钟一趟。”五分钟是平时的情况。" },
      { q: "去火车站的乘客应该在哪儿换乘？", options: ["人民广场站", "东湖站", "火车站站", "中山路站"], answer: 3, explain: "“建议在中山路站换乘四号线……不是人民广场站。”" },
      { q: "已经进站、但是想出站的乘客会怎么样？", options: ["要付手续费", "只能退一半的钱", "车票全额退还", "可以免费坐明天的车"], answer: 2, explain: "“车票费用将全额退还，不收任何手续费。”" },
      { q: "关于今晚的末班车，下面哪一项是对的？", options: ["时间不变，十一点半", "提前到六点", "推迟到十二点", "今天没有末班车"], answer: 0, explain: "“今晚末班车时间不变，仍然是十一点半。”六点是预计恢复正常的时间。" }
    ]
  },
  {
    id: "l4-cooking-show",
    level: 4,
    title: "A TV cooking show",
    zh: "电视烹饪节目",
    kind: "interview",
    setting: "A TV cooking programme. The host learns to make tomato and egg stir-fry from an old chef.",
    speakers: [
      { id: "A", name: "主持人", role: "TV host", gender: "f", age: "young" },
      { id: "B", name: "王师傅", role: "chef", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "观众朋友们好，欢迎收看《家常菜》。今天请来了王师傅。"],
      ["B", "大家好！今天我教大家做西红柿炒鸡蛋。"],
      ["A", "这道菜谁都会做吧？还用教吗？"],
      ["B", "会做的人多，做好的人可不多。"],
      ["A", "那我们需要准备什么？"],
      ["B", "两个西红柿，三个鸡蛋……不，四个鸡蛋，鸡蛋多一点儿更香。"],
      ["B", "再加一点儿盐和糖。"],
      ["A", "还要放糖？我在家从来不放。"],
      ["B", "放一点儿糖，酸味就没那么重了，更好吃。"],
      ["A", "鸡蛋要先炒吗？"],
      ["B", "对，先炒鸡蛋，炒到七成熟就盛出来。"],
      ["B", "哦，对了，炒鸡蛋之前，油一定要先烧热，不然会粘锅。"],
      ["A", "西红柿要去皮吗？我觉得太麻烦了。"],
      ["B", "不去皮也行，不过去了皮口感好很多。"],
      ["A", "好，我尝尝……嗯，确实比我做的好吃！"],
      ["B", "秘诀就是火要大，时间要短，两分钟就够了。"],
      ["A", "谢谢王师傅！下周我们学做红烧肉。"]
    ],
    notes: [
      ["家常菜", "jiāchángcài", "home-style dishes"],
      ["盐", "yán", "salt"],
      ["酸", "suān", "sour"],
      ["盛", "chéng", "to dish up"],
      ["粘锅", "zhān guō", "to stick to the pan"],
      ["去皮", "qù pí", "to peel"],
      ["口感", "kǒugǎn", "texture; mouthfeel"],
      ["秘诀", "mìjué", "secret (of success)"]
    ],
    questions: [
      { q: "王师傅最后说要用几个鸡蛋？", options: ["两个", "三个", "五个", "四个"], answer: 3, explain: "王师傅说：“三个鸡蛋……不，四个鸡蛋，鸡蛋多一点儿更香。”" },
      { q: "谁在家做这道菜从来不放糖？", options: ["主持人", "王师傅", "王师傅的妻子", "观众"], answer: 0, explain: "主持人说：“还要放糖？我在家从来不放。”" },
      { q: "主持人一开始觉得这道菜怎么样？", options: ["很难做", "很简单，不用教", "做起来很贵", "不好吃"], answer: 1, explain: "主持人说：“这道菜谁都会做吧？还用教吗？”" },
      { q: "王师傅认为做好这道菜的秘诀是什么？", options: ["多放糖", "西红柿一定要去皮", "火要大，时间要短", "鸡蛋要炒到全熟"], answer: 2, explain: "王师傅说：“秘诀就是火要大，时间要短，两分钟就够了。”" }
    ]
  },

  /* ───────────── Level 5 ───────────── */
  {
    id: "l5-wedding-budget",
    level: 5,
    title: "Budgeting for the wedding banquet",
    zh: "婚宴预算",
    kind: "dialogue",
    setting: "A couple go over their wedding banquet budget with the groom's mother.",
    speakers: [
      { id: "A", name: "小美", role: "bride", gender: "f", age: "young" },
      { id: "B", name: "阿强", role: "groom", gender: "m", age: "young" },
      { id: "C", name: "阿强妈妈", role: "groom's mother", gender: "f", age: "old" }
    ],
    lines: [
      ["A", "我算了一下，婚宴订三十桌，每桌三千八，差不多十一万多。"],
      ["B", "三十桌？我们不是说好二十桌吗？"],
      ["A", "你妈那边的亲戚就有十桌，我同事还有两桌呢。"],
      ["C", "我们老家的亲戚一定得请，这是礼数。"],
      ["B", "妈，可是预算只有十万，酒店的钱已经超了。"],
      ["C", "钱不够我和你爸可以出一点儿，最多三万。"],
      ["A", "阿姨，太谢谢您了。不过我们还是想自己出。"],
      ["B", "要不换个便宜点儿的套餐？两千八一桌的也不错。"],
      ["A", "我去尝过了，两千八的菜一般，怕客人吃不好。"],
      ["C", "我看就三千二那档吧，菜还行，价钱也合适。"],
      ["B", "三十桌乘三千二，九万六，还在预算以内。"],
      ["A", "那婚庆公司那边呢？他们报价两万五。"],
      ["B", "这个我觉得能省就省，请个朋友当主持人就行。"],
      ["A", "主持人可以找朋友，但摄影一定得请专业的。"],
      ["C", "这个我同意，一辈子就一次，照片可不能马虎。"],
      ["B", "好吧，摄影请专业的，其他的我们再砍砍价。"]
    ],
    notes: [
      ["婚宴", "hūnyàn", "wedding banquet"],
      ["礼数", "lǐshu", "etiquette; proper courtesy"],
      ["预算", "yùsuàn", "budget"],
      ["套餐", "tàocān", "set menu; package"],
      ["档", "dàng", "grade; price level"],
      ["婚庆公司", "hūnqìng gōngsī", "wedding planning company"],
      ["报价", "bàojià", "quoted price"],
      ["马虎", "mǎhu", "careless; sloppy"]
    ],
    questions: [
      { q: "“我们不是说好二十桌吗”是谁说的？", options: ["小美", "阿强", "阿强妈妈", "婚庆公司的人"], answer: 1, explain: "小美说订三十桌，阿强马上问：“三十桌？我们不是说好二十桌吗？”" },
      { q: "最后他们很可能选每桌多少钱的套餐？", options: ["三千八", "两千八", "三千二", "三千"], answer: 2, explain: "阿强妈妈说：“我看就三千二那档吧。”阿强算了算：“九万六，还在预算以内。”" },
      { q: "阿强妈妈说可以出钱时，小美是什么态度？", options: ["表示感谢，但委婉地拒绝了", "马上接受了", "很不高兴", "让阿强决定"], answer: 0, explain: "小美说：“阿姨，太谢谢您了。不过我们还是想自己出。”" },
      { q: "关于摄影，下面哪一项是对的？", options: ["阿强想请朋友来拍", "阿强妈妈觉得可以省", "婚庆公司免费提供", "小美和阿强妈妈都认为要请专业的"], answer: 3, explain: "小美说“摄影一定得请专业的”，阿强妈妈说：“这个我同意。”阿强想请朋友的是主持人。" }
    ]
  },
  {
    id: "l5-choose-major",
    level: 5,
    title: "Choosing a university major",
    zh: "选专业",
    kind: "dialogue",
    setting: "At home the evening before the application form is due. A girl discusses her major with her parents.",
    speakers: [
      { id: "A", name: "爸爸", role: "father", gender: "m", age: "adult" },
      { id: "B", name: "妈妈", role: "mother", gender: "f", age: "adult" },
      { id: "C", name: "佳佳", role: "daughter", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "佳佳，志愿表明天就要交了，你想好报什么专业了吗？"],
      ["C", "我想报心理学。我对人的想法特别感兴趣。"],
      ["A", "心理学？毕业以后好找工作吗？"],
      ["B", "我看计算机最好，你表哥学计算机，一毕业月薪就两万。"],
      ["C", "妈，我数学一般，学计算机肯定很吃力。"],
      ["A", "那学会计呢？稳定，女孩子做也合适。"],
      ["C", "爸，什么叫女孩子做合适？我不喜欢天天跟数字打交道。"],
      ["B", "你别急，你爸也是为你好。"],
      ["A", "好，是我说得不对。那你说说，心理学以后能做什么？"],
      ["C", "可以去学校当心理老师，也可以去医院或者公司。"],
      ["C", "我查过了，现在很多公司都有心理咨询的岗位。"],
      ["B", "可我听说心理学要读研究生才好找工作。"],
      ["C", "是，所以我打算读完本科再考研。"],
      ["A", "读研又要三年，家里的经济压力不小啊。"],
      ["C", "我可以申请奖学金，也可以打工。"],
      ["A", "既然你这么想学，那就报心理学吧，我们支持你。"],
      ["B", "我还是有点儿担心，不过你自己的路自己选。"]
    ],
    notes: [
      ["志愿表", "zhìyuànbiǎo", "university application form"],
      ["心理学", "xīnlǐxué", "psychology"],
      ["吃力", "chīlì", "a struggle; strenuous"],
      ["会计", "kuàijì", "accounting; accountant"],
      ["打交道", "dǎ jiāodao", "to deal with"],
      ["岗位", "gǎngwèi", "post; position"],
      ["考研", "kǎoyán", "to take the postgraduate entrance exam"],
      ["奖学金", "jiǎngxuéjīn", "scholarship"]
    ],
    questions: [
      { q: "谁建议佳佳学计算机？", options: ["妈妈", "爸爸", "佳佳自己", "表哥"], answer: 0, explain: "妈妈说：“我看计算机最好，你表哥学计算机，一毕业月薪就两万。”" },
      { q: "爸爸建议学会计时，佳佳为什么不高兴？", options: ["她数学不好", "会计工资太低", "她已经报了计算机", "爸爸说女孩子做会计合适"], answer: 3, explain: "爸爸说“女孩子做也合适”，佳佳反问：“什么叫女孩子做合适？”" },
      { q: "爸爸的态度有什么变化？", options: ["从支持变成反对", "从怀疑变成支持", "一直反对", "一直支持"], answer: 1, explain: "爸爸一开始问“毕业以后好找工作吗”，最后说：“那就报心理学吧，我们支持你。”" },
      { q: "妈妈最后是什么态度？", options: ["坚决反对", "非常满意", "还有些担心，但尊重女儿的选择", "还是希望女儿学会计"], answer: 2, explain: "妈妈说：“我还是有点儿担心，不过你自己的路自己选。”" }
    ]
  },
  {
    id: "l5-salary-talk",
    level: 5,
    title: "Negotiating a pay rise",
    zh: "谈加薪",
    kind: "dialogue",
    setting: "An HR manager's office. An employee negotiates his salary for next year's contract.",
    speakers: [
      { id: "A", name: "何经理", role: "HR manager", gender: "f", age: "adult" },
      { id: "B", name: "刘洋", role: "employee", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "刘洋，你来公司已经两年了，今天找你谈谈明年的合同。"],
      ["B", "好的，何经理。"],
      ["A", "公司对你的表现很满意，打算明年给你涨百分之八的工资。"],
      ["B", "谢谢公司。不过我想问问，还有没有商量的余地？"],
      ["A", "你说说你的想法。"],
      ["B", "我现在月薪一万，涨百分之八就是一万零八百。"],
      ["B", "我了解了一下，同样的岗位，市场上一般在一万二左右。"],
      ["A", "市场价格我们也参考了，但公司今年效益一般。"],
      ["B", "我明白。去年那个大项目是我负责的，给公司多赚了两百万。"],
      ["A", "这一点大家都看到了。这样吧，我最多能申请到百分之十二。"],
      ["B", "那就是一万一千二。能不能再加一点儿，到一万一千五？"],
      ["A", "工资我真的做不了主了。不过可以多给你五天年假。"],
      ["B", "年假当然好，可是我更希望能有培训的机会。"],
      ["A", "公司明年有一个去上海学习三个月的名额，我可以推荐你。"],
      ["B", "那太好了！如果能去上海，工资就按一万一千二吧。"],
      ["A", "好，我今天就把申请报上去，下周给你答复。"]
    ],
    notes: [
      ["涨工资", "zhǎng gōngzī", "to raise wages"],
      ["余地", "yúdì", "room; leeway"],
      ["效益", "xiàoyì", "profitability; returns"],
      ["做不了主", "zuò bu liǎo zhǔ", "not in a position to decide"],
      ["年假", "niánjià", "annual leave"],
      ["名额", "míng'é", "place; quota"],
      ["推荐", "tuījiàn", "to recommend"],
      ["答复", "dáfù", "reply; answer"]
    ],
    questions: [
      { q: "何经理一开始打算给刘洋涨多少工资？", options: ["百分之十二", "百分之十", "百分之八", "百分之十五"], answer: 2, explain: "何经理说：“打算明年给你涨百分之八的工资。”百分之十二是后来她让步的最高数字。" },
      { q: "“市场上一般在一万二左右”是谁说的？", options: ["何经理", "刘洋", "公司老板", "上海的同事"], answer: 1, explain: "刘洋说：“同样的岗位，市场上一般在一万二左右。”" },
      { q: "刘洋最后接受的月薪是多少？", options: ["一万零八百", "一万一千五", "一万二", "一万一千二"], answer: 3, explain: "刘洋说：“如果能去上海，工资就按一万一千二吧。”一万一千五是他想要但没有得到的数字。" },
      { q: "何经理说“工资我真的做不了主了”，意思是什么？", options: ["工资不能再往上加了", "工资她可以随便决定", "刘洋的要求太低了", "公司要辞退刘洋"], answer: 0, explain: "何经理拒绝加到一万一千五，用“做不了主”委婉地表示不能再加，然后提出给年假。" }
    ]
  },
  {
    id: "l5-car-insurance",
    level: 5,
    title: "Reporting a car accident",
    zh: "车险报案",
    kind: "phone",
    setting: "A driver phones his insurance company's hotline just after being rear-ended.",
    speakers: [
      { id: "A", name: "保险客服", role: "insurance hotline agent", gender: "f", age: "young" },
      { id: "B", name: "郑先生", role: "driver", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "您好，这里是平安保险报案中心，请问有什么可以帮您？"],
      ["B", "你好，我的车刚才被追尾了，想报个案。"],
      ["A", "先别着急，请问有人受伤吗？"],
      ["B", "人都没事，就是车的后面撞坏了。"],
      ["A", "请问事故是在什么时间、什么地点发生的？"],
      ["B", "大概下午三点二十，在解放路和长江路路口。"],
      ["B", "哦，不对，是解放路和黄河路路口，我刚看了路牌。"],
      ["A", "好的。对方司机承认是他的责任吗？"],
      ["B", "他一开始说是我突然刹车，看了行车记录仪就不说话了。"],
      ["A", "交警到现场了吗？"],
      ["B", "到了，交警判定对方负全责。"],
      ["A", "那就好办了。您的车主要由对方的保险公司来赔。"],
      ["B", "那我的车现在能开吗？后面的灯都碎了。"],
      ["A", "为了安全，建议您不要自己开，我们可以免费派拖车。"],
      ["B", "拖车大概多久能到？"],
      ["A", "现在是高峰期，大概四十分钟，请您在安全的地方等候。"]
    ],
    notes: [
      ["报案", "bào'àn", "to report (an incident/claim)"],
      ["追尾", "zhuīwěi", "to rear-end"],
      ["受伤", "shòushāng", "to be injured"],
      ["责任", "zérèn", "responsibility; fault"],
      ["刹车", "shāchē", "to brake"],
      ["行车记录仪", "xíngchē jìlùyí", "dashcam"],
      ["判定", "pàndìng", "to rule; to determine"],
      ["拖车", "tuōchē", "tow truck"]
    ],
    questions: [
      { q: "事故发生在哪儿？", options: ["解放路和长江路路口", "长江路和黄河路路口", "平安路路口", "解放路和黄河路路口"], answer: 3, explain: "郑先生先说长江路，又纠正：“不对，是解放路和黄河路路口。”" },
      { q: "对方司机一开始怎么说？", options: ["是他自己的责任", "要等交警来", "是郑先生突然刹车", "车没有撞坏"], answer: 2, explain: "郑先生说：“他一开始说是我突然刹车，看了行车记录仪就不说话了。”" },
      { q: "郑先生的车主要由谁来赔？", options: ["对方的保险公司", "郑先生自己的保险公司", "对方司机本人", "交警"], answer: 0, explain: "客服说：“您的车主要由对方的保险公司来赔。”因为交警判定对方负全责。" },
      { q: "客服为什么建议郑先生不要自己开车？", options: ["他没带驾照", "车灯碎了，为了安全", "交警不允许", "路上太堵了"], answer: 1, explain: "郑先生说“后面的灯都碎了”，客服说：“为了安全，建议您不要自己开。”" }
    ]
  },
  {
    id: "l5-saving-podcast",
    level: 5,
    title: "A podcast about saving money",
    zh: "存钱播客",
    kind: "interview",
    setting: "The opening of a personal-finance podcast. The young host talks with a guest who writes about saving.",
    speakers: [
      { id: "A", name: "小杜", role: "podcast host", gender: "m", age: "young" },
      { id: "B", name: "苏老师", role: "guest, personal-finance blogger", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "欢迎收听《钱包不哭》，我是小杜。今天的嘉宾是苏老师。"],
      ["B", "大家好！很高兴来聊聊怎么存钱。"],
      ["A", "我先坦白：我工作三年了，存款还不到一万。"],
      ["B", "这很常见。很多年轻人不是挣得少，而是不知道钱去哪儿了。"],
      ["B", "所以我的第一个建议是：记账，至少坚持一个月。"],
      ["A", "记账我试过，坚持了三天就放弃了。"],
      ["B", "那你可以用手机软件，每次付钱后花十秒钟记一下。"],
      ["A", "好吧，我回去试试。还有别的办法吗？"],
      ["B", "第二，发工资的当天，先把百分之二十存起来。"],
      ["A", "百分之二十？我房租就占了一半，有点儿难。"],
      ["B", "那就先从百分之十开始，关键是养成习惯。"],
      ["A", "很多人说存钱不如买基金，您怎么看？"],
      ["B", "投资可以，但先要留出三到六个月的生活费应急。"],
      ["B", "别一听别人说赚钱，就把所有的钱都拿去投资。"],
      ["A", "有道理。我以前就是这样，结果亏了两千。"],
      ["B", "所以说，存钱不是不花钱，而是聪明地花钱。"],
      ["A", "谢谢苏老师！下期我们聊聊信用卡的那些坑。"]
    ],
    notes: [
      ["坦白", "tǎnbái", "to confess; to be honest"],
      ["存款", "cúnkuǎn", "savings"],
      ["记账", "jìzhàng", "to keep accounts"],
      ["放弃", "fàngqì", "to give up"],
      ["基金", "jījīn", "investment fund"],
      ["应急", "yìngjí", "for emergencies"],
      ["亏", "kuī", "to lose money"],
      ["坑", "kēng", "pitfall; trap (colloquial)"]
    ],
    questions: [
      { q: "谁说自己工作三年存款还不到一万？", options: ["苏老师", "主持人小杜", "一位听众", "苏老师的学生"], answer: 1, explain: "小杜说：“我先坦白：我工作三年了，存款还不到一万。”" },
      { q: "苏老师认为很多年轻人存不下钱的主要原因是什么？", options: ["不知道钱花到哪儿了", "挣得太少", "房租太贵", "不会投资"], answer: 0, explain: "苏老师说：“很多年轻人不是挣得少，而是不知道钱去哪儿了。”" },
      { q: "小杜觉得存百分之二十太难，苏老师怎么建议？", options: ["先存百分之五十", "不用存，直接投资", "先从百分之十开始", "换个便宜的房子"], answer: 2, explain: "苏老师说：“那就先从百分之十开始，关键是养成习惯。”" },
      { q: "小杜说“我以前就是这样”，说明他以前怎么了？", options: ["每天都记账", "存了六个月的生活费", "从来不买基金", "听别人说能赚钱，就把钱都拿去投资，结果亏了"], answer: 3, explain: "苏老师说别把所有的钱都拿去投资，小杜说：“我以前就是这样，结果亏了两千。”" }
    ]
  },
  {
    id: "l5-museum-guide",
    level: 5,
    title: "A museum guide and a curious visitor",
    zh: "博物馆讲解",
    kind: "dialogue",
    setting: "The bronze gallery of a provincial museum. A guide leads a tour; an elderly visitor asks questions.",
    speakers: [
      { id: "A", name: "讲解员", role: "museum guide", gender: "f", age: "young" },
      { id: "B", name: "老先生", role: "visitor", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "各位，我们现在来到的是青铜器展厅。"],
      ["A", "大家看这件，它叫“四羊方尊”，是商朝晚期的。"],
      ["B", "姑娘，商朝离现在有多少年了？"],
      ["A", "大约三千年，准确地说是三千多年。"],
      ["B", "上面那四只羊做得真像，是一块一块拼起来的吗？"],
      ["A", "不是拼的，是一次铸造出来的，这在当时非常难。"],
      ["B", "我年轻的时候在报纸上看过，它是在湖南发现的吧？"],
      ["A", "对，一九三八年在湖南宁乡，被当地农民发现的。"],
      ["B", "我记得是一九三六年？"],
      ["A", "有不同的说法，不过我们博物馆用的是一九三八年。"],
      ["B", "那这件是真的吗？还是复制品？"],
      ["A", "您问得好。这件是复制品，原件在国家博物馆。"],
      ["B", "哦，怪不得我觉得颜色有点儿新。"],
      ["A", "我们下一个展厅是瓷器，大概要走五分钟。"],
      ["B", "我腿脚慢，你们先走，我再多看一会儿。"],
      ["A", "没关系，十点半还有第二场讲解，您可以跟那一场。"]
    ],
    notes: [
      ["青铜器", "qīngtóngqì", "bronze ware"],
      ["展厅", "zhǎntīng", "exhibition hall"],
      ["商朝", "Shāngcháo", "the Shang dynasty"],
      ["铸造", "zhùzào", "to cast (metal)"],
      ["复制品", "fùzhìpǐn", "replica"],
      ["原件", "yuánjiàn", "the original"],
      ["怪不得", "guàibude", "no wonder"],
      ["瓷器", "cíqì", "porcelain"]
    ],
    questions: [
      { q: "讲解员说四羊方尊是怎么做出来的？", options: ["一次铸造出来的", "一块一块拼起来的", "用机器做的", "当地农民做的"], answer: 0, explain: "老先生问是不是拼起来的，讲解员说：“不是拼的，是一次铸造出来的。”" },
      { q: "关于四羊方尊被发现的年份，博物馆用的是哪一年？", options: ["一九三六年", "一九八三年", "三千年前", "一九三八年"], answer: 3, explain: "老先生说“我记得是一九三六年”，讲解员说：“我们博物馆用的是一九三八年。”" },
      { q: "老先生为什么说“怪不得我觉得颜色有点儿新”？", options: ["展厅的灯光太亮", "他知道了这件是复制品", "这件刚修过", "他年轻时见过原件"], answer: 1, explain: "讲解员说：“这件是复制品，原件在国家博物馆。”老先生才明白颜色为什么新。" },
      { q: "老先生最后打算怎么做？", options: ["跟大家一起去瓷器展厅", "回家休息", "留下来再多看一会儿", "去国家博物馆看原件"], answer: 2, explain: "老先生说：“你们先走，我再多看一会儿。”讲解员建议他跟十点半的第二场。" }
    ]
  },
  {
    id: "l5-traffic-report",
    level: 5,
    title: "Rush-hour traffic report",
    zh: "路况信息",
    kind: "news",
    setting: "A radio traffic bulletin at 5 p.m. on a rainy Friday.",
    speakers: [
      { id: "A", name: "播音员", role: "radio announcer", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "各位听众，下午好，现在是五点整，下面是路况信息。"],
      ["A", "今天是周五，又赶上下雨，全市道路比平时更堵。"],
      ["A", "目前最堵的是东三环，从国贸到三元桥，车速不到十公里。"],
      ["A", "这是因为一辆货车出了故障，占了两条车道。"],
      ["A", "刚刚收到消息，故障车已经被拖走了。"],
      ["A", "不过车流恢复正常，还需要一段时间。"],
      ["A", "机场高速进城方向目前比较拥堵。"],
      ["A", "对不起，这里更正一下，是出城方向拥堵，不是进城方向。"],
      ["A", "去机场的朋友，请至少提前一个小时出发。"],
      ["A", "另外，长安街今晚八点到十点实行交通管制。"],
      ["A", "需要经过的车辆，请绕行平安大街。"],
      ["A", "因为雨天客流大，地铁一号线和十号线增加了车次。"],
      ["A", "气象部门预计，雨要下到晚上九点左右才会停。"],
      ["A", "雨天路滑，请大家保持车距，安全驾驶。"],
      ["A", "以上是本时段的路况信息，半小时后我们再见。"]
    ],
    notes: [
      ["路况", "lùkuàng", "road conditions"],
      ["堵", "dǔ", "congested; jammed"],
      ["车道", "chēdào", "lane"],
      ["拥堵", "yōngdǔ", "traffic congestion"],
      ["更正", "gēngzhèng", "to correct"],
      ["交通管制", "jiāotōng guǎnzhì", "traffic control; road closure"],
      ["绕行", "ràoxíng", "to take a detour"],
      ["车距", "chējù", "distance between vehicles"]
    ],
    questions: [
      { q: "东三环为什么这么堵？", options: ["下大雪", "交通管制", "一辆货车出了故障，占了两条车道", "地铁停运"], answer: 2, explain: "“这是因为一辆货车出了故障，占了两条车道。”交通管制说的是长安街。" },
      { q: "机场高速哪个方向拥堵？", options: ["进城方向", "两个方向都堵", "两个方向都不堵", "出城方向"], answer: 3, explain: "播音员先说进城方向，后来更正：“是出城方向拥堵，不是进城方向。”" },
      { q: "今晚长安街交通管制时，车辆应该怎么走？", options: ["绕行平安大街", "走东三环", "走机场高速", "改坐地铁十号线"], answer: 0, explain: "“需要经过的车辆，请绕行平安大街。”" },
      { q: "根据报道，下面哪一项是对的？", options: ["故障车还没拖走", "地铁一号线和十号线增加了车次", "雨下午五点就停了", "今天是周四"], answer: 1, explain: "“地铁一号线和十号线增加了车次。”故障车已经拖走，雨要下到九点左右，今天是周五。" }
    ]
  }
]);

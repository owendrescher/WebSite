/* More listening, HSK 6 and 7–9. */
window.HY_LISTENING = (window.HY_LISTENING || []).concat([
  /* ───────────── Level 6 ───────────── */
  {
    id: "l6-rent-or-buy",
    level: 6,
    title: "Rent or buy?",
    zh: "租房还是买房？",
    kind: "debate",
    setting: "A weekend radio panel. The host asks a young office worker and a retired teacher whether young people should rent or buy a home.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "m", age: "adult" },
      { id: "B", name: "林晓", role: "office worker, renting", gender: "f", age: "young" },
      { id: "C", name: "郑老师", role: "retired teacher", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "欢迎收听《周末圆桌》。今天的话题是：年轻人该租房还是买房？"],
      ["A", "我们请来了两位嘉宾：白领林晓，还有退休教师郑老师。"],
      ["A", "林晓，你在北京租房六年了，有没有想过买房？"],
      ["B", "想过，可是算了算账，我觉得还是租房更划算。"],
      ["B", "首付要掏空父母的积蓄，每个月还贷一万多，压力太大了。"],
      ["C", "话是这么说，可是租房总归不踏实啊。"],
      ["C", "房东说涨价就涨价，说让你搬你就得搬。"],
      ["B", "嗯，这个问题确实存在，我去年就被迫搬了一次家。"],
      ["B", "不过现在长租公寓越来越规范，合同一签就是三年。"],
      ["C", "还有孩子上学的问题。没有房子，很多好学校上不了。"],
      ["A", "这一点很现实。林晓，你考虑过以后孩子上学吗？"],
      ["B", "说实话，还没想那么远。我连结婚都还没打算呢。"],
      ["C", "你看，年轻人就是这样，总觉得时间还早。"],
      ["C", "我们那代人，三十岁之前都想办法有个自己的家。"],
      ["B", "时代不一样了嘛。那时候房价才多少，现在是多少？"],
      ["A", "那如果有一天房价降下来了，你会买吗？"],
      ["B", "会考虑。但我不想为了房子，放弃换工作、换城市的自由。"],
      ["C", "你说的也不是没道理。自由嘛，年轻的时候确实宝贵。"],
      ["C", "不过我还是建议，条件允许的话，早一点买。"],
      ["A", "好，感谢两位。买还是租，也许本来就没有标准答案。"]
    ],
    notes: [
      ["划算", "huásuàn", "worth it; good value"],
      ["首付", "shǒufù", "down payment"],
      ["积蓄", "jīxù", "savings"],
      ["还贷", "huándài", "to repay a loan"],
      ["踏实", "tāshi", "secure; at ease"],
      ["长租公寓", "chángzū gōngyù", "long-term rental apartment"],
      ["规范", "guīfàn", "regulated; standardized"]
    ],
    questions: [
      { q: "林晓为什么认为租房更划算？", options: ["租房可以让孩子上好学校", "房价马上就会降下来", "买房会掏空父母积蓄，还贷压力太大", "长租公寓的房租特别便宜"], answer: 2, explain: "林晓说：“首付要掏空父母的积蓄，每个月还贷一万多，压力太大了。”" },
      { q: "孩子上学的问题是谁先提出来的？", options: ["郑老师", "林晓", "主持人", "林晓的房东"], answer: 0, explain: "郑老师说：“还有孩子上学的问题。没有房子，很多好学校上不了。”主持人只是接着问林晓。" },
      { q: "下面哪句话是林晓说的？", options: ["租房总归不踏实", "三十岁之前都想办法有个自己的家", "自由嘛，年轻的时候确实宝贵", "我去年就被迫搬了一次家"], answer: 3, explain: "林晓说：“我去年就被迫搬了一次家。”其他三句都是郑老师说的。" },
      { q: "郑老师最后对林晓的看法是什么态度？", options: ["完全同意，认为不必买房", "部分认同她重视自由，但仍建议早点买房", "很生气，认为她不懂事", "认为她应该先结婚再说"], answer: 1, explain: "郑老师说：“你说的也不是没道理……不过我还是建议，条件允许的话，早一点买。”" }
    ]
  },
  {
    id: "l6-full-time-dad",
    level: 6,
    title: "A stay-at-home dad",
    zh: "全职爸爸",
    kind: "interview",
    setting: "A TV talk show. The host interviews a former engineer who stays at home with his little daughter, who has come to the studio too.",
    speakers: [
      { id: "A", name: "主持人", role: "TV host", gender: "f", age: "adult" },
      { id: "B", name: "陈刚", role: "stay-at-home father", gender: "m", age: "adult" },
      { id: "C", name: "朵朵", role: "his daughter", gender: "f", age: "child" }
    ],
    lines: [
      ["A", "观众朋友们好，欢迎来到《家常话》。今天的嘉宾有点特别。"],
      ["A", "他辞掉了工程师的工作，在家当了三年全职爸爸。欢迎陈刚！"],
      ["B", "谢谢，谢谢大家。我女儿朵朵也来了。"],
      ["C", "阿姨好！大家好！"],
      ["A", "陈刚，当初为什么做这个决定？家里人支持吗？"],
      ["B", "嗯，怎么说呢，主要是我太太的收入比我高，工作也更稳定。"],
      ["B", "我们算了算，总得有一个人照顾孩子，那就我来吧。"],
      ["B", "不过我妈一开始特别反对，觉得男人在家带孩子没出息。"],
      ["A", "那现在呢？老人家想通了吗？"],
      ["B", "慢慢接受了。上个月她还跟邻居夸我饭做得好呢。"],
      ["A", "朵朵，爸爸做饭好吃吗？"],
      ["C", "好吃！但是爸爸梳头发梳得很丑。"],
      ["B", "哈哈，这个我承认，扎辫子到现在还没学会。"],
      ["A", "那这三年，你觉得最难的是什么？"],
      ["B", "不是累，是孤独。白天说话的对象就只有孩子。"],
      ["B", "有时候在小区里，别的妈妈聊天，我也插不上嘴。"],
      ["A", "有没有想过回去上班？"],
      ["B", "等朵朵上小学吧。到时候我想找一份时间灵活的工作。"],
      ["C", "我不要爸爸上班，我要爸爸每天接我放学！"],
      ["A", "看来这个问题，爸爸还得跟朵朵好好商量商量。"]
    ],
    notes: [
      ["全职", "quánzhí", "full-time"],
      ["辞掉", "cídiào", "to quit (a job)"],
      ["稳定", "wěndìng", "stable"],
      ["没出息", "méi chūxi", "good-for-nothing; unambitious"],
      ["想通", "xiǎngtōng", "to come round; to accept"],
      ["扎辫子", "zā biànzi", "to braid hair"],
      ["插不上嘴", "chā bu shàng zuǐ", "can't get a word in"],
      ["灵活", "línghuó", "flexible"]
    ],
    questions: [
      { q: "陈刚为什么决定在家照顾孩子？", options: ["他原来的工作太累了", "他太太收入更高，工作更稳定", "他母亲要求他这样做", "他特别喜欢做饭"], answer: 1, explain: "陈刚说：“主要是我太太的收入比我高，工作也更稳定。”" },
      { q: "一开始反对陈刚当全职爸爸的是谁？", options: ["他太太", "朵朵", "邻居", "他母亲"], answer: 3, explain: "陈刚说：“不过我妈一开始特别反对，觉得男人在家带孩子没出息。”" },
      { q: "朵朵对爸爸有什么不满意的地方？", options: ["梳头发梳得不好看", "做饭不好吃", "不陪她玩", "不接她放学"], answer: 0, explain: "朵朵说：“好吃！但是爸爸梳头发梳得很丑。”" },
      { q: "关于陈刚以后上不上班，下面哪种说法正确？", options: ["陈刚打算马上回去当工程师", "主持人建议他别再上班", "陈刚想等女儿上小学后找份灵活的工作，但朵朵不愿意", "朵朵希望爸爸早点去上班"], answer: 2, explain: "陈刚说：“等朵朵上小学吧……找一份时间灵活的工作。”朵朵却说：“我不要爸爸上班。”" }
    ]
  },
  {
    id: "l6-qinling-ranger",
    level: 6,
    title: "The forest ranger of Qinling",
    zh: "秦岭护林员",
    kind: "story",
    setting: "A documentary narration about a forest ranger in the Qinling Mountains. Only the narrator speaks, but he quotes several people.",
    speakers: [
      { id: "A", name: "旁白", role: "documentary narrator", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "秦岭深处，清晨五点，雾还没有散开。"],
      ["A", "五十八岁的护林员杨德山已经背上了干粮和水壶。"],
      ["A", "他要走的这条巡山路，往返将近三十公里。"],
      ["A", "这样的路，他已经走了整整二十六年。"],
      ["A", "老杨说，刚开始干这一行的时候，山里偷砍树的人不少。"],
      ["A", "“那时候最怕的不是野兽，是人。”他笑着说。"],
      ["A", "如今，盗伐几乎绝迹，老杨的主要工作变成了记录野生动物。"],
      ["A", "他随身带着一台红外相机，那是保护站去年才配发的。"],
      ["A", "就在上个月，这台相机拍到了一只大熊猫妈妈带着幼崽。"],
      ["A", "保护站的研究员小周说，这是附近十年来第一次拍到幼崽。"],
      ["A", "对于这个发现，老杨却显得很平静。"],
      ["A", "“熊猫回来了，说明这片山养得起它们了。”"],
      ["A", "老杨的妻子却有另一番担心。"],
      ["A", "她说，老伴的膝盖一年不如一年，早该退下来了。"],
      ["A", "老杨听了只是摆摆手：“再干两年，等徒弟能独当一面再说。”"],
      ["A", "雾慢慢散了，老杨的身影消失在山路的拐弯处。"]
    ],
    notes: [
      ["护林员", "hùlínyuán", "forest ranger"],
      ["干粮", "gānliang", "dry rations"],
      ["巡山", "xúnshān", "to patrol the mountains"],
      ["盗伐", "dàofá", "illegal logging"],
      ["绝迹", "juéjì", "to disappear completely"],
      ["红外相机", "hóngwài xiàngjī", "infrared camera"],
      ["幼崽", "yòuzǎi", "cub; young animal"],
      ["独当一面", "dú dāng yí miàn", "to take charge on one's own"]
    ],
    questions: [
      { q: "“那时候最怕的不是野兽，是人”是谁说的？“人”指什么？", options: ["旁白，指游客太多", "研究员小周，指偷猎的人", "老杨的妻子，指邻居", "老杨，指当年偷砍树的人"], answer: 3, explain: "旁白说老杨刚开始干的时候“山里偷砍树的人不少”，接着引用老杨的话：“那时候最怕的不是野兽，是人。”" },
      { q: "说“这是附近十年来第一次拍到幼崽”的是谁？", options: ["老杨", "保护站研究员小周", "老杨的妻子", "老杨的徒弟"], answer: 1, explain: "旁白说：“保护站的研究员小周说，这是附近十年来第一次拍到幼崽。”" },
      { q: "老杨的妻子为什么希望他退休？", options: ["山里太危险", "工资太低", "他的膝盖越来越不好", "她想搬到城里"], answer: 2, explain: "旁白转述老杨妻子的话：“老伴的膝盖一年不如一年，早该退下来了。”" },
      { q: "老杨对拍到熊猫幼崽是什么态度？", options: ["很平静，认为说明山林环境变好了", "非常激动，马上告诉了家人", "很担心，怕熊猫伤人", "无所谓，觉得跟自己没关系"], answer: 0, explain: "旁白说“老杨却显得很平静”，老杨说：“熊猫回来了，说明这片山养得起它们了。”" }
    ]
  },
  {
    id: "l6-diabetes-diagnosis",
    level: 6,
    title: "Explaining a diagnosis",
    zh: "医生解释病情",
    kind: "dialogue",
    setting: "A hospital consulting room. A doctor explains test results to an elderly woman and her daughter.",
    speakers: [
      { id: "A", name: "刘医生", role: "doctor", gender: "m", age: "adult" },
      { id: "B", name: "王阿姨", role: "elderly patient", gender: "f", age: "old" },
      { id: "C", name: "女儿", role: "the patient's daughter", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "王阿姨，您的检查结果出来了。血糖偏高，是二型糖尿病。"],
      ["B", "糖尿病？医生，我平时不怎么吃糖啊。"],
      ["A", "嗯，很多人都这么想。其实糖尿病跟吃不吃糖没有直接关系。"],
      ["A", "主要是身体处理血糖的能力下降了，跟年龄、体重、遗传都有关。"],
      ["C", "刘医生，我外婆当年也有糖尿病，这个会遗传吗？"],
      ["A", "有一定的遗传因素。所以您自己以后也要定期查一查。"],
      ["B", "那我是不是得天天打针啊？我最怕打针了。"],
      ["A", "不用不用。您现在还是早期，先吃药，配合饮食和运动。"],
      ["A", "主食少吃点，米饭馒头减一半，多吃蔬菜。"],
      ["B", "少吃米饭？那我吃什么呀，我一顿不吃米饭就饿得慌。"],
      ["C", "妈，医生说的是减一半，又不是不让您吃。"],
      ["A", "对对对，可以换一部分粗粮，比如燕麦、玉米。"],
      ["A", "另外，每天饭后散步半个小时，效果很好。"],
      ["B", "散步倒是没问题，我天天跟老姐妹们跳广场舞呢。"],
      ["A", "那太好了，坚持下去。三个月以后回来复查。"],
      ["C", "医生，水果还能吃吗？我妈特别爱吃葡萄。"],
      ["A", "可以吃，但葡萄、荔枝这类太甜的要少吃，放在两餐之间吃。"],
      ["B", "唉，这也少吃，那也少吃，活着还有什么意思。"],
      ["C", "妈，您别这么说，控制好了，什么都不耽误。"]
    ],
    notes: [
      ["血糖", "xuètáng", "blood sugar"],
      ["糖尿病", "tángniàobìng", "diabetes"],
      ["遗传", "yíchuán", "heredity; to be inherited"],
      ["主食", "zhǔshí", "staple food"],
      ["粗粮", "cūliáng", "coarse grains"],
      ["复查", "fùchá", "follow-up examination"],
      ["广场舞", "guǎngchǎngwǔ", "public square dancing"],
      ["耽误", "dānwu", "to hold up; to get in the way of"]
    ],
    questions: [
      { q: "王阿姨听到诊断后的第一反应是什么？", options: ["不太相信，因为她觉得自己不怎么吃糖", "很害怕，马上哭了", "很高兴，因为不用住院", "很生气，怪女儿没照顾好她"], answer: 0, explain: "王阿姨说：“糖尿病？医生，我平时不怎么吃糖啊。”" },
      { q: "是谁提到家里以前有人得过糖尿病？", options: ["刘医生", "王阿姨", "王阿姨的女儿", "王阿姨的老姐妹"], answer: 2, explain: "女儿说：“刘医生，我外婆当年也有糖尿病，这个会遗传吗？”" },
      { q: "关于饮食，刘医生的建议是什么？", options: ["完全不吃米饭", "米饭馒头减一半，可以换一部分粗粮", "只吃水果和蔬菜", "每天打完针再吃饭"], answer: 1, explain: "刘医生说：“米饭馒头减一半，多吃蔬菜”，又说“可以换一部分粗粮，比如燕麦、玉米”。" },
      { q: "王阿姨说“活着还有什么意思”时，是什么心情？", options: ["非常感激", "十分开心", "完全无所谓", "有些无奈，在抱怨"], answer: 3, explain: "王阿姨说：“唉，这也少吃，那也少吃，活着还有什么意思。”这是无奈的抱怨，女儿马上安慰她。" }
    ]
  },
  {
    id: "l6-subway-delay",
    level: 6,
    title: "Why is the new subway line late?",
    zh: "地铁延期发布会",
    kind: "news",
    setting: "A press conference. A subway company spokeswoman explains a delay and takes questions from two reporters.",
    speakers: [
      { id: "A", name: "发言人", role: "subway company spokeswoman", gender: "f", age: "adult" },
      { id: "B", name: "电视台记者", role: "TV reporter", gender: "m", age: "young" },
      { id: "C", name: "晨报记者", role: "newspaper reporter", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "各位记者朋友，下午好。关于地铁十二号线延期开通的情况，"],
      ["A", "我先简单说明一下。原定今年十月开通，现在推迟到明年三月。"],
      ["A", "主要原因是，在安全测试中发现部分信号系统不够稳定。"],
      ["A", "我们认为，安全比速度更重要。下面请大家提问。"],
      ["B", "我是城市电视台的记者。延期半年，是不是之前的计划太乐观了？"],
      ["A", "这个问题问得很直接。坦白地说，工期确实安排得比较紧。"],
      ["A", "但信号问题是在测试中才暴露出来的，事先很难完全预料。"],
      ["B", "那沿线已经买了房子的居民，你们有什么补偿吗？"],
      ["A", "地铁开通时间不属于购房合同的内容，所以不涉及补偿。"],
      ["A", "不过我们会增加三条临时公交线路，缓解沿线的出行压力。"],
      ["C", "我是晨报记者。有网友说，信号系统的供应商是临时换的，属实吗？"],
      ["A", "嗯，这个说法不准确。供应商从头到尾没有换过。"],
      ["A", "是其中一个零部件的生产厂家做了调整，已经经过专家论证。"],
      ["C", "那您能保证明年三月一定开通吗？"],
      ["A", "我们会尽最大努力。如果测试全部通过，三月一定开通。"],
      ["A", "如果再有变化，我们会第一时间向社会公布。"],
      ["C", "也就是说，您不能百分之百保证？"],
      ["A", "可以这么理解。我们不会为了赶时间，拿乘客的安全冒险。"]
    ],
    notes: [
      ["延期", "yánqī", "to postpone"],
      ["信号系统", "xìnhào xìtǒng", "signalling system"],
      ["工期", "gōngqī", "construction schedule"],
      ["暴露", "bàolù", "to come to light; to expose"],
      ["补偿", "bǔcháng", "compensation"],
      ["缓解", "huǎnjiě", "to ease; to relieve"],
      ["属实", "shǔshí", "to be true"],
      ["论证", "lùnzhèng", "to assess; to verify"]
    ],
    questions: [
      { q: "根据发言人的说明，地铁延期的主要原因是什么？", options: ["信号系统的供应商临时换了", "沿线居民反对", "信号系统在测试中不够稳定", "建设资金不足"], answer: 2, explain: "发言人说：“主要原因是，在安全测试中发现部分信号系统不够稳定。”" },
      { q: "问“是不是之前的计划太乐观了”的是谁？发言人怎么回应？", options: ["晨报记者；发言人完全否认", "电视台记者；发言人拒绝回答", "晨报记者；发言人答应补偿居民", "电视台记者；发言人承认工期确实比较紧"], answer: 3, explain: "电视台记者提的问题，发言人说：“坦白地说，工期确实安排得比较紧。”" },
      { q: "关于“供应商临时换了”的说法，下面哪项正确？", options: ["是晨报记者从网友那里听来的，发言人说不准确", "是电视台记者提出的，发言人承认了", "是发言人自己主动说明的", "是专家论证时提出的"], answer: 0, explain: "晨报记者说：“有网友说，信号系统的供应商是临时换的”，发言人回答：“这个说法不准确。”" },
      { q: "发言人对明年三月开通是什么态度？", options: ["百分之百保证", "会尽力，但不能完全保证", "已经决定再次推迟", "认为根本不可能实现"], answer: 1, explain: "晨报记者问“您不能百分之百保证？”，发言人说：“可以这么理解。”" }
    ]
  },
  {
    id: "l6-old-house-drama",
    level: 6,
    title: "Selling the old house",
    zh: "老房子",
    kind: "story",
    setting: "A radio drama scene. A son and his wife visit his elderly father in the old family house with a proposal.",
    speakers: [
      { id: "A", name: "老周", role: "father", gender: "m", age: "old" },
      { id: "B", name: "周明", role: "son", gender: "m", age: "young" },
      { id: "C", name: "小雪", role: "daughter-in-law", gender: "f", age: "young" }
    ],
    lines: [
      ["B", "爸，我跟小雪商量过了，想把老房子卖了，您搬过来跟我们住。"],
      ["A", "卖房子？这房子是你爷爷亲手盖的，说卖就卖？"],
      ["C", "爸，您别着急，听周明把话说完。"],
      ["B", "您一个人住在这儿，楼梯又陡，上个月还摔了一跤。"],
      ["B", "我们在城里上班，一个月才能回来一次，实在放心不下。"],
      ["A", "摔一跤怎么了？谁老了不摔跤？"],
      ["A", "我在这院子里住了六十年，邻居都是老熟人。到了城里，我跟谁说话去？"],
      ["C", "爸，我们小区里也有好多老人，每天下棋、遛弯，挺热闹的。"],
      ["A", "那是人家的热闹，不是我的。"],
      ["B", "那……那房子不卖也行，您总得找个人照顾您吧？"],
      ["C", "要不这样，我们请个阿姨，白天过来帮您做饭打扫。"],
      ["A", "花那个冤枉钱干什么？我自己能做饭。"],
      ["B", "爸，钱的事您别管。您要是再摔一次，我们后悔都来不及。"],
      ["A", "唉，你们啊……行了行了，请阿姨的事，先试一个月。"],
      ["C", "太好了！爸，那我明天就去家政公司问问。"],
      ["A", "不过话说在前头，房子不许卖。等我走了，你们再说。"],
      ["B", "爸，您说什么呢……好，不卖，咱不卖。"]
    ],
    notes: [
      ["陡", "dǒu", "steep"],
      ["摔跤", "shuāijiāo", "to fall over"],
      ["放心不下", "fàngxīn bú xià", "can't stop worrying"],
      ["遛弯", "liùwān", "to take a stroll"],
      ["冤枉钱", "yuānwangqián", "money spent for nothing"],
      ["家政公司", "jiāzhèng gōngsī", "housekeeping agency"],
      ["话说在前头", "huà shuō zài qiántou", "to make something clear in advance"]
    ],
    questions: [
      { q: "最先提出要卖老房子的是谁？", options: ["老周", "周明", "小雪", "老邻居"], answer: 1, explain: "周明一开口就说：“爸，我跟小雪商量过了，想把老房子卖了。”" },
      { q: "老周为什么不愿意搬到城里？", options: ["舍不得院子和老邻居，怕到城里没人说话", "觉得城里房子太贵", "和儿媳妇关系不好", "要留下来照顾老伴"], answer: 0, explain: "老周说：“我在这院子里住了六十年，邻居都是老熟人。到了城里，我跟谁说话去？”" },
      { q: "请阿姨帮忙的主意是谁提出来的？", options: ["老周", "周明", "家政公司", "小雪"], answer: 3, explain: "小雪说：“要不这样，我们请个阿姨，白天过来帮您做饭打扫。”" },
      { q: "最后的结果是什么？", options: ["老房子卖掉，老周搬去城里", "老周一个人继续住，什么都不变", "先请阿姨试一个月，房子不卖", "老周去住养老院"], answer: 2, explain: "老周说：“请阿姨的事，先试一个月”，又说“房子不许卖”，周明答应：“好，不卖。”" }
    ]
  },
  {
    id: "l6-crosstalk-phone",
    level: 6,
    title: "Can't live without it",
    zh: "相声：离不开",
    kind: "dialogue",
    setting: "A crosstalk (xiangsheng) routine. 老马 is the lead comedian who boasts; 老刘 is the straight man who pokes holes in his story.",
    speakers: [
      { id: "A", name: "老马", role: "lead comedian (逗哏)", gender: "m", age: "adult" },
      { id: "B", name: "老刘", role: "straight man (捧哏)", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "各位好！今天我们俩给大家说一段，题目叫《离不开》。"],
      ["B", "离不开？离不开什么？"],
      ["A", "离不开手机啊！您看现在的人，走路看，吃饭看，睡觉都抱着。"],
      ["B", "这倒是。那您呢？您离得开吗？"],
      ["A", "我？我可不一样。我是一个有自制力的人。"],
      ["B", "哟，那我得听听。"],
      ["A", "我每天早上一睁眼，第一件事——"],
      ["B", "刷牙洗脸？"],
      ["A", "先看看手机上几点了。"],
      ["B", "那不就是看手机吗！"],
      ["A", "看时间那不算！然后再看看天气，看看新闻，回几条消息……"],
      ["B", "得，一睁眼就一个钟头过去了。"],
      ["A", "吃早饭的时候，我坚决不看手机。"],
      ["B", "这还差不多。"],
      ["A", "我把手机立在碗旁边，让它看我吃。"],
      ["B", "嗨！这跟您看它有什么区别啊！"],
      ["A", "区别大了！我是被动的。上回手机没电了，我整整一天没碰它。"],
      ["B", "哎，这个了不起！那一天您干什么了？"],
      ["A", "找充电器。"],
      ["B", "找了一天哪！我看您不是离不开手机，是手机离不开您！"]
    ],
    notes: [
      ["相声", "xiàngsheng", "crosstalk (comic dialogue)"],
      ["逗哏", "dòugén", "lead comedian"],
      ["捧哏", "pěnggén", "straight man"],
      ["自制力", "zìzhìlì", "self-control"],
      ["一睁眼", "yì zhēng yǎn", "as soon as one opens one's eyes"],
      ["被动", "bèidòng", "passive"],
      ["充电器", "chōngdiànqì", "charger"]
    ],
    questions: [
      { q: "说自己是“有自制力的人”的是谁？", options: ["捧哏老刘", "两个人都这么说", "台下的观众", "逗哏老马"], answer: 3, explain: "老马说：“我？我可不一样。我是一个有自制力的人。”" },
      { q: "老马说吃早饭时“坚决不看手机”，实际上他怎么做？", options: ["把手机关机放进抽屉", "让老刘替他保管手机", "把手机立在碗旁边", "一边吃一边打电话"], answer: 2, explain: "老马说：“我把手机立在碗旁边，让它看我吃。”" },
      { q: "“那不就是看手机吗！”是谁说的？表达了什么？", options: ["老马，表示他很得意", "老刘，点破老马其实还是在看手机", "老马，表示他后悔了", "老刘，表示他自己也想看手机"], answer: 1, explain: "老马说起床先看几点了，老刘马上说：“那不就是看手机吗！”" },
      { q: "手机没电的那一天，老马实际上在干什么？", options: ["一直在找充电器", "在公园散步", "在家看书", "陪家人聊天"], answer: 0, explain: "老刘问那一天干什么了，老马说：“找充电器。”" }
    ]
  },
  {
    id: "l6-ai-homework",
    level: 6,
    title: "AI and homework",
    zh: "人工智能写作业",
    kind: "debate",
    setting: "A TV discussion. The host invites a secondary-school Chinese teacher and a young ed-tech founder to talk about students using AI.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "f", age: "adult" },
      { id: "B", name: "黄老师", role: "secondary-school Chinese teacher", gender: "m", age: "adult" },
      { id: "C", name: "小吴", role: "ed-tech company founder", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "现在不少学生用人工智能写作业，这到底是好事还是坏事？"],
      ["A", "今天请到了中学语文老师黄老师，和教育科技公司的创始人小吴。"],
      ["B", "我先说吧。上学期我收到的作文里，至少三分之一是机器写的。"],
      ["B", "文章写得很通顺，可是千篇一律，看不出学生自己的想法。"],
      ["C", "黄老师，我理解您的担心。可是计算器刚出来的时候，"],
      ["C", "大家也担心学生不会算数了，后来呢？"],
      ["B", "话是这么说，可是写作文跟算数不一样。"],
      ["B", "写作的过程，就是学习思考的过程。机器替你写了，你就没思考。"],
      ["C", "所以关键不是禁止，而是改变作业的形式。"],
      ["C", "比如让学生先用人工智能写一篇，再找出它的毛病，自己修改。"],
      ["A", "黄老师，您觉得这个办法可行吗？"],
      ["B", "嗯，听起来不错，但对老师的要求太高了。"],
      ["B", "我一个人带两个班，九十多个学生，哪有时间一篇一篇这么改？"],
      ["C", "这恰恰是技术能帮忙的地方，批改的基础工作可以交给机器。"],
      ["B", "你看，说来说去，又是机器。我总觉得哪里不太对。"],
      ["A", "那两位能不能在某一点上达成一致？"],
      ["C", "我想，至少在小学阶段，基础的写字和表达，还是得靠自己练。"],
      ["B", "这个我完全同意。基础打不好，以后用什么工具都没用。"],
      ["A", "好，看来在“打基础”这件事上，两位是有共识的。"]
    ],
    notes: [
      ["人工智能", "réngōng zhìnéng", "artificial intelligence"],
      ["创始人", "chuàngshǐrén", "founder"],
      ["通顺", "tōngshùn", "smooth; well-written"],
      ["千篇一律", "qiān piān yí lǜ", "all the same; stereotyped"],
      ["可行", "kěxíng", "feasible"],
      ["恰恰", "qiàqià", "precisely; exactly"],
      ["批改", "pīgǎi", "to correct (homework)"],
      ["共识", "gòngshí", "consensus"]
    ],
    questions: [
      { q: "黄老师怎么评价学生用人工智能写的作文？", options: ["通顺，但千篇一律，没有学生自己的想法", "错误很多，读不通", "比学生自己写的更有创意", "写得太短"], answer: 0, explain: "黄老师说：“文章写得很通顺，可是千篇一律，看不出学生自己的想法。”" },
      { q: "用计算器的例子来说明问题的是谁？", options: ["主持人", "黄老师", "黄老师的学生", "小吴"], answer: 3, explain: "小吴说：“可是计算器刚出来的时候，大家也担心学生不会算数了，后来呢？”" },
      { q: "黄老师为什么认为小吴的办法难以实行？", options: ["学生不愿意修改", "学校不允许用人工智能", "老师的学生太多，没有时间", "家长坚决反对"], answer: 2, explain: "黄老师说：“我一个人带两个班，九十多个学生，哪有时间一篇一篇这么改？”" },
      { q: "两位嘉宾最后在哪一点上看法一致？", options: ["应该禁止学生使用人工智能", "小学阶段的基础还是要靠自己练", "批改作业可以全部交给机器", "作文课应该取消"], answer: 1, explain: "小吴说基础“还是得靠自己练”，黄老师说：“这个我完全同意。”" }
    ]
  },

  /* ───────────── Level 7 (HSK 7–9) ───────────── */
  {
    id: "l7-lecture-chaxu",
    level: 7,
    title: "Why look for someone you know?",
    zh: "讲座：差序格局",
    kind: "lecture",
    setting: "An excerpt from a university sociology lecture. Only the professor speaks, but he refers to a student's question, to Fei Xiaotong, and to other scholars.",
    speakers: [
      { id: "A", name: "孙教授", role: "sociology professor", gender: "m", age: "old" }
    ],
    lines: [
      ["A", "好，我们接着上周的话题。上周下课的时候，有位同学问我："],
      ["A", "“老师，为什么中国人办事总喜欢找熟人？”这个问题问得很好。"],
      ["A", "要回答它，我们得回到费孝通先生的《乡土中国》。"],
      ["A", "费先生打过一个很有名的比方。他说，传统中国的人际关系，"],
      ["A", "就像把一块石头丢进水里，以自己为中心，一圈圈推出去的波纹。"],
      ["A", "离中心越近，关系越亲；越往外，就越淡。他把这叫做“差序格局”。"],
      ["A", "相比之下，西方社会更像一捆一捆的柴，每根柴属于哪一捆，界限分明。"],
      ["A", "好，那么问题来了：这种格局在今天的城市里还成立吗？"],
      ["A", "有学者认为，随着城市化，熟人社会已经变成了陌生人社会。"],
      ["A", "我个人的看法稍微保守一点。"],
      ["A", "你们看，大家买东西看评价，找工作托学长，租房子问老乡，"],
      ["A", "这不就是把“熟人”的范围，换了一种方式扩大了吗？"],
      ["A", "所以我认为，差序格局并没有消失，只是那块石头换了一个池塘。"],
      ["A", "当然，这也带来一个老问题：圈子里的人讲人情，圈子外的人讲规则，"],
      ["A", "两套标准同时存在，公平就难以保证。"],
      ["A", "这一点，恰恰是现代法治社会需要面对的。"],
      ["A", "下周请大家读完第四章，我们讨论“私”与“公”的界限。"]
    ],
    notes: [
      ["熟人", "shúrén", "acquaintance; someone one knows"],
      ["比方", "bǐfang", "analogy; metaphor"],
      ["波纹", "bōwén", "ripple"],
      ["差序格局", "chāxù géjú", "differential mode of association (Fei Xiaotong)"],
      ["界限分明", "jièxiàn fēnmíng", "clearly demarcated"],
      ["城市化", "chéngshìhuà", "urbanisation"],
      ["老乡", "lǎoxiāng", "person from one's hometown"],
      ["人情", "rénqíng", "personal favours and relationships"],
      ["法治", "fǎzhì", "rule of law"]
    ],
    questions: [
      { q: "讲座开头提到的问题，最早是谁提出的？", options: ["费孝通先生", "孙教授自己", "上周下课时的一位同学", "研究城市化的学者"], answer: 2, explain: "孙教授说：“上周下课的时候，有位同学问我：‘老师，为什么中国人办事总喜欢找熟人？’”" },
      { q: "把人际关系比作“石头丢进水里推出去的波纹”的是谁？", options: ["孙教授", "费孝通", "西方学者", "提问的同学"], answer: 1, explain: "孙教授说：“费先生打过一个很有名的比方……就像把一块石头丢进水里。”" },
      { q: "对于“熟人社会已经变成了陌生人社会”，孙教授是什么态度？", options: ["完全赞同", "认为这是费孝通的观点", "不置可否", "不完全同意，认为差序格局只是换了形式"], answer: 3, explain: "这是“有学者认为”的观点。孙教授说：“我个人的看法稍微保守一点……只是那块石头换了一个池塘。”" },
      { q: "孙教授认为差序格局在今天带来了什么问题？", options: ["圈内讲人情、圈外讲规则，公平难以保证", "人们不再相信熟人", "城市里没人愿意帮忙", "法律太多，人情太少"], answer: 0, explain: "孙教授说：“圈子里的人讲人情，圈子外的人讲规则，两套标准同时存在，公平就难以保证。”" }
    ]
  },
  {
    id: "l7-silver-economy",
    level: 7,
    title: "The silver economy",
    zh: "银发经济",
    kind: "news",
    setting: "A TV news analysis segment. A single commentator speaks, reporting the views of a care-home director and an economist.",
    speakers: [
      { id: "A", name: "评论员", role: "news commentator", gender: "f", age: "adult" }
    ],
    lines: [
      ["A", "观众朋友，欢迎收看《财经深一度》。今天我们关注“银发经济”。"],
      ["A", "据统计，我国六十岁以上的人口已经超过三亿。"],
      ["A", "不少人把这看作沉重的负担，但也有人看到了巨大的商机。"],
      ["A", "老年旅游、智能穿戴设备、适老化改造，近两年都在快速增长。"],
      ["A", "不过，热闹的背后，也有隐忧。"],
      ["A", "一位在杭州经营养老院十多年的院长告诉我们："],
      ["A", "很多企业只盯着老人的钱包，却不真正了解老人的需要。"],
      ["A", "他举了个例子：一款智能手表功能多达几十种，可老人只会用一个——看时间。"],
      ["A", "另一方面，保健品骗局屡禁不止，让不少家庭心有余悸。"],
      ["A", "对此，一位经济学家的看法颇为犀利。"],
      ["A", "她认为，银发经济不能只是“向老人卖东西”，而应该“让老人参与进来”。"],
      ["A", "比如，让有经验的退休人员重新就业，或者参与社区服务。"],
      ["A", "换句话说，老人不只是消费者，也可以是生产者。"],
      ["A", "当然，这需要政策配套，比如灵活的退休制度和相应的保障。"],
      ["A", "说到底，银发经济做得好不好，衡量标准不在于赚了多少钱，"],
      ["A", "而在于老人们是不是真的活得更体面、更有尊严。"],
      ["A", "好，本期节目就到这里，我们下期再见。"]
    ],
    notes: [
      ["银发经济", "yínfà jīngjì", "the silver (elderly) economy"],
      ["商机", "shāngjī", "business opportunity"],
      ["适老化", "shìlǎohuà", "age-friendly adaptation"],
      ["隐忧", "yǐnyōu", "hidden worry"],
      ["屡禁不止", "lǚ jìn bù zhǐ", "to persist despite repeated bans"],
      ["心有余悸", "xīn yǒu yú jì", "to still be shaken by a past scare"],
      ["犀利", "xīlì", "sharp; incisive"],
      ["配套", "pèitào", "supporting; matching"],
      ["体面", "tǐmiàn", "dignified; respectable"]
    ],
    questions: [
      { q: "举“智能手表只会用来看时间”这个例子的是谁？", options: ["评论员本人", "一位经济学家", "一位老人", "杭州一家养老院的院长"], answer: 3, explain: "评论员先说“一位在杭州经营养老院十多年的院长告诉我们”，接着说：“他举了个例子：一款智能手表……”" },
      { q: "那位经济学家的核心观点是什么？", options: ["不能只向老人卖东西，而应该让老人参与进来", "应该加强对保健品的管理", "老年人口是社会的负担", "智能设备的功能应该更多"], answer: 0, explain: "评论员转述：“她认为，银发经济不能只是‘向老人卖东西’，而应该‘让老人参与进来’。”" },
      { q: "养老院院长对很多企业是什么态度？", options: ["非常赞赏", "认为它们应该降价", "批评它们只盯着钱包，不了解老人的需要", "认为它们应该多做广告"], answer: 2, explain: "院长说：“很多企业只盯着老人的钱包，却不真正了解老人的需要。”" },
      { q: "评论员认为衡量银发经济好坏的标准是什么？", options: ["赚了多少钱", "老人是不是活得更体面、更有尊严", "老年人口有多少", "智能产品卖了多少"], answer: 1, explain: "评论员说：“衡量标准不在于赚了多少钱，而在于老人们是不是真的活得更体面、更有尊严。”" }
    ]
  },
  {
    id: "l7-tea-negotiation",
    level: 7,
    title: "Haggling over tea",
    zh: "茶叶采购谈判",
    kind: "dialogue",
    setting: "A business negotiation. A supermarket chain's purchasing manager meets the owner of a tea factory and her assistant.",
    speakers: [
      { id: "A", name: "赵经理", role: "supermarket purchasing manager", gender: "m", age: "adult" },
      { id: "B", name: "何总", role: "tea factory owner", gender: "f", age: "adult" },
      { id: "C", name: "小林", role: "何总's assistant", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "何总，您的报价我们仔细看过了。说实话，比我们的预算高出一截。"],
      ["B", "赵经理，一分钱一分货。我们的茶全部有机认证，这个您也清楚。"],
      ["A", "质量我们不怀疑。可超市的顾客对价格很敏感，卖不动就是白搭。"],
      ["B", "那您心里的价位是多少？"],
      ["A", "如果每斤能降百分之十五，首批我们可以订五千斤。"],
      ["C", "何总，降百分之十五的话，我们的利润就几乎没有了。"],
      ["B", "小林，先别急。赵经理，百分之十五确实做不到。"],
      ["B", "不过，如果贵方能把账期从九十天缩短到三十天，价格可以商量。"],
      ["A", "三十天？这个……我们公司的规定一向是九十天，我做不了主。"],
      ["C", "那六十天呢？资金压力小一点，我们也好安排生产。"],
      ["A", "六十天我可以回去争取一下。那价格方面呢？"],
      ["B", "账期六十天的话，我们降百分之八。这是我的底线了。"],
      ["A", "百分之八……何总，您这是一步都不肯多让啊。"],
      ["B", "赵经理，我们是想做长久生意，不是做一锤子买卖。"],
      ["B", "首批卖得好，第二批我们可以再让两个点。"],
      ["A", "好，那就这么定：账期六十天，降百分之八，第二批再谈。"],
      ["C", "我回去就把合同草稿发给您，请法务那边过目。"],
      ["A", "行。何总，合作愉快。"]
    ],
    notes: [
      ["报价", "bàojià", "quoted price"],
      ["一分钱一分货", "yì fēn qián yì fēn huò", "you get what you pay for"],
      ["有机认证", "yǒujī rènzhèng", "organic certification"],
      ["白搭", "báidā", "no use; a waste"],
      ["账期", "zhàngqī", "payment term"],
      ["底线", "dǐxiàn", "bottom line"],
      ["一锤子买卖", "yì chuízi mǎimai", "a one-off deal"],
      ["让两个点", "ràng liǎng ge diǎn", "to concede two percentage points"],
      ["过目", "guòmù", "to look over"]
    ],
    questions: [
      { q: "说“降百分之十五，利润就几乎没有了”的是谁？", options: ["何总", "小林", "赵经理", "超市的法务"], answer: 1, explain: "何总的助理小林说：“何总，降百分之十五的话，我们的利润就几乎没有了。”" },
      { q: "提出“账期六十天”这个折中方案的是谁？", options: ["赵经理", "何总", "何总的助理小林", "超市的法务"], answer: 2, explain: "赵经理说三十天他做不了主，小林接着说：“那六十天呢？”" },
      { q: "“您这是一步都不肯多让啊”表达了赵经理什么态度？", options: ["略带不满，觉得对方让步太少", "非常满意", "非常愤怒，打算放弃合作", "对何总表示同情"], answer: 0, explain: "何总说降百分之八是底线，赵经理说：“百分之八……何总，您这是一步都不肯多让啊。”语气里有些不满，但最后还是接受了。" },
      { q: "双方最后达成了什么协议？", options: ["降价百分之十五，账期九十天", "降价百分之十，账期三十天", "不降价，账期六十天", "降价百分之八，账期六十天，第二批再谈"], answer: 3, explain: "赵经理说：“好，那就这么定：账期六十天，降百分之八，第二批再谈。”" }
    ]
  },
  {
    id: "l7-leak-mediation",
    level: 7,
    title: "Water through the ceiling",
    zh: "漏水纠纷调解",
    kind: "dialogue",
    setting: "A court mediation before a lawsuit. A judge mediates between an elderly man and the young woman who lives in the flat below him.",
    speakers: [
      { id: "A", name: "李法官", role: "mediating judge", gender: "f", age: "adult" },
      { id: "B", name: "张大爷", role: "upstairs neighbour", gender: "m", age: "old" },
      { id: "C", name: "刘女士", role: "downstairs neighbour", gender: "f", age: "young" }
    ],
    lines: [
      ["A", "好，双方都到齐了。今天是诉前调解，咱们心平气和地把事说清楚。"],
      ["A", "刘女士，您先说说情况。"],
      ["C", "法官，我家天花板从三月份开始漏水，墙皮都泡掉了一大片。"],
      ["C", "我上楼找了张大爷三次，他每次都说“知道了”，可就是不修。"],
      ["A", "张大爷，是这么回事吗？"],
      ["B", "法官，我不是不修，我是不知道问题出在哪儿啊。"],
      ["B", "我找人看过，人家说是楼里的老水管，那是公共部分，该物业管。"],
      ["C", "可物业说漏水点就在您家卫生间，明明是您家的事。"],
      ["B", "物业的话你也信？他们就会踢皮球。"],
      ["A", "两位先别争。我们上周请了第三方检测机构，报告出来了。"],
      ["A", "结论是：漏水点在张大爷家卫生间的防水层，确实是老化破损。"],
      ["B", "这……这房子都住了三十年了，老化也不能全怪我吧？"],
      ["A", "您说的也不是没道理，房子老化是客观原因。"],
      ["A", "但是按照规定，自家的防水层由业主自己负责维修。"],
      ["C", "我也不是要为难大爷。只要把漏水修好，再把我家天花板补好就行。"],
      ["B", "那要花多少钱？我一个月退休金就那么点儿。"],
      ["A", "刘女士家的维修报价是四千二。我看这样，"],
      ["A", "防水层张大爷自己找人修，刘女士家的损失，大爷承担三千，"],
      ["A", "剩下的刘女士自己担一点，算是邻里之间互相体谅。您二位看呢？"],
      ["C", "行，远亲不如近邻，我同意。"],
      ["B", "唉，好吧，我认了。小刘，这几个月给你添麻烦了。"]
    ],
    notes: [
      ["诉前调解", "sù qián tiáojiě", "pre-litigation mediation"],
      ["心平气和", "xīn píng qì hé", "calm and even-tempered"],
      ["天花板", "tiānhuābǎn", "ceiling"],
      ["物业", "wùyè", "property management"],
      ["踢皮球", "tī píqiú", "to pass the buck"],
      ["防水层", "fángshuǐcéng", "waterproof layer"],
      ["老化", "lǎohuà", "to deteriorate with age"],
      ["体谅", "tǐliàng", "to show understanding"],
      ["远亲不如近邻", "yuǎnqīn bùrú jìnlín", "a close neighbour is worth more than a distant relative"]
    ],
    questions: [
      { q: "认为漏水是“老水管、公共部分，该物业管”的是谁？", options: ["刘女士", "李法官", "张大爷", "检测机构"], answer: 2, explain: "张大爷说：“人家说是楼里的老水管，那是公共部分，该物业管。”" },
      { q: "“他们就会踢皮球”是谁说的？“他们”指谁？", options: ["刘女士，指张大爷一家", "李法官，指检测机构", "刘女士，指物业", "张大爷，指物业"], answer: 3, explain: "刘女士说物业认为漏水点在张大爷家，张大爷回答：“物业的话你也信？他们就会踢皮球。”" },
      { q: "第三方检测报告的结论是什么？", options: ["漏水是公共水管造成的", "漏水点在张大爷家卫生间的防水层", "刘女士家的天花板本来就有问题", "找不到漏水原因"], answer: 1, explain: "李法官说：“漏水点在张大爷家卫生间的防水层，确实是老化破损。”" },
      { q: "刘女士最后说“远亲不如近邻”，表现出什么态度？", options: ["愿意让一步，维护邻里关系", "对结果非常不满", "打算搬家离开", "认为法官偏向大爷"], answer: 0, explain: "法官提议她自己承担一部分，刘女士说：“行，远亲不如近邻，我同意。”" }
    ]
  },
  {
    id: "l7-neijuan-podcast",
    level: 7,
    title: "Talking about involution",
    zh: "播客：聊聊内卷",
    kind: "interview",
    setting: "A podcast. The host talks with a former big-tech product manager and a secondary-school teacher who is also a father.",
    speakers: [
      { id: "A", name: "阿文", role: "podcast host", gender: "m", age: "young" },
      { id: "B", name: "苏晴", role: "former product manager", gender: "f", age: "young" },
      { id: "C", name: "老高", role: "teacher and father", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "欢迎收听《下班以后》，我是阿文。今天聊一个老生常谈的词：内卷。"],
      ["B", "大家好，我是苏晴，前互联网大厂产品经理，现在……算是“躺平”了吧。"],
      ["C", "大家好，我是老高，在一所中学当老师，也是一个初三孩子的爸爸。"],
      ["A", "苏晴，你为什么离开大厂？是被卷累了吗？"],
      ["B", "怎么说呢，也不完全是累。是那种……看不到意义的累。"],
      ["B", "大家都在加班，不是因为活儿多，是因为领导没走，谁也不敢先走。"],
      ["B", "时间长了，比的不是谁干得好，而是谁熬得久。这就是内卷嘛。"],
      ["C", "嗯，我们教育行业也一样。你补两门课，我就补三门。"],
      ["C", "说句实话，我自己也是这么做的。明知道没用，还是不敢停。"],
      ["A", "为什么不敢停？"],
      ["C", "因为别人都没停啊。你一停，孩子就落后了，这个风险谁担得起？"],
      ["B", "高老师，我说句不太中听的：这种心态恰恰是内卷的根源。"],
      ["C", "话是这么说，可是你没有孩子，站着说话不腰疼。"],
      ["B", "哈哈，这个我认。可我当年就是被这么“卷”出来的，"],
      ["B", "名校、大厂，一路过关斩将，最后发现自己并不快乐。"],
      ["A", "那老高，听了苏晴的经历，你会不会有些动摇？"],
      ["C", "动摇是有的。最近我把孩子的周末课减掉了一门。"],
      ["C", "一小步吧。不过要我完全不管，我还做不到。"],
      ["A", "也许打破内卷，不是一下子掀桌子，而是每个人先松一松手。"]
    ],
    notes: [
      ["老生常谈", "lǎo shēng cháng tán", "a platitude; an old topic"],
      ["内卷", "nèijuǎn", "involution; pointless competition"],
      ["躺平", "tǎngpíng", "lying flat; opting out"],
      ["熬", "áo", "to endure; to stick it out"],
      ["根源", "gēnyuán", "root cause"],
      ["中听", "zhōngtīng", "pleasant to hear"],
      ["站着说话不腰疼", "zhànzhe shuōhuà bù yāoténg", "easy to talk when it isn't your problem"],
      ["过关斩将", "guò guān zhǎn jiàng", "to overcome one obstacle after another"],
      ["动摇", "dòngyáo", "to waver"],
      ["掀桌子", "xiān zhuōzi", "to flip the table; to quit the game"]
    ],
    questions: [
      { q: "苏晴认为大厂加班的真正原因是什么？", options: ["领导没走，谁也不敢先走", "工作量实在太大", "加班费很高", "同事之间关系好"], answer: 0, explain: "苏晴说：“大家都在加班，不是因为活儿多，是因为领导没走，谁也不敢先走。”" },
      { q: "说“明知道没用，还是不敢停”的是谁？指的是什么？", options: ["苏晴，指在大厂加班", "老高，指给孩子报补习课", "阿文，指做播客", "老高，指自己在学校加班"], answer: 1, explain: "老高说：“你补两门课，我就补三门。说句实话，我自己也是这么做的。明知道没用，还是不敢停。”" },
      { q: "老高说苏晴“站着说话不腰疼”，是什么意思？", options: ["苏晴说话声音太大", "苏晴身体不好", "称赞苏晴说得对", "苏晴没有孩子，体会不到当父母的压力"], answer: 3, explain: "老高说：“可是你没有孩子，站着说话不腰疼。”意思是事情不在她身上，说起来容易。" },
      { q: "节目最后，老高的态度有什么变化？", options: ["完全不让孩子补课了", "更加坚定地要多补课", "有所动摇，减了一门周末课，但还不能完全放手", "决定辞职"], answer: 2, explain: "老高说：“最近我把孩子的周末课减掉了一门……不过要我完全不管，我还做不到。”" }
    ]
  },
  {
    id: "l7-old-street-panel",
    level: 7,
    title: "Renovating the old street",
    zh: "老街改造之争",
    kind: "debate",
    setting: "A TV panel on a plan to redevelop a historic street. A heritage expert and the investor's representative disagree.",
    speakers: [
      { id: "A", name: "主持人", role: "host", gender: "f", age: "adult" },
      { id: "B", name: "钱教授", role: "heritage conservation expert", gender: "m", age: "old" },
      { id: "C", name: "冯总", role: "investor's representative", gender: "m", age: "adult" }
    ],
    lines: [
      ["A", "本期《城市对话》讨论南门老街的改造方案。我们请到了两位嘉宾。"],
      ["A", "一位是文物保护专家钱教授，另一位是项目投资方的冯总。"],
      ["A", "冯总，先请您介绍一下方案的核心思路。"],
      ["C", "好。简单说，就是“修旧如旧，引入新业态”。"],
      ["C", "老房子的外立面全部保留，里面改造成民宿、咖啡馆、文创店。"],
      ["B", "冯总说得很好听，可我看了方案，原来的居民要迁走九成。"],
      ["B", "房子还在，人没了，那还叫老街吗？那叫布景。"],
      ["C", "钱教授，恕我直言，那些房子很多已经是危房，住着也不安全啊。"],
      ["C", "居民大多数是愿意搬的，补偿标准高于市场价。"],
      ["B", "愿意搬，不等于应该全搬。一条街的魂，在于街坊邻里的烟火气。"],
      ["A", "钱教授，那您的建议是什么？"],
      ["B", "能不能分步走？先修危房，愿意留下的居民，让他们回迁。"],
      ["C", "这个思路不是不能考虑，可是成本会大大增加，周期也会拉长。"],
      ["C", "投资方也要算账，项目做不下去，最后谁都没好处。"],
      ["B", "算账没错。但文化遗产这笔账，不能只算眼前。"],
      ["A", "冯总，如果保留三成原住民，项目还能运转吗？"],
      ["C", "嗯……三成的话，我们回去可以测算一下，不敢打包票。"],
      ["B", "有这个态度，就比一刀切强多了。"],
      ["A", "看来双方都留了一点余地。我们会继续关注这个项目的进展。"]
    ],
    notes: [
      ["修旧如旧", "xiū jiù rú jiù", "to restore something to its original state"],
      ["业态", "yètài", "type of business"],
      ["外立面", "wàilìmiàn", "facade"],
      ["布景", "bùjǐng", "stage set; backdrop"],
      ["恕我直言", "shù wǒ zhíyán", "forgive my bluntness"],
      ["危房", "wēifáng", "dilapidated, unsafe building"],
      ["烟火气", "yānhuǒqì", "the bustle of everyday life"],
      ["回迁", "huíqiān", "to move back after redevelopment"],
      ["打包票", "dǎ bāopiào", "to guarantee"],
      ["一刀切", "yì dāo qiē", "one-size-fits-all"]
    ],
    questions: [
      { q: "“修旧如旧，引入新业态”是谁对方案的概括？", options: ["钱教授", "主持人", "居民代表", "冯总"], answer: 3, explain: "主持人请冯总介绍方案，冯总说：“简单说，就是‘修旧如旧，引入新业态’。”" },
      { q: "钱教授说老街可能变成“布景”，他担心的是什么？", options: ["房子的外观会被破坏", "游客会太少", "原来的居民大部分被迁走，老街失去生活气息", "民宿价格太贵"], answer: 2, explain: "钱教授说：“原来的居民要迁走九成。房子还在，人没了，那还叫老街吗？那叫布景。”" },
      { q: "冯总认为分步走、让居民回迁的问题在哪里？", options: ["成本会大大增加，周期也会拉长", "居民都不愿意回来", "违反文物保护规定", "政府不同意"], answer: 0, explain: "冯总说：“这个思路不是不能考虑，可是成本会大大增加，周期也会拉长。”" },
      { q: "冯总说“不敢打包票”，表达的是什么态度？", options: ["坚决拒绝", "愿意考虑，但不能保证", "完全同意", "对钱教授很不满"], answer: 1, explain: "冯总说：“三成的话，我们回去可以测算一下，不敢打包票。”钱教授也认为“有这个态度”就比一刀切强。" }
    ]
  },
  {
    id: "l7-declutter-talkshow",
    level: 7,
    title: "Less is more?",
    zh: "断舍离",
    kind: "interview",
    setting: "A TV talk show. The host interviews a professional declutterer, and an older woman in the studio audience pushes back.",
    speakers: [
      { id: "A", name: "主持人", role: "talk-show host", gender: "m", age: "adult" },
      { id: "B", name: "叶子", role: "professional organiser and author", gender: "f", age: "young" },
      { id: "C", name: "观众阿姨", role: "audience member", gender: "f", age: "old" }
    ],
    lines: [
      ["A", "欢迎回到《今夜有话说》。今天的嘉宾叶子，是一位整理收纳师。"],
      ["A", "她的新书《少即是多》上市一个月，就卖了二十万册。"],
      ["B", "谢谢主持人。其实我一开始也是个“囤积狂”，衣柜塞得关不上门。"],
      ["A", "那后来是什么让你改变了？"],
      ["B", "有一次搬家，我整整打包了八十个箱子，可真正用到的不到十箱。"],
      ["B", "那一刻我就想，我到底是在拥有东西，还是被东西拥有？"],
      ["A", "好，我们现场有位观众想提个问题。阿姨，您请。"],
      ["C", "叶老师，我说句实在话，您这一套我不太认同。"],
      ["C", "我们那代人苦过来的，一个塑料袋都舍不得扔，怕以后用得着。"],
      ["B", "阿姨，我特别理解。节约是美德，我一点也不反对。"],
      ["B", "可是东西堆在那儿不用，其实也是一种浪费，对吧？"],
      ["C", "话是这么说，可是那些旧东西，都是有念想的。"],
      ["C", "我老伴儿的一件旧棉袄，我留了十几年，那能扔吗？"],
      ["B", "当然不能。我说的“断舍离”，不是什么都扔。"],
      ["B", "有感情的东西，好好留着；没感情又没用的，才该放手。"],
      ["A", "这么说，两位其实也没有那么大的分歧？"],
      ["C", "嗯，听她这么一说，倒也在理。不过那些塑料袋我还是留着。"],
      ["A", "哈哈，看来阿姨是“有保留地同意”。好，我们休息一下，马上回来。"]
    ],
    notes: [
      ["收纳", "shōunà", "storage; organising"],
      ["囤积", "túnjī", "to hoard"],
      ["打包", "dǎbāo", "to pack up"],
      ["美德", "měidé", "virtue"],
      ["念想", "niànxiang", "something to remember someone by"],
      ["棉袄", "mián'ǎo", "padded cotton jacket"],
      ["断舍离", "duàn shě lí", "decluttering (cut off, discard, let go)"],
      ["分歧", "fēnqí", "disagreement"],
      ["在理", "zàilǐ", "reasonable"]
    ],
    questions: [
      { q: "叶子是因为什么事开始改变的？", options: ["读了一本书", "搬家时发现打包的东西大部分用不上", "观众阿姨给她的建议", "主持人请她上节目"], answer: 1, explain: "叶子说：“有一次搬家，我整整打包了八十个箱子，可真正用到的不到十箱。”" },
      { q: "“到底是在拥有东西，还是被东西拥有”这句话是谁说的？", options: ["叶子", "主持人", "观众阿姨", "阿姨的老伴"], answer: 0, explain: "这是叶子讲搬家经历时说的：“那一刻我就想，我到底是在拥有东西，还是被东西拥有？”" },
      { q: "阿姨为什么舍不得扔旧东西？", options: ["她想卖掉换钱", "叶子建议她留着", "她们那代人习惯节约，而且旧东西有念想", "她家地方很大"], answer: 2, explain: "阿姨说：“一个塑料袋都舍不得扔，怕以后用得着”，又说“那些旧东西，都是有念想的”。" },
      { q: "最后阿姨对叶子的观点是什么态度？", options: ["完全反对", "完全接受，回家就扔东西", "毫无兴趣", "部分认同，但塑料袋还是要留着"], answer: 3, explain: "阿姨说：“听她这么一说，倒也在理。不过那些塑料袋我还是留着。”主持人称之为“有保留地同意”。" }
    ]
  },
  {
    id: "l7-crosstalk-health",
    level: 7,
    title: "Health obsession",
    zh: "相声：养生",
    kind: "dialogue",
    setting: "A crosstalk (xiangsheng) routine. 小孟 is the lead comedian who brags about his health regime; 老赵 is the straight man who mocks it.",
    speakers: [
      { id: "A", name: "老赵", role: "straight man (捧哏)", gender: "m", age: "adult" },
      { id: "B", name: "小孟", role: "lead comedian (逗哏)", gender: "m", age: "young" }
    ],
    lines: [
      ["A", "您最近气色不错啊！"],
      ["B", "那是，我现在讲究养生。"],
      ["A", "哟，养生？说说，您都怎么养？"],
      ["B", "早上起来，先喝一杯温水，不能凉，也不能烫，得四十度整。"],
      ["A", "还整四十度？您拿温度计量啊？"],
      ["B", "那当然！差一度都不行。"],
      ["A", "您这哪是喝水，您这是做实验呢。"],
      ["B", "然后泡枸杞。保温杯里泡枸杞，这是标配。"],
      ["A", "嗯，这个我知道，中年人三件宝：保温杯、枸杞、护膝。"],
      ["B", "中午吃饭，荤素搭配，每口嚼三十六下。"],
      ["A", "三十六下？那一顿饭得吃多久？"],
      ["B", "两个钟头。吃完了正好接着吃晚饭。"],
      ["A", "嗨！您这一天净吃饭了！"],
      ["B", "晚上九点准时睡觉，雷打不动。"],
      ["A", "这个好，早睡早起身体好。"],
      ["B", "就是睡不着。躺下就想：今天那杯水，会不会是四十一度？"],
      ["A", "得，您这是养生养出心病来了！"],
      ["B", "所以我明天去医院，挂个专家号，看看失眠。"],
      ["A", "我看您不用挂专家号，您把温度计扔了就全好了！"]
    ],
    notes: [
      ["气色", "qìsè", "complexion; how healthy one looks"],
      ["养生", "yǎngshēng", "to look after one's health"],
      ["枸杞", "gǒuqǐ", "goji berry"],
      ["保温杯", "bǎowēnbēi", "thermos cup"],
      ["标配", "biāopèi", "standard equipment"],
      ["荤素搭配", "hūn sù dāpèi", "a balance of meat and vegetables"],
      ["雷打不动", "léi dǎ bú dòng", "unshakeable; without fail"],
      ["心病", "xīnbìng", "anxiety; a weight on one's mind"],
      ["失眠", "shīmián", "insomnia"]
    ],
    questions: [
      { q: "说自己“讲究养生”的是谁？", options: ["捧哏老赵", "两个人都是", "逗哏小孟", "小孟的医生"], answer: 2, explain: "老赵说“您最近气色不错啊”，小孟回答：“那是，我现在讲究养生。”" },
      { q: "“您这哪是喝水，您这是做实验呢”是谁说的？带着什么语气？", options: ["小孟，很自豪", "老赵，很佩服", "小孟，很后悔", "老赵，带着调侃"], answer: 3, explain: "小孟说喝水要四十度整、差一度都不行，老赵调侃他：“您这哪是喝水，您这是做实验呢。”" },
      { q: "小孟晚上为什么睡不着？", options: ["枸杞喝多了", "老想着白天那杯水是不是四十一度", "晚饭吃得太晚", "邻居太吵"], answer: 1, explain: "小孟说：“就是睡不着。躺下就想：今天那杯水，会不会是四十一度？”" },
      { q: "这段相声主要讽刺的是什么？", options: ["过分讲究养生，反而带来新的烦恼", "医院挂号太难", "中年人不注意身体", "年轻人不吃早饭"], answer: 0, explain: "老赵总结：“得，您这是养生养出心病来了！”" }
    ]
  },
  {
    id: "l7-pastry-shop-drama",
    level: 7,
    title: "The old pastry shop",
    zh: "老字号的去留",
    kind: "story",
    setting: "A radio drama scene. In a century-old pastry shop, the owner's daughter wants to expand with investors; the old master and his senior apprentice react.",
    speakers: [
      { id: "A", name: "秦师傅", role: "old pastry master, shop owner", gender: "m", age: "old" },
      { id: "B", name: "秦岚", role: "his daughter", gender: "f", age: "adult" },
      { id: "C", name: "大刘", role: "senior apprentice", gender: "m", age: "adult" }
    ],
    lines: [
      ["B", "爸，投资方的条件我都谈好了。三年开五十家分店，估值翻十倍。"],
      ["A", "五十家？一个“稻香斋”，你要变出五十个来？"],
      ["B", "现在是什么年代了？酒香也怕巷子深。不扩张，迟早被淘汰。"],
      ["A", "我做了一辈子点心，就明白一个理：手艺这东西，急不得。"],
      ["C", "师父，岚姐说的也不是没道理。上个月咱们门口排队的，"],
      ["C", "一半是冲着网上来的。"],
      ["A", "大刘，你也跟着她起哄？"],
      ["C", "我不是起哄。我是怕，等咱们这代人老了，这门手艺就没人接了。"],
      ["A", "那开五十家店，谁来做？你一个人做得过来吗？"],
      ["B", "中央工厂统一生产，配方标准化，口味保证一样。"],
      ["A", "标准化？枣泥要炒几个钟头，火候全凭手感，你怎么标准化？"],
      ["B", "爸，您这是老黄历了。现在的设备，温度能精确到零点一度。"],
      ["A", "设备再准，也没有心。"],
      ["C", "师父，要不这样：核心的几样点心，还是咱们店里手工做，"],
      ["C", "别的新品，交给工厂。老店不动，招牌不倒。"],
      ["B", "大刘这个主意，我觉得投资方能接受。"],
      ["A", "哼，说来说去，还是要开。"],
      ["A", "行吧，我把话撂这儿：枣泥酥，只能在这条街上做。谁也别想拿走。"],
      ["B", "爸，谢谢您。我保证，“稻香斋”三个字不会砸在我手里。"]
    ],
    notes: [
      ["老字号", "lǎozìhào", "time-honoured brand"],
      ["估值", "gūzhí", "valuation"],
      ["酒香也怕巷子深", "jiǔ xiāng yě pà xiàngzi shēn", "even good wine needs advertising"],
      ["淘汰", "táotài", "to be eliminated"],
      ["起哄", "qǐhòng", "to egg someone on; to stir things up"],
      ["火候", "huǒhou", "control of heat; timing"],
      ["老黄历", "lǎo huánglì", "outdated thinking"],
      ["招牌", "zhāopai", "shop sign; brand"],
      ["撂", "liào", "to put down; (here) to state firmly"],
      ["砸在手里", "zá zài shǒu li", "to ruin something entrusted to one"]
    ],
    questions: [
      { q: "说“酒香也怕巷子深”的是谁？意思是什么？", options: ["秦师傅：好东西不用宣传", "大刘：手艺要传下去", "秦师傅：店要开在大街上", "秦岚：东西再好也需要推广和扩张"], answer: 3, explain: "秦岚说：“现在是什么年代了？酒香也怕巷子深。不扩张，迟早被淘汰。”" },
      { q: "大刘支持扩张，他主要担心什么？", options: ["店里生意太差", "这门手艺以后没人接", "投资方会撤资", "排队的人太多"], answer: 1, explain: "大刘说：“我是怕，等咱们这代人老了，这门手艺就没人接了。”" },
      { q: "“设备再准，也没有心”反映了秦师傅的什么观点？", options: ["手艺靠人的经验和用心，机器代替不了", "设备太贵", "温度并不重要", "他不会用新设备"], answer: 0, explain: "秦岚说设备温度能精确到零点一度，秦师傅回答：“设备再准，也没有心。”他认为火候“全凭手感”。" },
      { q: "最后的折中方案是谁提出的？内容是什么？", options: ["秦岚：全部交给工厂生产", "秦师傅：只开五家分店", "大刘：核心点心店里手工做，新品交给工厂", "投资方：暂缓扩张"], answer: 2, explain: "大刘说：“核心的几样点心，还是咱们店里手工做，别的新品，交给工厂。”" }
    ]
  }
]);

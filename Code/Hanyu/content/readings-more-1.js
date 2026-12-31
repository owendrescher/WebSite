/* More graded readings, HSK 1–3. */
window.HY_READINGS = (window.HY_READINGS || []).concat([
  /* ───────────── Level 1 ───────────── */
  {
    id: "r1-receipt",
    level: 1,
    title: "A supermarket receipt",
    zh: "超市小票",
    kind: "receipt",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "好又多超市",
      "2026年5月8日",
      "苹果　2斤　¥10.00",
      "牛奶　1盒　¥6.50",
      "面包　2个　¥8.00",
      "水　3瓶　¥6.00",
      "合计：¥30.50",
      "收款：¥50.00",
      "找零：¥19.50",
      "谢谢光临，欢迎再来！"
    ],
    notes: [
      ["超市", "chāoshì", "supermarket"],
      ["斤", "jīn", "jin (half a kilogram)"],
      ["盒", "hé", "box, carton"],
      ["瓶", "píng", "bottle"],
      ["合计", "héjì", "total"],
      ["收款", "shōukuǎn", "amount received"],
      ["找零", "zhǎolíng", "change (money given back)"],
      ["光临", "guānglín", "to visit (polite)"]
    ],
    questions: [
      { q: "How much does one bottle of water cost?", options: ["6 yuan", "3 yuan", "2 yuan", "1 yuan"], answer: 2, explain: "水　3瓶　¥6.00: 6 ÷ 3 = 2 yuan a bottle." },
      { q: "How much money did the customer hand over?", options: ["30.50 yuan", "19.50 yuan", "20 yuan", "50 yuan"], answer: 3, explain: "收款：¥50.00: the shop received 50 yuan." },
      { q: "Which item cost the most in total?", options: ["Apples", "Bread", "Milk", "Water"], answer: 0, explain: "苹果　2斤　¥10.00 is the biggest line." },
      { q: "How much is one loaf of bread?", options: ["8 yuan", "4 yuan", "2 yuan", "6.50 yuan"], answer: 1, explain: "面包　2个　¥8.00: 8 ÷ 2 = 4 yuan each." }
    ]
  },
  {
    id: "r1-timetable",
    level: 1,
    title: "A Monday class timetable",
    zh: "星期一课表",
    kind: "schedule",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "北京路小学　三年级二班　星期一课表",
      "8:00—8:45　汉语",
      "9:00—9:45　数学",
      "10:00—10:45　英语",
      "11:00—11:45　音乐",
      "12:00—13:30　午饭",
      "13:30—14:15　体育",
      "下午两点半放学"
    ],
    notes: [
      ["年级", "niánjí", "grade, year (at school)"],
      ["班", "bān", "class (group of students)"],
      ["课表", "kèbiǎo", "timetable"],
      ["数学", "shùxué", "maths"],
      ["音乐", "yīnyuè", "music"],
      ["体育", "tǐyù", "PE, sports"],
      ["放学", "fàngxué", "school lets out"]
    ],
    questions: [
      { q: "What is the first class on Monday?", options: ["Chinese", "Maths", "English", "PE"], answer: 0, explain: "8:00—8:45　汉语." },
      { q: "How long is each class?", options: ["30 minutes", "1 hour", "90 minutes", "45 minutes"], answer: 3, explain: "8:00—8:45, 9:00—9:45 … each class is 45 minutes." },
      { q: "What class do they have at 11 o'clock?", options: ["PE", "Music", "Maths", "English"], answer: 1, explain: "11:00—11:45　音乐." },
      { q: "How long is the lunch break?", options: ["1 hour", "2 hours", "An hour and a half", "45 minutes"], answer: 2, explain: "12:00—13:30　午饭 = 90 minutes." }
    ]
  },
  {
    id: "r1-lost-cat",
    level: 1,
    title: "A lost-cat notice",
    zh: "找猫",
    kind: "notice",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "找猫",
      "我的小猫不见了！",
      "它叫“米米”，是一只白猫，三岁。",
      "上个星期六下午，它在我家后面的小商店前面不见了。",
      "看见它的人，请给我打电话：138 1234 5678",
      "谢谢你们！",
      "李小明　5月12日（星期一）"
    ],
    notes: [
      ["找", "zhǎo", "to look for"],
      ["不见了", "bú jiàn le", "to be missing, lost"],
      ["只", "zhī", "measure word for animals"],
      ["白", "bái", "white"]
    ],
    questions: [
      { q: "What colour is Mimi?", options: ["Black", "Grey", "Orange", "White"], answer: 3, explain: "是一只白猫: a white cat." },
      { q: "Where did the cat go missing?", options: ["At school", "In front of a small shop behind Li Xiaoming's home", "At the train station", "Inside the home"], answer: 1, explain: "它在我家后面的小商店前面不见了." },
      { q: "Li Xiaoming wrote this on Monday. For how many days has the cat been lost?", options: ["One day", "Three days", "Two days", "A week"], answer: 2, explain: "Lost 上个星期六, notice dated 星期一: Saturday → Monday = 2 days." },
      { q: "What should you do if you see the cat?", options: ["Phone Li Xiaoming", "Take it to school", "Give it some food", "Take it to the shop"], answer: 0, explain: "看见它的人，请给我打电话." }
    ]
  },
  {
    id: "r1-invite",
    level: 1,
    title: "A birthday party invitation",
    zh: "生日邀请",
    kind: "invitation",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "请你来我家！",
      "这个星期六是我的生日，我十八岁了。",
      "时间：星期六下午六点",
      "地点：我家（学校后面，大学路8号）",
      "我们一起吃饭、喝茶、看电影。",
      "不要买东西，你来就好！",
      "小雨"
    ],
    notes: [
      ["生日", "shēngrì", "birthday"],
      ["地点", "dìdiǎn", "place, venue"],
      ["后面", "hòumiàn", "behind"],
      ["路", "lù", "road"],
      ["一起", "yìqǐ", "together"]
    ],
    questions: [
      { q: "On which day is the party?", options: ["Friday", "Sunday", "Saturday", "Monday"], answer: 2, explain: "时间：星期六下午六点." },
      { q: "How old was Xiaoyu last year?", options: ["16", "17", "18", "19"], answer: 1, explain: "我十八岁了: turning 18 now, so 17 last year." },
      { q: "What should guests bring?", options: ["A present", "Some food", "Tea", "Nothing, just come"], answer: 3, explain: "不要买东西，你来就好！" },
      { q: "Where is Xiaoyu's home?", options: ["Behind the school", "In front of the school", "Next to a cinema", "Inside the university"], answer: 0, explain: "地点：我家（学校后面）." }
    ]
  },

  /* ───────────── Level 2 ───────────── */
  {
    id: "r2-bus",
    level: 2,
    title: "A bus route sign",
    zh: "公交站牌",
    kind: "sign",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "18路公交车",
      "首班车 6:00　末班车 22:30",
      "票价：2元　学生1元",
      "火车站 → 人民医院 → 中山公园 → 市图书馆 → 北京大学 → 西山",
      "每10分钟一班，从火车站到西山大约需要50分钟。",
      "上车请排队，请给老人和孩子让座。"
    ],
    notes: [
      ["公交车", "gōngjiāochē", "city bus"],
      ["首班车", "shǒubānchē", "first bus of the day"],
      ["末班车", "mòbānchē", "last bus of the day"],
      ["票价", "piàojià", "fare"],
      ["图书馆", "túshūguǎn", "library"],
      ["大约", "dàyuē", "about, roughly"],
      ["排队", "páiduì", "to queue"],
      ["让座", "ràngzuò", "to give up one's seat"]
    ],
    questions: [
      { q: "When does the last bus leave?", options: ["6:00", "22:30", "22:00", "20:30"], answer: 1, explain: "末班车 22:30." },
      { q: "Two adults and one student take the bus. How much do they pay in total?", options: ["5 yuan", "4 yuan", "6 yuan", "3 yuan"], answer: 0, explain: "票价：2元　学生1元: 2 + 2 + 1 = 5 yuan." },
      { q: "You get on at the hospital and get off at Peking University. How many stops do you ride?", options: ["2", "4", "5", "3"], answer: 3, explain: "人民医院 → 中山公园 → 市图书馆 → 北京大学 = 3 stops." },
      { q: "Who should passengers give their seats to?", options: ["Students", "Tourists", "Old people and children", "The driver"], answer: 2, explain: "请给老人和孩子让座." }
    ]
  },
  {
    id: "r2-recipe",
    level: 2,
    title: "Egg fried rice for two",
    zh: "蛋炒饭",
    kind: "recipe",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "蛋炒饭（两人份）",
      "准备：米饭两碗、鸡蛋三个、葱一根、盐和油少量。",
      "做法：",
      "1. 把鸡蛋打在碗里，放一点儿盐，搅匀。",
      "2. 锅里放油，油热了以后，把鸡蛋放进去炒熟，拿出来。",
      "3. 再放一点儿油，放米饭，炒三分钟。",
      "4. 把鸡蛋和葱放进去，加盐，再炒一分钟就好了。",
      "小提示：用前一天的米饭做，更好吃！"
    ],
    notes: [
      ["炒", "chǎo", "to stir-fry"],
      ["份", "fèn", "portion"],
      ["葱", "cōng", "spring onion"],
      ["盐", "yán", "salt"],
      ["搅匀", "jiǎoyún", "to stir until even, beat"],
      ["锅", "guō", "wok, pan"],
      ["熟", "shú", "cooked, done"],
      ["提示", "tíshì", "tip, hint"]
    ],
    questions: [
      { q: "You want to cook this for four people. How many eggs do you need?", options: ["Three", "Four", "Five", "Six"], answer: 3, explain: "两人份 uses 鸡蛋三个; four people is double: 3 × 2 = 6." },
      { q: "What do you do with the eggs once they are cooked in step 2?", options: ["Add the rice to them", "Add the spring onion", "Take them out of the wok", "Add more salt"], answer: 2, explain: "把鸡蛋放进去炒熟，拿出来." },
      { q: "After the rice goes into the wok, how much longer does it cook?", options: ["About four minutes", "One minute", "Three minutes", "Ten minutes"], answer: 0, explain: "炒三分钟, then 再炒一分钟: 3 + 1 = 4 minutes." },
      { q: "What rice does the tip recommend?", options: ["Freshly cooked rice", "Rice from the day before", "Brown rice", "Rice cooked with salt"], answer: 1, explain: "小提示：用前一天的米饭做，更好吃！" }
    ]
  },
  {
    id: "r2-rent",
    level: 2,
    title: "Flat for rent",
    zh: "房屋出租",
    kind: "ad",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "出租",
      "花园小区5号楼，两室一厅，七层，有电梯。离地铁站走路只要五分钟，附近有超市和医院。",
      "房间很干净，家具、电视、冰箱、洗衣机都有，可以马上住。",
      "每月3000元，一次付三个月。不能养宠物。",
      "有意者请联系张先生：139 1234 5678（晚上七点以后）"
    ],
    notes: [
      ["出租", "chūzū", "for rent"],
      ["两室一厅", "liǎng shì yì tīng", "two bedrooms and a living room"],
      ["家具", "jiājù", "furniture"],
      ["冰箱", "bīngxiāng", "fridge"],
      ["洗衣机", "xǐyījī", "washing machine"],
      ["付", "fù", "to pay"],
      ["宠物", "chǒngwù", "pet"],
      ["有意者", "yǒuyìzhě", "anyone interested"]
    ],
    questions: [
      { q: "How much must a new tenant pay the first time?", options: ["9,000 yuan", "3,000 yuan", "6,000 yuan", "12,000 yuan"], answer: 0, explain: "每月3000元，一次付三个月: 3,000 × 3 = 9,000." },
      { q: "How far is the flat from the subway?", options: ["A ten-minute bus ride", "A five-minute walk", "It is right downstairs", "A fifteen-minute walk"], answer: 1, explain: "离地铁站走路只要五分钟." },
      { q: "Who would NOT be able to rent this flat?", options: ["A family with a baby", "A student", "Someone with a dog", "Someone without a car"], answer: 2, explain: "不能养宠物, no pets allowed." },
      { q: "When should you phone Mr Zhang?", options: ["Any time", "Before noon", "Only at weekends", "After 7 p.m."], answer: 3, explain: "（晚上七点以后）." }
    ]
  },
  {
    id: "r2-cinema",
    level: 2,
    title: "Today's cinema schedule",
    zh: "电影院排片表",
    kind: "schedule",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "星光电影院　今日排片（12月20日）",
      "《大海》　1号厅　10:30　14:00　19:30　¥35",
      "《我的老师》　2号厅　13:15　18:00　¥40",
      "《熊猫回家》（动画）　3号厅　9:50　15:20　¥30　儿童半价",
      "每部电影大约两个小时。",
      "星期二全天所有电影 ¥25。",
      "电影开始以后十五分钟不能进场。",
      "买票请到一楼。"
    ],
    notes: [
      ["电影院", "diànyǐngyuàn", "cinema"],
      ["排片", "páipiàn", "screening schedule"],
      ["厅", "tīng", "hall, screen"],
      ["动画", "dònghuà", "animation, cartoon"],
      ["儿童", "értóng", "children"],
      ["半价", "bànjià", "half price"],
      ["进场", "jìnchǎng", "to enter the hall"]
    ],
    questions: [
      { q: "A mother and her child watch 熊猫回家 today. How much do they pay?", options: ["60 yuan", "30 yuan", "45 yuan", "15 yuan"], answer: 2, explain: "¥30　儿童半价: 30 + 15 = 45 yuan." },
      { q: "Which film can you see at 7:30 in the evening?", options: ["我的老师", "熊猫回家", "None of them", "大海"], answer: 3, explain: "《大海》 … 19:30." },
      { q: "You arrive at 14:20 for the 14:00 showing of 大海. What happens?", options: ["You can go in", "You can't go in: you are more than 15 minutes late", "You get half price", "You can watch it in hall 2"], answer: 1, explain: "电影开始以后十五分钟不能进场; 14:20 is 20 minutes late." },
      { q: "About when does the 18:00 showing of 我的老师 finish?", options: ["About 20:00", "About 19:00", "About 21:30", "About 18:45"], answer: 0, explain: "每部电影大约两个小时: 18:00 + 2 hours ≈ 20:00." }
    ]
  },

  /* ───────────── Level 3 ───────────── */
  {
    id: "r3-rabbit-tree",
    level: 3,
    title: "Waiting by the tree for a rabbit",
    zh: "守株待兔",
    kind: "fable",
    source: "Simple retelling of a traditional fable (from 《韩非子》), written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "从前，宋国有一个农民，每天都在地里干活。他的地边上有一棵大树。",
      "有一天，他正在干活，忽然看见一只兔子从远处跑过来。兔子跑得太快，一下子撞在树上，死了。农民没花一点儿力气，就得到了一只兔子，高兴极了。",
      "他想：“要是每天都能捡到一只兔子，我就不用这么辛苦地干活了。”从那天起，他不再种地，每天坐在树下等兔子。",
      "一天天过去了，再也没有兔子撞到树上。他地里的草越长越高，庄稼都死了。别人都笑他。",
      "这就是成语“守株待兔”的故事。它告诉我们：不努力，只想等好运气，是不会成功的。"
    ],
    notes: [
      ["农民", "nóngmín", "farmer"],
      ["兔子", "tùzi", "rabbit"],
      ["撞", "zhuàng", "to bump into, crash into"],
      ["力气", "lìqi", "strength, effort"],
      ["捡", "jiǎn", "to pick up"],
      ["辛苦", "xīnkǔ", "hard, toilsome"],
      ["庄稼", "zhuāngjia", "crops"],
      ["成语", "chéngyǔ", "four-character idiom"]
    ],
    questions: [
      { q: "How did the farmer get the first rabbit?", options: ["He caught it with a net", "It ran into the tree and died", "He bought it at the market", "A neighbour gave it to him"], answer: 1, explain: "兔子跑得太快，一下子撞在树上，死了." },
      { q: "How many rabbits did the farmer get in the whole story?", options: ["Only one", "Two", "One every day", "None"], answer: 0, explain: "After the first one, 再也没有兔子撞到树上." },
      { q: "Why did he stop working in his fields?", options: ["He was ill", "He had sold his land", "It was winter", "He hoped to pick up a rabbit every day without working"], answer: 3, explain: "“要是每天都能捡到一只兔子，我就不用这么辛苦地干活了。”" },
      { q: "What happened to his fields in the end?", options: ["They were full of crops", "His neighbours farmed them", "Weeds grew tall and the crops died", "A river flooded them"], answer: 2, explain: "他地里的草越长越高，庄稼都死了." }
    ]
  },
  {
    id: "r3-kids-poems",
    level: 3,
    title: "Three Tang poems every child knows",
    zh: "小学古诗三首",
    kind: "poem",
    source: "骆宾王《咏鹅》; 王之涣 (688–742)《登鹳雀楼》; 李绅《悯农》 — Tang dynasty (public domain); intro line written for this app",
    authentic: true,
    layout: "lines",
    paras: [
      "中国的孩子很小就开始背古诗。下面三首短诗都在小学课本里，很多人到老了还会背。每首诗只有二十个字左右，但是写得非常美。",
      "咏鹅　骆宾王",
      "鹅，鹅，鹅，曲项向天歌。",
      "白毛浮绿水，红掌拨清波。",
      "登鹳雀楼　王之涣",
      "白日依山尽，黄河入海流。",
      "欲穷千里目，更上一层楼。",
      "悯农　李绅",
      "锄禾日当午，汗滴禾下土。",
      "谁知盘中餐，粒粒皆辛苦。"
    ],
    notes: [
      ["背", "bèi", "to recite from memory"],
      ["曲项", "qū xiàng", "curved neck"],
      ["掌", "zhǎng", "webbed foot (of a bird)"],
      ["拨", "bō", "to push, paddle"],
      ["依山尽", "yī shān jìn", "sinks behind the mountains"],
      ["欲穷千里目", "yù qióng qiān lǐ mù", "wishing to see a thousand li away"],
      ["锄禾", "chú hé", "to hoe the crops"],
      ["粒粒皆辛苦", "lìlì jiē xīnkǔ", "every grain is hard-won"]
    ],
    questions: [
      { q: "In 咏鹅, what colour are the goose's feet?", options: ["White", "Green", "Yellow", "Red"], answer: 3, explain: "红掌拨清波: red feet paddle the clear water." },
      { q: "白日依山尽 describes which time of day?", options: ["Early morning", "Noon", "Sunset", "Midnight"], answer: 2, explain: "The sun (白日) sinks behind the mountains (依山尽): evening." },
      { q: "What does the poet of 登鹳雀楼 do to see farther?", options: ["Climb one more storey of the tower", "Walk to the sea", "Climb the mountain", "Wait for the next morning"], answer: 0, explain: "欲穷千里目，更上一层楼." },
      { q: "What does 悯农 remind us?", options: ["Farmers are rich", "Every grain of our food comes from hard work", "Lunch should be eaten at noon", "Rice grows very quickly"], answer: 1, explain: "谁知盘中餐，粒粒皆辛苦." }
    ]
  },
  {
    id: "r3-hotel",
    level: 3,
    title: "Hotel check-in card",
    zh: "酒店入住须知",
    kind: "notice",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "lines",
    paras: [
      "欢迎入住海景酒店",
      "房间号：1208　入住：12月24日　退房：12月27日",
      "早餐：二楼餐厅，每天7:00—10:00，房价包含早餐。",
      "无线网络：HaiJing-Guest　密码在房卡背面。",
      "退房时间是中午十二点以前。如果需要晚一点儿退房，请提前跟前台说：下午两点以前退房不收费，两点到六点加收半天房费。",
      "游泳池在三楼，开放时间：早上六点到晚上九点。",
      "如果有任何问题，请拨打前台电话：8000。祝您住得愉快！"
    ],
    notes: [
      ["入住", "rùzhù", "to check in, stay"],
      ["退房", "tuìfáng", "to check out"],
      ["包含", "bāohán", "to include"],
      ["密码", "mìmǎ", "password"],
      ["前台", "qiántái", "front desk"],
      ["收费", "shōufèi", "to charge a fee"],
      ["加收", "jiāshōu", "to charge extra"],
      ["愉快", "yúkuài", "pleasant, happy"]
    ],
    questions: [
      { q: "How many nights is the guest staying?", options: ["Three", "Two", "Four", "Five"], answer: 0, explain: "入住：12月24日　退房：12月27日: the nights of the 24th, 25th and 26th." },
      { q: "Where can the guest find the Wi-Fi password?", options: ["At the front desk", "In the restaurant", "On the TV", "On the back of the room card"], answer: 3, explain: "密码在房卡背面." },
      { q: "The guest checks out at 4 p.m. on the 27th. What happens?", options: ["No extra charge", "They pay an extra half day", "They pay a full extra day", "It is not allowed"], answer: 1, explain: "两点到六点加收半天房费; 4 p.m. is between two and six." },
      { q: "How much does breakfast cost?", options: ["50 yuan a day", "Half price", "Nothing extra: it is included", "It depends on the day"], answer: 2, explain: "房价包含早餐." }
    ]
  },
  {
    id: "r3-postcard",
    level: 3,
    title: "A postcard from Xi'an",
    zh: "西安来的明信片",
    kind: "letter",
    source: "Everyday-style text written for this app",
    authentic: false,
    layout: "prose",
    paras: [
      "亲爱的妈妈：",
      "我现在在西安，这是我来中国以后第一次一个人旅行。西安比我想的大多了，到处都是历史。昨天我去看了兵马俑，人特别多，我排了一个小时的队才进去。不过，看到那么多两千多年前的陶俑，我觉得排队也值得。",
      "今天早上我在城墙上骑自行车，一圈差不多十四公里，我骑了两个半小时，累坏了！晚上去回民街吃了羊肉泡馍，又便宜又好吃。",
      "后天我坐高铁回北京，四个多小时就到。别担心，我很好。",
      "爱你的女儿　安娜",
      "10月3日"
    ],
    notes: [
      ["兵马俑", "bīngmǎyǒng", "Terracotta Warriors"],
      ["陶俑", "táoyǒng", "pottery figures"],
      ["值得", "zhíde", "to be worth it"],
      ["城墙", "chéngqiáng", "city wall"],
      ["圈", "quān", "lap, circuit"],
      ["累坏了", "lèi huài le", "worn out"],
      ["羊肉泡馍", "yángròu pàomó", "lamb soup with torn flatbread"],
      ["担心", "dānxīn", "to worry"]
    ],
    questions: [
      { q: "Why did Anna feel the long queue was worth it?", options: ["The tickets were free", "She saw so many figures over 2,000 years old", "She met new friends in the queue", "It was cool inside"], answer: 1, explain: "看到那么多两千多年前的陶俑，我觉得排队也值得." },
      { q: "How long did it take her to ride around the city wall?", options: ["Two and a half hours", "Fourteen hours", "One hour", "Four hours"], answer: 0, explain: "我骑了两个半小时." },
      { q: "On what date will Anna take the train back to Beijing?", options: ["October 3", "October 4", "October 5", "October 7"], answer: 2, explain: "Written 10月3日; 后天 (the day after tomorrow) = October 5." },
      { q: "What is special about this trip for Anna?", options: ["It is her first time in China", "It is her first high-speed train ride", "It is her first time eating lamb", "It is her first time travelling alone in China"], answer: 3, explain: "这是我来中国以后第一次一个人旅行." }
    ]
  }
]);

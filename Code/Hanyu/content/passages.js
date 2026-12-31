/* Graded reading passages for "read aloud" and "typing" practice.
   Each sentence: [Chinese, pinyin, English]. Original texts, HSK levels 1–7 (7 = HSK 7–9). */
window.HY_PASSAGES = [
  {
    id: "p1-family",
    level: 1,
    title: "My family",
    zh: "我的家",
    genre: "self-intro",
    sentences: [
      ["我叫王明，是北京人。", "Wǒ jiào Wáng Míng, shì Běijīng rén.", "My name is Wang Ming, and I'm from Beijing."],
      ["我家有四口人。", "Wǒ jiā yǒu sì kǒu rén.", "There are four people in my family."],
      ["爸爸是医生，妈妈是老师。", "Bàba shì yīshēng, māma shì lǎoshī.", "My dad is a doctor and my mum is a teacher."],
      ["我有一个妹妹。", "Wǒ yǒu yí ge mèimei.", "I have a younger sister."],
      ["她今年六岁，很喜欢猫。", "Tā jīnnián liù suì, hěn xǐhuan māo.", "She's six this year and loves cats."],
      ["我们都很爱我们的家。", "Wǒmen dōu hěn ài wǒmen de jiā.", "We all love our family very much."]
    ],
    questions: [
      { q: "What does Wang Ming's mother do?", options: ["She is a doctor", "She is a teacher", "She is a student", "She is a waitress"], answer: 1, explain: "“爸爸是医生，妈妈是老师。”" },
      { q: "How many people are there in Wang Ming's family?", options: ["Three", "Six", "Four", "Five"], answer: 2, explain: "“我家有四口人。”" },
      { q: "What do we learn about his younger sister?", options: ["She is six and loves cats", "She is a teacher", "She lives in Shanghai", "She is older than him"], answer: 0, explain: "“她今年六岁，很喜欢猫。”" }
    ]
  },
  {
    id: "p1-restaurant",
    level: 1,
    title: "Ordering food",
    zh: "点菜",
    genre: "dialogue",
    sentences: [
      ["服务员：你好！你想吃什么？", "Fúwùyuán: Nǐ hǎo! Nǐ xiǎng chī shénme?", "Waiter: Hello! What would you like to eat?"],
      ["小李：我要一碗米饭和一个菜。", "Xiǎo Lǐ: Wǒ yào yì wǎn mǐfàn hé yí ge cài.", "Xiao Li: I'd like a bowl of rice and one dish."],
      ["服务员：你想喝什么？", "Fúwùyuán: Nǐ xiǎng hē shénme?", "Waiter: What would you like to drink?"],
      ["小李：一杯茶，谢谢。", "Xiǎo Lǐ: Yì bēi chá, xièxie.", "Xiao Li: A cup of tea, thanks."],
      ["小李：多少钱？", "Xiǎo Lǐ: Duōshao qián?", "Xiao Li: How much is it?"],
      ["服务员：三十五块。", "Fúwùyuán: Sānshíwǔ kuài.", "Waiter: Thirty-five yuan."]
    ],
    questions: [
      { q: "What does Xiao Li order to eat?", options: ["Noodles and soup", "A bowl of rice and one dish", "Two dishes", "Dumplings"], answer: 1, explain: "“我要一碗米饭和一个菜。”" },
      { q: "What does Xiao Li want to drink?", options: ["Water", "Coffee", "Beer", "Tea"], answer: 3, explain: "“一杯茶，谢谢。”" },
      { q: "How much does the meal cost?", options: ["25 yuan", "53 yuan", "35 yuan", "30 yuan"], answer: 2, explain: "服务员说：“三十五块。”" }
    ]
  },
  {
    id: "p1-saturday",
    level: 1,
    title: "Saturday",
    zh: "星期六",
    genre: "daily life",
    sentences: [
      ["今天是星期六。", "Jīntiān shì xīngqīliù.", "Today is Saturday."],
      ["天气很好，不冷也不热。", "Tiānqì hěn hǎo, bù lěng yě bú rè.", "The weather is great: not cold and not hot."],
      ["我和朋友去商店买东西。", "Wǒ hé péngyou qù shāngdiàn mǎi dōngxi.", "My friend and I go shopping."],
      ["我买了一件新衣服。", "Wǒ mǎile yí jiàn xīn yīfu.", "I buy a new piece of clothing."],
      ["中午我们在饭馆吃饭。", "Zhōngwǔ wǒmen zài fànguǎn chī fàn.", "At noon we eat at a restaurant."],
      ["下午我回家睡觉了。", "Xiàwǔ wǒ huí jiā shuìjiào le.", "In the afternoon I go home and take a nap."]
    ],
    questions: [
      { q: "What was the weather like?", options: ["Cold", "Hot", "Rainy", "Neither cold nor hot"], answer: 3, explain: "“天气很好，不冷也不热。”" },
      { q: "What did the writer buy?", options: ["A new piece of clothing", "Some food", "A book", "A phone"], answer: 0, explain: "“我买了一件新衣服。”" },
      { q: "What did the writer do in the afternoon?", options: ["Went shopping", "Ate at a restaurant", "Went home and slept", "Met a friend"], answer: 2, explain: "“下午我回家睡觉了。”" },
      { q: "Which of these happened first?", options: ["Lunch at a restaurant", "Shopping with a friend", "A nap at home", "A walk in the park"], answer: 1, explain: "先“和朋友去商店买东西”，中午才“在饭馆吃饭”。" }
    ]
  },
  {
    id: "p2-diary",
    level: 2,
    title: "A day off by mistake",
    zh: "日记",
    genre: "diary",
    sentences: [
      ["十月八日，星期三，晴。", "Shí yuè bā rì, xīngqīsān, qíng.", "Wednesday, 8 October. Sunny."],
      ["今天早上我起床起晚了。", "Jīntiān zǎoshang wǒ qǐ chuáng qǐ wǎn le.", "This morning I got up late."],
      ["我没吃早饭就跑出了门。", "Wǒ méi chī zǎofàn jiù pǎochūle mén.", "I ran out of the door without eating breakfast."],
      ["到了学校，我才发现今天不上课。", "Dàole xuéxiào, wǒ cái fāxiàn jīntiān bú shàngkè.", "When I got to school, I found out there were no classes today."],
      ["原来老师上个星期就说过了。", "Yuánlái lǎoshī shàng ge xīngqī jiù shuōguo le.", "It turns out the teacher had told us last week."],
      ["我只好一个人去咖啡馆看书。", "Wǒ zhǐhǎo yí ge rén qù kāfēiguǎn kàn shū.", "So I went to a café on my own to read."],
      ["虽然有点累，但是这一天过得很舒服。", "Suīrán yǒudiǎn lèi, dànshì zhè yì tiān guò de hěn shūfu.", "I was a bit tired, but it was a very pleasant day."]
    ],
    questions: [
      { q: "Why didn't the writer eat breakfast?", options: ["Not hungry", "Got up late", "There was no food at home", "Planned to eat at school"], answer: 1, explain: "“今天早上我起床起晚了。我没吃早饭就跑出了门。”" },
      { q: "What did the writer discover at school?", options: ["There was an exam", "The teacher was ill", "There were no classes that day", "The school had moved"], answer: 2, explain: "“到了学校，我才发现今天不上课。”" },
      { q: "Why didn't the writer know about it?", options: ["The teacher had announced it last week", "Nobody had told anyone", "The school decided that morning", "A friend gave wrong information"], answer: 0, explain: "“原来老师上个星期就说过了。”" },
      { q: "How did the writer feel about the day in the end?", options: ["Angry all day", "Bored", "Lonely and sad", "A bit tired, but it was pleasant"], answer: 3, explain: "“虽然有点累，但是这一天过得很舒服。”" }
    ]
  },
  {
    id: "p2-letter-shanghai",
    level: 2,
    title: "A letter from Shanghai",
    zh: "上海来信",
    genre: "letter",
    sentences: [
      ["小红，你好！", "Xiǎo Hóng, nǐ hǎo!", "Hi Xiaohong!"],
      ["我来上海已经一个月了。", "Wǒ lái Shànghǎi yǐjīng yí ge yuè le.", "I've already been in Shanghai for a month."],
      ["这里的冬天不太冷，但是常常下雨。", "Zhèlǐ de dōngtiān bú tài lěng, dànshì chángcháng xià yǔ.", "Winter here isn't too cold, but it rains a lot."],
      ["我的新工作很忙，每天晚上七点才下班。", "Wǒ de xīn gōngzuò hěn máng, měi tiān wǎnshang qī diǎn cái xiàbān.", "My new job is busy; I don't finish until seven every evening."],
      ["周末我喜欢去江边跑步。", "Zhōumò wǒ xǐhuan qù jiāng biān pǎobù.", "At weekends I like to go running by the river."],
      ["你什么时候有时间来上海玩？", "Nǐ shénme shíhou yǒu shíjiān lái Shànghǎi wán?", "When will you have time to come and visit Shanghai?"],
      ["我请你吃好吃的！", "Wǒ qǐng nǐ chī hǎochī de!", "I'll treat you to something delicious!"]
    ],
    questions: [
      { q: "How long has the writer been in Shanghai?", options: ["A week", "A month", "A year", "Two months"], answer: 1, explain: "“我来上海已经一个月了。”" },
      { q: "What is winter in Shanghai like, according to the letter?", options: ["Not too cold, but it often rains", "Very cold, with snow", "Hot and sunny", "Dry and windy"], answer: 0, explain: "“这里的冬天不太冷，但是常常下雨。”" },
      { q: "What time does the writer finish work?", options: ["6 pm", "8 pm", "5 pm", "7 pm"], answer: 3, explain: "“每天晚上七点才下班。”" },
      { q: "What is the main point of the end of the letter?", options: ["To complain about work", "To ask Xiaohong for help", "To invite Xiaohong to visit Shanghai", "To say the writer is coming home"], answer: 2, explain: "“你什么时候有时间来上海玩？我请你吃好吃的！”" }
    ]
  },
  {
    id: "p2-umbrella",
    level: 2,
    title: "The umbrella",
    zh: "一把伞",
    genre: "story",
    sentences: [
      ["昨天下午突然下起了大雨。", "Zuótiān xiàwǔ tūrán xiàqǐle dà yǔ.", "Yesterday afternoon it suddenly started pouring."],
      ["我没带伞，只好在门口等。", "Wǒ méi dài sǎn, zhǐhǎo zài ménkǒu děng.", "I didn't have an umbrella, so I had to wait in the doorway."],
      ["一个女孩走过来，把她的伞给了我。", "Yí ge nǚhái zǒu guòlai, bǎ tā de sǎn gěile wǒ.", "A young woman came over and gave me her umbrella."],
      ["她说：“我家很近，你用吧。”", "Tā shuō: “Wǒ jiā hěn jìn, nǐ yòng ba.”", "She said, “I live close by. You take it.”"],
      ["我还没说谢谢，她就跑走了。", "Wǒ hái méi shuō xièxie, tā jiù pǎo zǒu le.", "Before I could say thank you, she ran off."],
      ["今天上课的时候，我才知道，她是我们的新老师！", "Jīntiān shàngkè de shíhou, wǒ cái zhīdào, tā shì wǒmen de xīn lǎoshī!", "In class today I found out she's our new teacher!"]
    ],
    questions: [
      { q: "Why was the writer waiting in the doorway?", options: ["Waiting for a friend", "It was pouring and the writer had no umbrella", "The door was locked", "Waiting for the bus"], answer: 1, explain: "“突然下起了大雨。我没带伞，只好在门口等。”" },
      { q: "Why did the young woman say the writer could keep the umbrella?", options: ["She lived close by", "She had another umbrella", "The rain had stopped", "She didn't like umbrellas"], answer: 0, explain: "“我家很近，你用吧。”" },
      { q: "Why didn't the writer thank her?", options: ["The writer was too shy", "The writer forgot", "She ran off before the writer could", "She didn't hear"], answer: 2, explain: "“我还没说谢谢，她就跑走了。”" },
      { q: "What surprise did the writer discover the next day?", options: ["She was a classmate", "She lived next door", "The umbrella was broken", "She was the new teacher"], answer: 3, explain: "“我才知道，她是我们的新老师！”" }
    ]
  },
  {
    id: "p3-rabbit",
    level: 3,
    title: "Waiting by the tree for a rabbit",
    zh: "守株待兔",
    genre: "folk tale",
    sentences: [
      ["很久以前，宋国有一个农民。", "Hěn jiǔ yǐqián, Sòngguó yǒu yí ge nóngmín.", "Long ago, in the state of Song, there lived a farmer."],
      ["他每天都在地里辛苦地干活。", "Tā měi tiān dōu zài dì li xīnkǔ de gàn huó.", "Every day he worked hard in his fields."],
      ["有一天，一只兔子跑得太快，撞在树上死了。", "Yǒu yì tiān, yì zhī tùzi pǎo de tài kuài, zhuàng zài shù shang sǐ le.", "One day a rabbit ran so fast that it crashed into a tree and died."],
      ["农民没花一点力气，就得到了一只兔子。", "Nóngmín méi huā yìdiǎn lìqi, jiù dédàole yì zhī tùzi.", "Without any effort at all, the farmer had himself a rabbit."],
      ["他高兴极了，心想：“要是每天都这样，该多好啊！”", "Tā gāoxìng jí le, xīn xiǎng: “Yàoshi měi tiān dōu zhèyàng, gāi duō hǎo a!”", "He was overjoyed and thought, “How wonderful it would be if this happened every day!”"],
      ["从那以后，他不再干活，每天坐在树旁边等兔子。", "Cóng nà yǐhòu, tā bú zài gàn huó, měi tiān zuò zài shù pángbiān děng tùzi.", "From then on he stopped working and sat by the tree every day, waiting for rabbits."],
      ["可是，再也没有兔子来过，他的地里却长满了草。", "Kěshì, zài yě méiyǒu tùzi láiguo, tā de dì li què zhǎngmǎnle cǎo.", "But no rabbit ever came again, and his fields became overgrown with weeds."],
      ["这个故事告诉我们：不努力，只靠运气，是不行的。", "Zhège gùshi gàosu wǒmen: bù nǔlì, zhǐ kào yùnqi, shì bù xíng de.", "This story tells us that relying on luck instead of hard work gets you nowhere."]
    ],
    questions: [
      { q: "How did the farmer get the rabbit?", options: ["He hunted it", "He bought it at the market", "It ran into a tree and died", "A neighbour gave it to him"], answer: 2, explain: "“一只兔子跑得太快，撞在树上死了。”" },
      { q: "What did the farmer do after that?", options: ["Worked even harder", "Stopped working and waited by the tree", "Planted more trees", "Sold the rabbit"], answer: 1, explain: "“他不再干活，每天坐在树旁边等兔子。”" },
      { q: "What happened to his fields?", options: ["They became overgrown with weeds", "They gave a great harvest", "He sold them", "They were flooded"], answer: 0, explain: "“他的地里却长满了草。”" },
      { q: "What is the lesson of the story?", options: ["Trees are dangerous", "Rabbits run too fast", "Farmers should hunt more", "Relying on luck instead of hard work doesn't work"], answer: 3, explain: "“不努力，只靠运气，是不行的。”" }
    ]
  },
  {
    id: "p3-great-wall",
    level: 3,
    title: "Weekend plans",
    zh: "周末去长城",
    genre: "dialogue",
    sentences: [
      ["小王：你周末有什么打算？", "Xiǎo Wáng: Nǐ zhōumò yǒu shénme dǎsuan?", "Xiao Wang: What are your plans for the weekend?"],
      ["安娜：我想去爬长城，可是还没找到人跟我一起去。", "Ānnà: Wǒ xiǎng qù pá Chángchéng, kěshì hái méi zhǎodào rén gēn wǒ yìqǐ qù.", "Anna: I want to climb the Great Wall, but I haven't found anyone to go with me yet."],
      ["小王：太巧了！我也一直想去，我们一起去吧。", "Xiǎo Wáng: Tài qiǎo le! Wǒ yě yìzhí xiǎng qù, wǒmen yìqǐ qù ba.", "Xiao Wang: What a coincidence! I've been wanting to go too. Let's go together."],
      ["安娜：好啊！我们怎么去比较方便？", "Ānnà: Hǎo a! Wǒmen zěnme qù bǐjiào fāngbiàn?", "Anna: Great! What's the easiest way to get there?"],
      ["小王：坐火车最方便，一个多小时就到了。", "Xiǎo Wáng: Zuò huǒchē zuì fāngbiàn, yí ge duō xiǎoshí jiù dào le.", "Xiao Wang: The train is easiest. It takes just over an hour."],
      ["安娜：那我们早上几点出发？", "Ānnà: Nà wǒmen zǎoshang jǐ diǎn chūfā?", "Anna: So what time should we leave in the morning?"],
      ["小王：七点吧。周末人多，去晚了会很挤。", "Xiǎo Wáng: Qī diǎn ba. Zhōumò rén duō, qù wǎn le huì hěn jǐ.", "Xiao Wang: Seven, I'd say. There are lots of people at weekends, so if we go late it'll be packed."],
      ["安娜：没问题，我会带好水和面包。", "Ānnà: Méi wèntí, wǒ huì dàihǎo shuǐ hé miànbāo.", "Anna: No problem. I'll bring water and some bread."]
    ],
    questions: [
      { q: "Why hasn't Anna gone to the Great Wall yet?", options: ["She has no money", "She hasn't found anyone to go with", "The weather has been bad", "She doesn't know the way"], answer: 1, explain: "“可是还没找到人跟我一起去。”" },
      { q: "How will they get there?", options: ["By bus", "By car", "By train", "By bike"], answer: 2, explain: "“坐火车最方便，一个多小时就到了。”" },
      { q: "Why does Xiao Wang suggest leaving at seven?", options: ["The train only runs then", "To see the sunrise", "Anna works in the afternoon", "It gets crowded later at weekends"], answer: 3, explain: "“周末人多，去晚了会很挤。”" },
      { q: "What will Anna bring?", options: ["Water and bread", "The tickets", "A camera", "Fruit"], answer: 0, explain: "“我会带好水和面包。”" }
    ]
  },
  {
    id: "p3-chengdu",
    level: 3,
    title: "Chengdu",
    zh: "成都",
    genre: "description",
    sentences: [
      ["成都是四川省的省会，也是一座有名的美食城市。", "Chéngdū shì Sìchuān Shěng de shěnghuì, yě shì yí zuò yǒumíng de měishí chéngshì.", "Chengdu is the capital of Sichuan Province and a city famous for its food."],
      ["这里的人生活节奏很慢，很会享受生活。", "Zhèlǐ de rén shēnghuó jiézòu hěn màn, hěn huì xiǎngshòu shēnghuó.", "Life here moves slowly, and people really know how to enjoy it."],
      ["在公园里，你常常能看到人们一边喝茶，一边聊天。", "Zài gōngyuán lǐ, nǐ chángcháng néng kàndào rénmen yìbiān hē chá, yìbiān liáotiān.", "In the parks you'll often see people drinking tea and chatting."],
      ["成都的菜又麻又辣，比如火锅和麻婆豆腐。", "Chéngdū de cài yòu má yòu là, bǐrú huǒguō hé mápó dòufu.", "Chengdu food is numbing and spicy, like hotpot and mapo tofu."],
      ["第一次吃的人常常辣得说不出话来。", "Dì yī cì chī de rén chángcháng là de shuō bu chū huà lái.", "First-timers are often left speechless by the heat."],
      ["除了美食，成都还有很多可爱的大熊猫。", "Chúle měishí, Chéngdū hái yǒu hěn duō kě'ài de dà xióngmāo.", "Besides the food, Chengdu also has lots of adorable giant pandas."],
      ["如果你有机会去中国，一定要去成都看看。", "Rúguǒ nǐ yǒu jīhuì qù Zhōngguó, yídìng yào qù Chéngdū kànkan.", "If you get the chance to go to China, you must visit Chengdu."]
    ],
    questions: [
      { q: "What is the pace of life like in Chengdu?", options: ["Fast and busy", "Slow; people enjoy life", "Stressful", "Quiet because few people live there"], answer: 1, explain: "“这里的人生活节奏很慢，很会享受生活。”" },
      { q: "What do people often do in Chengdu's parks?", options: ["Play football", "Feed pandas", "Drink tea and chat", "Read books"], answer: 2, explain: "“人们一边喝茶，一边聊天。”" },
      { q: "Why are first-time eaters often speechless?", options: ["The food is so spicy", "The pandas are so cute", "The city is so big", "The prices are so high"], answer: 0, explain: "“第一次吃的人常常辣得说不出话来。”" },
      { q: "Besides food, what else is Chengdu known for?", options: ["Beaches", "The Great Wall", "Snow", "Giant pandas"], answer: 3, explain: "“除了美食，成都还有很多可爱的大熊猫。”" }
    ]
  },
  {
    id: "p4-library",
    level: 4,
    title: "A library with no staff",
    zh: "无人图书馆开放",
    genre: "news",
    sentences: [
      ["本市第一家“无人图书馆”昨天正式开放。", "Běn shì dì yī jiā “wú rén túshūguǎn” zuótiān zhèngshì kāifàng.", "The city's first “unstaffed library” officially opened yesterday."],
      ["这家图书馆位于市中心，二十四小时对市民免费开放。", "Zhè jiā túshūguǎn wèiyú shì zhōngxīn, èrshísì xiǎoshí duì shìmín miǎnfèi kāifàng.", "Located in the city centre, the library is open to residents free of charge, 24 hours a day."],
      ["读者只需要用手机扫码，就可以进门借书和还书。", "Dúzhě zhǐ xūyào yòng shǒujī sǎo mǎ, jiù kěyǐ jìn mén jiè shū hé huán shū.", "Readers just scan a code with their phone to get in, borrow and return books."],
      ["馆里共有三万多本书，还有专门为儿童准备的阅读区。", "Guǎn lǐ gòng yǒu sān wàn duō běn shū, hái yǒu zhuānmén wèi értóng zhǔnbèi de yuèdú qū.", "The library holds over thirty thousand books and has a reading area just for children."],
      ["开放第一天，就有一千多名市民前来参观。", "Kāifàng dì yī tiān, jiù yǒu yìqiān duō míng shìmín qiánlái cānguān.", "On opening day, more than a thousand residents came to take a look."],
      ["一位刚下夜班的护士说：“以前下班太晚，图书馆早就关门了，现在终于方便了。”", "Yí wèi gāng xià yèbān de hùshi shuō: “Yǐqián xiàbān tài wǎn, túshūguǎn zǎo jiù guānmén le, xiànzài zhōngyú fāngbiàn le.”", "A nurse just off a night shift said, “I used to finish too late; the library was always closed. Now it's finally convenient.”"],
      ["也有市民担心，没有工作人员，书会不会丢失或者损坏。", "Yě yǒu shìmín dānxīn, méiyǒu gōngzuò rényuán, shū huì bu huì diūshī huòzhě sǔnhuài.", "Some residents worry that without staff, books might go missing or get damaged."],
      ["对此，负责人表示，馆内安装了摄像头，并会定期检查图书情况。", "Duì cǐ, fùzérén biǎoshì, guǎn nèi ānzhuāngle shèxiàngtóu, bìng huì dìngqī jiǎnchá túshū qíngkuàng.", "In response, the manager said cameras have been installed and the books will be checked regularly."]
    ],
    questions: [
      { q: "读者怎样进入这家图书馆？", options: ["刷借书卡", "用手机扫码", "找工作人员登记", "买门票"], answer: 1, explain: "“读者只需要用手机扫码，就可以进门借书和还书。”" },
      { q: "关于这家图书馆，下面哪一项是正确的？", options: ["每天晚上关门", "需要付费", "二十四小时免费开放", "只对儿童开放"], answer: 2, explain: "“二十四小时对市民免费开放。”" },
      { q: "那位护士为什么说“现在终于方便了”？", options: ["图书馆离医院很近", "可以在网上借书", "她最近有了假期", "以前下班时图书馆早就关门了"], answer: 3, explain: "“以前下班太晚，图书馆早就关门了。”" },
      { q: "对于市民的担心，负责人是怎么回应的？", options: ["馆内安装了摄像头，并会定期检查", "会增加工作人员", "借书要交押金", "会限制借书数量"], answer: 0, explain: "“馆内安装了摄像头，并会定期检查图书情况。”" }
    ]
  },
  {
    id: "p4-wrong-number",
    level: 4,
    title: "The wrong number",
    zh: "打错的电话",
    genre: "story",
    sentences: [
      ["王奶奶一个人住，儿女都在外地工作。", "Wáng nǎinai yí ge rén zhù, érnǚ dōu zài wàidì gōngzuò.", "Grandma Wang lives alone; her children all work in other cities."],
      ["有一天晚上，她接到一个陌生的电话。", "Yǒu yì tiān wǎnshang, tā jiēdào yí ge mòshēng de diànhuà.", "One evening she got a call from an unfamiliar number."],
      ["电话里的年轻人叫了一声“妈”，就开始讲自己工作上的烦恼。", "Diànhuà lǐ de niánqīng rén jiàole yì shēng “mā”, jiù kāishǐ jiǎng zìjǐ gōngzuò shang de fánnǎo.", "The young man on the line said “Mum” and started talking about his troubles at work."],
      ["王奶奶知道他打错了，却没有说破，而是耐心地听他说完。", "Wáng nǎinai zhīdào tā dǎcuò le, què méiyǒu shuōpò, ér shì nàixīn de tīng tā shuōwán.", "Grandma Wang knew he had the wrong number, but she didn't say so; she listened patiently until he finished."],
      ["从那以后，那个年轻人每个星期都会打来电话。", "Cóng nà yǐhòu, nàge niánqīng rén měi ge xīngqī dōu huì dǎlái diànhuà.", "After that, the young man called every week."],
      ["他们聊天气，聊饭菜，也聊各自的生活。", "Tāmen liáo tiānqì, liáo fàncài, yě liáo gèzì de shēnghuó.", "They talked about the weather, about food, and about their lives."],
      ["直到有一天，年轻人笑着说：“阿姨，其实我第二次打电话时就知道打错了。”", "Zhídào yǒu yì tiān, niánqīng rén xiàozhe shuō: “Āyí, qíshí wǒ dì èr cì dǎ diànhuà shí jiù zhīdào dǎcuò le.”", "Until one day the young man laughed and said, “Auntie, I actually knew I had the wrong number by my second call.”"],
      ["“可是跟您聊天，就像跟自己的妈妈聊天一样，我舍不得挂。”", "“Kěshì gēn nín liáotiān, jiù xiàng gēn zìjǐ de māma liáotiān yíyàng, wǒ shěbude guà.”", "“But talking to you is just like talking to my own mum. I couldn't bring myself to hang up.”"]
    ],
    questions: [
      { q: "王奶奶为什么一个人住？", options: ["她喜欢安静", "儿女都在外地工作", "她刚搬家", "她不喜欢孩子"], answer: 1, explain: "“王奶奶一个人住，儿女都在外地工作。”" },
      { q: "王奶奶知道对方打错电话以后，是怎么做的？", options: ["马上告诉他打错了", "直接挂了电话", "没有说破，耐心听他说完", "打电话给自己的儿女"], answer: 2, explain: "“却没有说破，而是耐心地听他说完。”" },
      { q: "年轻人为什么一直给王奶奶打电话？", options: ["跟她聊天就像跟自己的妈妈聊天一样", "他需要王奶奶帮他找工作", "他想卖东西给王奶奶", "他一直不知道自己打错了"], answer: 0, explain: "“跟您聊天，就像跟自己的妈妈聊天一样，我舍不得挂。”" },
      { q: "故事最后，年轻人说出了什么秘密？", options: ["他是王奶奶的孙子", "他要搬到王奶奶家附近", "他的妈妈已经去世了", "他第二次打电话时就知道打错了"], answer: 3, explain: "“其实我第二次打电话时就知道打错了。”" }
    ]
  },
  {
    id: "p5-phones",
    level: 5,
    title: "Put the phone in another room",
    zh: "把手机放远一点",
    genre: "essay",
    sentences: [
      ["现在，无论是在地铁上还是饭桌旁，很多人一有空就拿出手机刷短视频。", "Xiànzài, wúlùn shì zài dìtiě shang háishi fànzhuō páng, hěn duō rén yì yǒu kòng jiù náchū shǒujī shuā duǎn shìpín.", "These days, whether on the subway or at the dinner table, many people pull out their phones to scroll short videos the moment they're free."],
      ["有人认为，这是一种轻松的休息方式，没什么不好。", "Yǒu rén rènwéi, zhè shì yì zhǒng qīngsōng de xiūxi fāngshì, méi shénme bù hǎo.", "Some think it's a relaxing way to rest and there's nothing wrong with it."],
      ["但我觉得，这种“碎片化”的娱乐，正在悄悄地改变我们的大脑。", "Dàn wǒ juéde, zhè zhǒng “suìpiànhuà” de yúlè, zhèngzài qiāoqiāo de gǎibiàn wǒmen de dànǎo.", "But I think this kind of “fragmented” entertainment is quietly changing our brains."],
      ["看惯了几十秒的视频，我们就很难再静下心来读完一本书。", "Kànguànle jǐ shí miǎo de shìpín, wǒmen jiù hěn nán zài jìngxià xīn lái dúwán yì běn shū.", "Once we're used to videos a few dozen seconds long, it's hard to settle down and finish a book."],
      ["时间长了，我们的注意力越来越差，思考问题也变得越来越浅。", "Shíjiān cháng le, wǒmen de zhùyìlì yuè lái yuè chà, sīkǎo wèntí yě biàn de yuè lái yuè qiǎn.", "Over time our attention gets worse and worse, and our thinking grows ever shallower."],
      ["当然，手机本身并没有错，它给我们的生活带来了很多方便，关键在于我们怎么使用它。", "Dāngrán, shǒujī běnshēn bìng méiyǒu cuò, tā gěi wǒmen de shēnghuó dàiláile hěn duō fāngbiàn, guānjiàn zàiyú wǒmen zěnme shǐyòng tā.", "Of course, phones themselves aren't the problem; they've made life much more convenient. What matters is how we use them."],
      ["我的办法是：每天睡觉前一个小时，把手机放在另一个房间。", "Wǒ de bànfǎ shì: měi tiān shuìjiào qián yí ge xiǎoshí, bǎ shǒujī fàng zài lìng yí ge fángjiān.", "My solution: an hour before bed every night, I put my phone in another room."],
      ["坚持了一个月以后，我不但睡得更好了，而且又重新爱上了读书。", "Jiānchíle yí ge yuè yǐhòu, wǒ búdàn shuì de gèng hǎo le, érqiě yòu chóngxīn àishàngle dúshū.", "After keeping it up for a month, I not only sleep better but have fallen back in love with reading."]
    ],
    questions: [
      { q: "作者对“刷短视频”的看法是什么？", options: ["是一种没有坏处的休息方式", "正在悄悄地改变我们的大脑", "可以提高注意力", "应该完全禁止"], answer: 1, explain: "“但我觉得，这种‘碎片化’的娱乐，正在悄悄地改变我们的大脑。”" },
      { q: "根据作者，看惯了短视频会带来什么问题？", options: ["睡得太多", "视力变差", "很难静下心来读完一本书", "不想和朋友聊天"], answer: 2, explain: "“看惯了几十秒的视频，我们就很难再静下心来读完一本书。”" },
      { q: "作者认为问题的关键在哪里？", options: ["我们怎么使用手机", "手机本身", "视频太短", "工作压力太大"], answer: 0, explain: "“手机本身并没有错……关键在于我们怎么使用它。”" },
      { q: "作者坚持自己的办法一个月后，有什么变化？", options: ["不再用手机了", "短视频看得更多了", "工作效率提高了", "睡得更好，又重新爱上了读书"], answer: 3, explain: "“我不但睡得更好了，而且又重新爱上了读书。”" }
    ]
  },
  {
    id: "p5-spring-festival",
    level: 5,
    title: "Spring Festival",
    zh: "春节",
    genre: "description",
    sentences: [
      ["春节是中国人最重要的传统节日，相当于西方的圣诞节。", "Chūnjié shì Zhōngguó rén zuì zhòngyào de chuántǒng jiérì, xiāngdāngyú xīfāng de Shèngdàn Jié.", "Spring Festival is the most important traditional holiday in China, the equivalent of Christmas in the West."],
      ["每到年底，无论离家多远，人们都会想尽办法回家过年。", "Měi dào niándǐ, wúlùn lí jiā duō yuǎn, rénmen dōu huì xiǎngjìn bànfǎ huí jiā guònián.", "Every year-end, however far from home they are, people do everything they can to get home for the New Year."],
      ["这段时间，几亿人往返于全国各地，被称为“人类最大规模的年度迁徙”。", "Zhè duàn shíjiān, jǐ yì rén wǎngfǎn yú quánguó gèdì, bèi chēngwéi “rénlèi zuì dà guīmó de niándù qiānxǐ”.", "During this period, hundreds of millions travel across the country, in what has been called “the largest annual human migration”."],
      ["除夕晚上，一家人围坐在一起吃年夜饭，一边看春节联欢晚会，一边聊着这一年的变化。", "Chúxī wǎnshang, yì jiā rén wéizuò zài yìqǐ chī niányèfàn, yìbiān kàn Chūnjié Liánhuān Wǎnhuì, yìbiān liáozhe zhè yì nián de biànhuà.", "On New Year's Eve, the family sits together for the reunion dinner, watching the Spring Festival Gala and talking over the changes of the past year."],
      ["北方人习惯包饺子，因为饺子的形状像古代的元宝，象征着财富。", "Běifāng rén xíguàn bāo jiǎozi, yīnwèi jiǎozi de xíngzhuàng xiàng gǔdài de yuánbǎo, xiàngzhēngzhe cáifù.", "Northerners make dumplings, because their shape resembles ancient gold ingots and symbolises wealth."],
      ["南方人则爱吃年糕，取“年年高”的意思。", "Nánfāng rén zé ài chī niángāo, qǔ “nián nián gāo” de yìsi.", "Southerners, on the other hand, eat rice cake, which sounds like “higher every year”."],
      ["大年初一，人们穿上新衣服，去亲戚朋友家拜年，孩子们最期待的就是收红包。", "Dànián chūyī, rénmen chuānshang xīn yīfu, qù qīnqi péngyou jiā bàinián, háizimen zuì qīdài de jiù shì shōu hóngbāo.", "On New Year's Day, people put on new clothes and visit relatives and friends; what children look forward to most is getting red envelopes."],
      ["虽然过年的方式在不断变化，但团圆的意义从来没有改变。", "Suīrán guònián de fāngshì zài búduàn biànhuà, dàn tuányuán de yìyì cónglái méiyǒu gǎibiàn.", "Though the way people celebrate keeps changing, the meaning of reunion never has."]
    ],
    questions: [
      { q: "文中“人类最大规模的年度迁徙”指的是什么？", options: ["很多人出国旅游", "几亿人在全国各地往返回家过年", "农村人搬到城市工作", "候鸟往南方飞"], answer: 1, explain: "“几亿人往返于全国各地，被称为‘人类最大规模的年度迁徙’。”" },
      { q: "北方人过年为什么包饺子？", options: ["饺子的形状像元宝，象征财富", "饺子做起来很简单", "“饺子”听起来像“年年高”", "孩子们最喜欢吃"], answer: 0, explain: "“因为饺子的形状像古代的元宝，象征着财富。”" },
      { q: "南方人吃年糕，取的是什么意思？", options: ["团圆", "财富", "年年高", "长寿"], answer: 2, explain: "“南方人则爱吃年糕，取‘年年高’的意思。”" },
      { q: "作者认为，什么从来没有改变？", options: ["吃饺子的习惯", "看春晚的传统", "收红包的方式", "团圆的意义"], answer: 3, explain: "“但团圆的意义从来没有改变。”" }
    ]
  },
  {
    id: "p6-graduation",
    level: 6,
    title: "Try once more",
    zh: "再试一次",
    genre: "speech",
    sentences: [
      ["各位老师、各位同学，大家好！", "Gèwèi lǎoshī, gèwèi tóngxué, dàjiā hǎo!", "Teachers, fellow students, hello everyone!"],
      ["四年前，我们带着好奇与不安走进这所校园，如今却要在这里说再见了。", "Sì nián qián, wǒmen dàizhe hàoqí yǔ bù'ān zǒujìn zhè suǒ xiàoyuán, rújīn què yào zài zhèlǐ shuō zàijiàn le.", "Four years ago we walked onto this campus full of curiosity and nerves; now we're here to say goodbye."],
      ["回想这四年，最让我难忘的不是考试成绩，也不是各种奖状，而是那些失败的时刻。", "Huíxiǎng zhè sì nián, zuì ràng wǒ nánwàng de bú shì kǎoshì chéngjì, yě bú shì gè zhǒng jiǎngzhuàng, ér shì nàxiē shībài de shíkè.", "Looking back on these four years, what I remember most isn't exam results or certificates, but the moments I failed."],
      ["大二那年，我参加演讲比赛，紧张得在台上忘了词，台下一片安静。", "Dà'èr nà nián, wǒ cānjiā yǎnjiǎng bǐsài, jǐnzhāng de zài tái shang wàngle cí, tái xià yí piàn ānjìng.", "In my second year I entered a speech contest, got so nervous I forgot my lines on stage, and the audience fell silent."],
      ["那一刻，我真恨不得找个地缝钻进去。", "Nà yí kè, wǒ zhēn hènbude zhǎo ge dìfèng zuān jinqu.", "At that moment I wished the ground would swallow me up."],
      ["可正是那次经历让我明白，失败并不可怕，可怕的是因为害怕失败而不敢开始。", "Kě zhèng shì nà cì jīnglì ràng wǒ míngbai, shībài bìng bù kěpà, kěpà de shì yīnwèi hàipà shībài ér bù gǎn kāishǐ.", "But that very experience taught me that failure isn't frightening; what's frightening is not daring to start because you fear failing."],
      ["后来，我每天早上对着镜子练习半个小时，第二年终于拿到了一等奖。", "Hòulái, wǒ měi tiān zǎoshang duìzhe jìngzi liànxí bàn ge xiǎoshí, dì èr nián zhōngyú nádàole yīděngjiǎng.", "After that I practised in front of the mirror for half an hour every morning, and the next year I finally won first prize."],
      ["走出校门以后，我们还会遇到更多的困难和挫折，也许会迷茫，也许会想放弃。", "Zǒuchū xiàomén yǐhòu, wǒmen hái huì yùdào gèng duō de kùnnan hé cuòzhé, yěxǔ huì mímáng, yěxǔ huì xiǎng fàngqì.", "Once we leave these gates we'll meet more difficulties and setbacks; we may feel lost, we may want to give up."],
      ["希望那时的我们，依然有勇气重新站起来，笑着对自己说：“没关系，再试一次。”", "Xīwàng nà shí de wǒmen, yīrán yǒu yǒngqì chóngxīn zhàn qǐlai, xiàozhe duì zìjǐ shuō: “Méi guānxi, zài shì yí cì.”", "I hope that when that happens we'll still have the courage to stand up again and tell ourselves with a smile, “It's fine. Try once more.”"]
    ],
    questions: [
      { q: "回想大学四年，演讲者觉得最难忘的是什么？", options: ["考试成绩", "各种奖状", "那些失败的时刻", "毕业典礼"], answer: 2, explain: "“最让我难忘的不是考试成绩，也不是各种奖状，而是那些失败的时刻。”" },
      { q: "大二那年的演讲比赛上发生了什么？", options: ["拿了一等奖", "紧张得在台上忘了词", "没赶上比赛", "被观众批评了"], answer: 1, explain: "“紧张得在台上忘了词，台下一片安静。”" },
      { q: "“恨不得找个地缝钻进去”表达了演讲者当时怎样的心情？", options: ["非常尴尬，想马上躲起来", "非常生气", "非常兴奋", "非常累"], answer: 0, explain: "“那一刻，我真恨不得找个地缝钻进去。”" },
      { q: "演讲者认为，真正可怕的是什么？", options: ["失败本身", "走出校门后的困难", "感到迷茫", "因为害怕失败而不敢开始"], answer: 3, explain: "“失败并不可怕，可怕的是因为害怕失败而不敢开始。”" }
    ]
  },
  {
    id: "p6-letter-father",
    level: 6,
    title: "A letter to Dad",
    zh: "给爸爸的一封信",
    genre: "letter",
    sentences: [
      ["亲爱的爸爸：见字如面。", "Qīn'ài de bàba: jiàn zì rú miàn.", "Dear Dad, as you read these words, imagine me there with you."],
      ["这是我第一次给您写信，好像有很多话想说，却又不知道从哪里说起。", "Zhè shì wǒ dì yī cì gěi nín xiě xìn, hǎoxiàng yǒu hěn duō huà xiǎng shuō, què yòu bù zhīdào cóng nǎlǐ shuōqǐ.", "This is the first time I've written you a letter. There seems to be so much to say, yet I don't know where to begin."],
      ["小时候，我总觉得您太严厉，考得好时很少夸我，考得不好时又总是板着脸。", "Xiǎo shíhou, wǒ zǒng juéde nín tài yánlì, kǎo de hǎo shí hěn shǎo kuā wǒ, kǎo de bù hǎo shí yòu zǒngshì bǎnzhe liǎn.", "As a child I always thought you were too strict: you rarely praised me when I did well, and you always frowned when I didn't."],
      ["您也从来不说“爱”这个字，我甚至一度怀疑，您是不是根本不在乎我。", "Nín yě cónglái bù shuō “ài” zhège zì, wǒ shènzhì yídù huáiyí, nín shì bu shì gēnběn bú zàihu wǒ.", "And you never once said the word “love”. For a while I even wondered whether you cared about me at all."],
      ["直到我离开家乡，一个人在外地工作，才慢慢读懂了您的沉默。", "Zhídào wǒ líkāi jiāxiāng, yí ge rén zài wàidì gōngzuò, cái mànmàn dúdǒngle nín de chénmò.", "Only after I left home to work alone in another city did I slowly come to understand your silence."],
      ["记得我上大学那天，您坚持要送我到火车站，一路上却一句话也没说。", "Jìde wǒ shàng dàxué nà tiān, nín jiānchí yào sòng wǒ dào huǒchēzhàn, yílù shang què yí jù huà yě méi shuō.", "I remember the day I left for university: you insisted on taking me to the station, yet you didn't say a word the whole way."],
      ["火车开动的时候，我从窗口看见您转过身，悄悄擦了擦眼睛。", "Huǒchē kāidòng de shíhou, wǒ cóng chuāngkǒu kànjiàn nín zhuǎnguò shēn, qiāoqiāo cāle cā yǎnjing.", "As the train pulled away, I saw through the window that you turned round and quietly wiped your eyes."],
      ["这些年，您的头发白了，背也不像以前那么直了，可每次打电话，您总是说家里一切都好，让我别担心。", "Zhèxiē nián, nín de tóufa bái le, bèi yě bú xiàng yǐqián nàme zhí le, kě měi cì dǎ diànhuà, nín zǒngshì shuō jiā lǐ yíqiè dōu hǎo, ràng wǒ bié dānxīn.", "Over these years your hair has turned grey and your back is no longer as straight as it was, but every time I call, you say all is well at home and tell me not to worry."],
      ["我终于明白，有些爱不用说出口，它就藏在每一个沉默的背影里。", "Wǒ zhōngyú míngbai, yǒuxiē ài búyòng shuō chūkǒu, tā jiù cáng zài měi yí ge chénmò de bèiyǐng lǐ.", "Now I finally understand that some love needs no words; it hides in every silent figure walking away."]
    ],
    questions: [
      { q: "小时候，作者对父亲有什么看法？", options: ["觉得他很温柔", "觉得他太严厉，很少夸自己", "觉得他话太多", "觉得他总是不在家"], answer: 1, explain: "“我总觉得您太严厉，考得好时很少夸我。”" },
      { q: "作者是从什么时候开始读懂父亲的沉默的？", options: ["上小学的时候", "上大学那天", "离开家乡、一个人在外地工作以后", "父亲生病以后"], answer: 2, explain: "“直到我离开家乡，一个人在外地工作，才慢慢读懂了您的沉默。”" },
      { q: "父亲每次在电话里都说“家里一切都好”，这说明了什么？", options: ["他不想让孩子担心", "家里真的没有任何变化", "他不想和孩子多说话", "他不关心孩子的生活"], answer: 0, explain: "“您总是说家里一切都好，让我别担心。”——而他的头发白了，背也不直了。" },
      { q: "火车开动时，作者看到的哪个细节说明了父亲的爱？", options: ["父亲大声说“我爱你”", "父亲一直挥手", "父亲跟着火车跑", "父亲转过身，悄悄擦了擦眼睛"], answer: 3, explain: "“我从窗口看见您转过身，悄悄擦了擦眼睛。”" }
    ]
  },
  {
    id: "p7-moon",
    level: 7,
    title: "Gazing at the moon",
    zh: "望月",
    genre: "essay",
    sentences: [
      ["古往今来，大概没有哪一样景物，比月亮更能牵动中国文人的心。", "Gǔ wǎng jīn lái, dàgài méiyǒu nǎ yí yàng jǐngwù, bǐ yuèliang gèng néng qiāndòng Zhōngguó wénrén de xīn.", "Through the ages, perhaps no sight has stirred the hearts of Chinese writers more than the moon."],
      ["李白举头望月，低头思乡；杜甫在战乱中感叹“月是故乡明”。", "Lǐ Bái jǔ tóu wàng yuè, dī tóu sī xiāng; Dù Fǔ zài zhànluàn zhōng gǎntàn “yuè shì gùxiāng míng”.", "Li Bai raised his head to the moon and lowered it in longing for home; amid war, Du Fu sighed that “the moon is brightest over home”."],
      ["在他们笔下，月亮早已不只是夜空中的一个天体，而是寄托情感的符号。", "Zài tāmen bǐ xià, yuèliang zǎoyǐ bù zhǐ shì yèkōng zhōng de yí ge tiāntǐ, ér shì jìtuō qínggǎn de fúhào.", "In their writing, the moon had long ceased to be merely a body in the night sky; it had become a vessel for feeling."],
      ["然而在我看来，把这份情感写得最为通透的，还是宋代的苏轼。", "Rán'ér zài wǒ kànlái, bǎ zhè fèn qínggǎn xiě de zuìwéi tōngtòu de, háishi Sòngdài de Sū Shì.", "Yet to my mind, the one who expressed this feeling most clearly was the Song-dynasty poet Su Shi."],
      ["那年中秋，他与弟弟分别多年，独自饮酒至天明，写下了“人有悲欢离合，月有阴晴圆缺”。", "Nà nián Zhōngqiū, tā yǔ dìdi fēnbié duō nián, dúzì yǐn jiǔ zhì tiānmíng, xiěxiàle “rén yǒu bēi huān lí hé, yuè yǒu yīn qíng yuán quē”.", "One Mid-Autumn, years apart from his brother, he drank alone until dawn and wrote: “People have sorrow and joy, parting and reunion; the moon is dim or bright, full or waning.”"],
      ["短短十二个字，道尽了人生的无常，却并无半分怨恨。", "Duǎnduǎn shí'èr ge zì, dàojìnle rénshēng de wúcháng, què bìng wú bàn fēn yuànhèn.", "In just twelve characters he captured all the impermanence of life, without a trace of bitterness."],
      ["既然圆缺本是月的常态，离合也就成了人的宿命，又何必为此耿耿于怀？", "Jìrán yuán quē běn shì yuè de chángtài, lí hé yě jiù chéngle rén de sùmìng, yòu hébì wèi cǐ gěnggěng yú huái?", "If waxing and waning are the moon's nature, then parting and meeting are our lot; why brood over it?"],
      ["于是他笔锋一转，留下了千百年来最温柔的祝愿：“但愿人长久，千里共婵娟。”", "Yúshì tā bǐfēng yì zhuǎn, liúxiàle qiān bǎi nián lái zuì wēnróu de zhùyuàn: “Dànyuàn rén chángjiǔ, qiān lǐ gòng chánjuān.”", "And so his brush turned, leaving the tenderest wish of a thousand years: “May we all live long, and share this moon though a thousand miles apart.”"],
      ["如今我身在异乡，每逢月圆之夜抬头望去，竟也渐渐读懂了这份豁达：人虽相隔万里，所望的却是同一轮明月。", "Rújīn wǒ shēn zài yìxiāng, měi féng yuè yuán zhī yè táitóu wàng qù, jìng yě jiànjiàn dúdǒngle zhè fèn huòdá: rén suī xiānggé wàn lǐ, suǒ wàng de què shì tóng yì lún míngyuè.", "Now, far from home, whenever I look up at a full moon, I find I have slowly come to understand that serenity: however many miles lie between us, we are all looking at the same bright moon."]
    ],
    questions: [
      { q: "在作者看来，把对月的情感写得最为通透的是谁？", options: ["李白", "杜甫", "苏轼", "作者自己"], answer: 2, explain: "“把这份情感写得最为通透的，还是宋代的苏轼。”" },
      { q: "苏轼写下“人有悲欢离合，月有阴晴圆缺”时，处境如何？", options: ["中秋时与弟弟分别多年，独自饮酒至天明", "身处战乱之中", "正与家人团聚", "刚刚离开故乡"], answer: 0, explain: "“那年中秋，他与弟弟分别多年，独自饮酒至天明。”" },
      { q: "苏轼的那十二个字为何“并无半分怨恨”？", options: ["因为他认为月亮总是圆的", "因为他很快就和弟弟团聚了", "因为他喝醉了", "因为他把离合看作人生常态，不必耿耿于怀"], answer: 3, explain: "“既然圆缺本是月的常态，离合也就成了人的宿命，又何必为此耿耿于怀？”" },
      { q: "文末作者所读懂的“豁达”，指的是什么？", options: ["终有一天会回到故乡", "人虽相隔万里，望的却是同一轮明月", "月亮在故乡最明亮", "不必再思念远方的亲人"], answer: 1, explain: "“人虽相隔万里，所望的却是同一轮明月。”" }
    ]
  }
];

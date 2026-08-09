export const routines = {
  standard: {
    name: "标准",
    intent: "有备餐时直接组合，不从长菜单重新做决定。",
    nextMeal: {
      protein: "备餐鸡胸/鸡柳，搭配鸡蛋",
      vegetables: "冷冻西兰花或菠菜，现取现微波",
      carbs: "全麦面包、米饭、土豆或燕麦任选一份",
      finish: "冷冻水果 100-150g"
    },
    meals: [
      "主餐 1：鸡蛋 + 高蛋白乳制品/豆奶 + 蔬菜 + 完整碳水",
      "主餐 2：鸡胸/鸡柳 + 冷冻蔬菜 + 完整碳水",
      "可选补给：真饿时用高蛋白酸奶/牛奶或水果，不强制早餐"
    ]
  },
  emergency: {
    name: "应急",
    intent: "状态差也保留底线，用即食和微波方案完成一顿。",
    nextMeal: {
      protein: "即食鸡胸、鸡蛋或豆腐",
      vegetables: "微波冷冻蔬菜或即食蔬菜",
      carbs: "全麦面包或微波饭",
      finish: "冷冻水果 100-150g"
    },
    meals: [
      "主餐 1：鸡蛋/豆腐 + 微波蔬菜 + 面包/饭",
      "主餐 2：即食鸡胸/低钠罐头鱼 + 蔬菜 + 主食",
      "可选补给：高蛋白牛奶、酸奶或一份水果"
    ]
  },
  eatingOut: {
    name: "外食",
    intent: "外食是正常方案之一，重点是减少决策和酱料叠加。",
    nextMeal: {
      protein: "双份烤鸡、去皮鸡肉、鱼/豆腐",
      vegetables: "沙拉、清汤酿豆腐或杂菜",
      carbs: "全麦面包或一份米饭",
      finish: "回家后按需吃 100-150g 冷冻水果"
    },
    meals: [
      "Subway 双份烤鸡沙拉，蔬菜全要，少酱",
      "鸡饭去皮少酱，保留适量米饭并加蔬菜",
      "酿豆腐清汤或杂菜饭：先选蛋白和蔬菜"
    ]
  }
};

export const cravingOptions = [
  {
    id: "willing",
    label: "正常饭也愿意吃",
    title: "更像是饿了",
    body: "先吃主蛋白，再加一份完整碳水或水果。吃完等 15 分钟，再决定是否还需要零食。"
  },
  {
    id: "coldSweet",
    label: "只想冰甜",
    title: "给冰甜欲望一个计划内出口",
    body: "冷冻莓果 100-150g 或零卡果冻；如果同时真饿，加高蛋白酸奶或牛奶。"
  },
  {
    id: "saltyCrunchy",
    label: "想咸脆",
    title: "先用有边界的小份",
    body: "低盐海苔、小份原味爆米花、黄瓜或胡萝卜。吃之前先倒出一份。"
  },
  {
    id: "mouthBusy",
    label: "只是嘴巴闲",
    title: "让嘴巴有事做",
    body: "无糖口香糖、茶或气泡水。过一会儿再检查是否真的饿。"
  }
];

export const inventoryItems = [
  {
    id: "emergencyProtein",
    label: "应急蛋白",
    unit: "餐",
    target: 5,
    lowAt: 2,
    threshold: "少于 3 餐",
    hint: "即食鸡胸、鸡蛋、豆腐或低钠罐头鱼。"
  },
  {
    id: "frozenVeg",
    label: "冷冻蔬菜",
    unit: "份",
    target: 7,
    lowAt: 3,
    threshold: "少于 4 份",
    hint: "每餐现取现微波，不需要批量煮。"
  },
  {
    id: "frozenFruit",
    label: "冷冻水果",
    unit: "份",
    target: 5,
    lowAt: 2,
    threshold: "少于 3 份",
    hint: "每份 100-150g，不能替代蔬菜。"
  },
  {
    id: "eggs",
    label: "鸡蛋",
    unit: "个",
    target: 12,
    lowAt: 3,
    threshold: "少于 4 个",
    hint: "低于阈值时补煮或加入下一单。"
  },
  {
    id: "jelly",
    label: "零卡果冻",
    unit: "袋",
    target: 10,
    lowAt: 4,
    threshold: "少于 5 袋",
    hint: "用于冰甜欲望缓冲，不替代正餐。"
  }
];

export const shoppingTiers = [
  {
    id: "starter",
    name: "启动包",
    note: "先覆盖 3-5 天，降低第一次采购压力。",
    items: [
      "鸡蛋 10-12 个",
      "即食或冷冻鸡胸/鸡柳 3-5 份",
      "冷冻西兰花/菠菜 1-2 包",
      "冷冻莓果/蓝莓/芒果 1-2 包",
      "全麦面包或微波米饭",
      "高蛋白酸奶/牛奶/强化豆奶",
      "圣女果、黄瓜、小胡萝卜",
      "零卡果冻、低盐海苔、原味爆米花"
    ]
  },
  {
    id: "weekly",
    name: "一周基线",
    note: "按实际食量微调，不追求一次买齐。",
    items: [
      "鸡胸/鸡柳/鱼虾合计 1.2-1.8kg",
      "鸡蛋 10-14 个",
      "高蛋白乳制品或强化豆奶 5-7 份",
      "豆腐/毛豆/天贝 2-4 份",
      "冷冻深色蔬菜 1.5-2kg",
      "冷冻水果 0.8-1.5kg",
      "全麦面包、燕麦、米饭、土豆或豆类",
      "沙丁鱼/鲭鱼 1-2 罐；金枪鱼最多 1 罐轮换"
    ]
  },
  {
    id: "tools",
    name: "工具补齐",
    note: "工具只为减少摩擦，已有就不重复买。",
    items: [
      "可微波餐盒 4-6 个",
      "大微波碗 1 个",
      "密封夹约 10 个",
      "厨房秤",
      "插入式食品温度计",
      "1L 透明水瓶",
      "厨房剪刀、叉勺、保鲜盒、瓶刷"
    ]
  }
];

export const shoppingChannels = [
  {
    id: "sheng-siong",
    store: "Sheng Siong",
    role: "平价基础与肉蛋",
    items: ["冷冻鸡胸/鸡柳", "鸡蛋", "牛奶/豆奶", "即食生鲜", "基础调味"],
    note: "肉蛋通常性价比高；冷冻蔬果缺货时转 RedMart 或 FairPrice。"
  },
  {
    id: "redmart",
    store: "RedMart",
    role: "冷冻蔬果与凑单",
    items: ["冷冻蔬菜", "冷冻水果", "全麦面包", "罐头", "耐放饮品"],
    note: "冷链品优先；留意免邮门槛，可搭配耐放品。"
  },
  {
    id: "fairprice",
    store: "FairPrice",
    role: "一站式应急补货",
    items: ["高蛋白酸奶", "零糖果冻", "冷冻蔬菜", "水果", "面包和鸡蛋"],
    note: "搜索不准时从 Frozen 分类进入，并查看每 100g 营养标签。"
  },
  {
    id: "shopee",
    store: "Shopee",
    role: "耐放品与小工具",
    items: ["果冻整箱", "低盐海苔", "无糖口香糖", "密封夹", "厨房秤和水瓶"],
    note: "优先官方店、本地发货；普通快递不买冷冻品。"
  },
  {
    id: "lazada",
    store: "Lazada / LazMall",
    role: "品牌官方商品与工具",
    items: ["蛋白粉（按需）", "餐盒", "厨房工具", "即食鸡胸", "无糖饮品"],
    note: "RedMart 负责冷链，普通 Lazada 负责耐放品和工具。"
  },
  {
    id: "cold-storage",
    store: "Cold Storage / CS Fresh",
    role: "口味轮换",
    items: ["进口冷冻水果", "高蛋白乳制品", "烤鸡", "沙拉", "特殊调味"],
    note: "通常较贵，适合顺路补货和改善口味。"
  },
  {
    id: "instant",
    store: "GrabMart / pandamart",
    role: "当天断货急救",
    items: ["鸡蛋", "牛奶/酸奶", "面包", "水果", "即食鸡胸"],
    note: "配送成本高，只做临时补位；冷冻品收到后立即冷冻。"
  }
];

export const prepGuides = [
  {
    title: "鸡蛋",
    time: "一次 8-12 个",
    steps: [
      "鸡蛋冷水下锅。",
      "水开后转小火，煮 8-10 分钟。",
      "捞出过冷水，擦干蛋壳。",
      "完整鸡蛋带壳冷藏，裂开的优先吃。"
    ]
  },
  {
    title: "鸡胸 / 鸡柳",
    time: "一次 3-4 天量",
    steps: [
      "按能在 3-4 天内吃完的量烹饪。",
      "确认中心熟透；有温度计时中心温度达到安全标准。",
      "熟肉不要过冷水，自然放凉或趁温热用双叉撕肉。",
      "及时分装冷藏，不在室温久放。"
    ]
  },
  {
    title: "冷冻蔬菜",
    time: "每餐 2-3 分钟",
    steps: [
      "不批量煮，每餐现取现做。",
      "放入微波容器，盖子留缝。",
      "微波 2-3 分钟，确认热透。",
      "倒掉积水后再调味。"
    ]
  },
  {
    title: "冷冻水果",
    time: "每次 100-150g",
    steps: [
      "每次只取计划份量。",
      "取完挤出袋内多余空气。",
      "折好袋口并用密封夹夹紧。",
      "立刻放回冷冻，避免反复融化。"
    ]
  }
];

export const exercisePlan = {
  purpose: "保留肌肉、提升心肺、降低执行阻力，不追求每天练到筋疲力尽。",
  cardio: [
    "踏步机 30-40 分钟。",
    "多数时间保持中等强度：能说短句，但不能轻松唱歌。",
    "心率只作参考：最大心率约为 220-年龄，中等强度约为其 64%-75%。"
  ],
  week: [
    { label: "2-3 天", content: "全身力量 15 分钟 + 踏步机 25 分钟" },
    { label: "2-3 天", content: "踏步机 30-40 分钟" },
    { label: "1 天", content: "轻松散步或恢复" }
  ]
};

export const exercises = [
  { id: "squat", name: "深蹲 / 椅子深蹲", dose: "8-12 次 × 2 组", image: "./assets/exercises/squat.png" },
  { id: "glute-bridge", name: "臀桥", dose: "10-15 次 × 2 组", image: "./assets/exercises/glute_bridge.png" },
  { id: "pushup", name: "俯卧撑 / 高位俯卧撑", dose: "6-12 次 × 2 组", image: "./assets/exercises/pushup.png" },
  { id: "row", name: "划船", dose: "8-12 次 × 2 组", image: "./assets/exercises/row.png" },
  { id: "plank", name: "平板撑 / 侧平板", dose: "20-40 秒；每侧 15-30 秒", image: "./assets/exercises/plank_sideplank.png" },
  { id: "stepper", name: "踏步机", dose: "30-40 分钟，中等强度", image: "./assets/exercises/stepper.png" }
];

export const ingredientGroups = [
  {
    title: "先确认主蛋白",
    items: [
      { name: "鸡胸 / 鸡柳", role: "标准模式", note: "按 3-4 天量备餐，不把固定克数当作所有人的强制目标。" },
      { name: "鸡蛋、豆腐、鱼虾", role: "轮换来源", note: "让方案更容易长期执行，也减少对单一食材的依赖。" },
      { name: "高蛋白乳制品 / 强化豆奶", role: "可选补给", note: "真饿或正餐蛋白不足时再用，不强制每天加餐。" }
    ]
  },
  {
    title: "再加蔬菜和完整碳水",
    items: [
      { name: "冷冻深色蔬菜", role: "低阻力底线", note: "每餐现取现微波；冷冻水果不能替代蔬菜。" },
      { name: "米饭、土豆、燕麦、全麦面包", role: "完整碳水", note: "疲劳、失眠或强烈食欲上升时，不继续盲目压低摄入。" },
      { name: "冷冻水果", role: "计划内甜品", note: "每次 100-150g，用于冰甜欲望缓冲。" }
    ]
  }
];

export const substitutionRules = [
  { title: "没有备餐", use: "切换应急模式，用即食蛋白 + 微波蔬菜 + 面包/饭", avoid: "因为没备餐就跳过正餐" },
  { title: "需要外食", use: "双份烤鸡沙拉、去皮鸡饭、酿豆腐清汤或杂菜饭", avoid: "把外食理解成失败并用极端节食补偿" },
  { title: "只想冰甜", use: "冷冻水果 100-150g 或零卡果冻，真饿时加酸奶/牛奶", avoid: "让水果完全替代蔬菜和正餐" },
  { title: "疲劳或食欲明显上升", use: "先检查睡眠和完整碳水，维持可执行方案", avoid: "继续扩大缺口或惩罚性运动" }
];

export const defaultMembers = [
  {
    id: "me",
    name: "我",
    relation: "本人",
    goal: "降低启动摩擦，建立稳定、低压力的减脂执行模式。",
    dailyPlan: "每天两顿主餐加一个可选补给；按标准、应急、外食切换。",
    proteinPlan: "每顿先确认主蛋白，不追求固定的极高蛋白数字。",
    reminders: "打开首页只看下一顿和今日完成，晚间记录 30 秒。",
    doctorStatus: "not_needed",
    doctorNote: "一般生活方式方案，不替代医疗建议。",
    redFlags: "持续疲劳、头晕、胸痛、异常心悸或饮食行为明显恶化时暂停并寻求专业帮助。"
  },
  {
    id: "family-template",
    name: "家人模板",
    relation: "老人 / 家人",
    goal: "温和提醒吃得有力气，不制造被监督感。",
    dailyPlan: "只录入已经由本人、家属和专业人员确认的简单执行方案。",
    proteinPlan: "待医生或营养师确认；慢病和多重用药时不自行猛加蛋白。",
    reminders: "少量、低压提醒；可以由家属操作，老人不必依赖手机。",
    doctorStatus: "pending",
    doctorNote: "只记录结论和边界，完整病历、药物剂量及化验原件另行安全保存。",
    redFlags: "水肿、食欲显著下降、低血糖、体重快速变化或吞咽困难时及时咨询医生。"
  }
];

export const familyRequirementsCard = {
  title: "家庭模式需求提醒",
  intro: "家庭模式不是健康监控系统，而是把已经确认的建议变成温和、可执行、可回退的日常提醒。",
  sections: [
    {
      title: "心理考量",
      items: [
        "提醒不能像监督或审问，避免每天强化衰老和患病暗示。",
        "更合适的表达是：吃得有力气、让家里少操心。",
        "老人不愿操作时，由家属使用即可。"
      ]
    },
    {
      title: "分工流程",
      items: [
        "AI 协助整理信息和生成待确认草案。",
        "医生或营养师决定蛋白目标、饮食限制和药食禁忌。",
        "App 只保存简化结论、提醒执行和轻量复盘。"
      ]
    },
    {
      title: "隐私边界",
      items: [
        "只保存低敏感执行信息，不录入完整病历、药物剂量或化验原件。",
        "成员尽量使用称呼或代号，导出的 JSON 是明文私人文件。",
        "真实资料不要提交到公开 GitHub 仓库。"
      ]
    },
    {
      title: "试点原则",
      items: [
        "先做 2-4 周低压试点，一次只增加一个最容易接受的动作。",
        "观察接受程度、食欲、精力和体重趋势，不做每日考核。",
        "慢病、多重用药或术后场景先确认，再改变饮食。"
      ]
    }
  ]
};

export const planCards = [
  {
    title: "默认结构",
    body: "每天 2 顿主餐 + 1 个可选补给；不强制早餐，也不强制 16:8。每顿先确认主蛋白，再加蔬菜和完整碳水。"
  },
  {
    title: "水分记录",
    body: "用 1L 水瓶记录第一瓶和第二瓶。茶、咖啡和牛奶可以算液体，但白水仍是默认，不做八杯水挑战。"
  },
  {
    title: "体重与复盘",
    body: "只看 7 天平均趋势，不放大单日涨跌。趋势正常就继续；连续两三周停滞再微调。"
  },
  {
    title: "补剂位置",
    body: "食物优先。维 C、多维和口服液不作为默认日常任务；只有长期饮食明显不足、医生建议或明确缺乏时再考虑。"
  }
];

export const logTags = ["高钠", "外食", "夜宵", "强烈外卖冲动"];

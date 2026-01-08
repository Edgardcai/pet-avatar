// 硅基流动 AI 配置
export const AI_CONFIG = {
  apiKey: process.env.SILICONFLOW_API_KEY || "sk-nnnxffmtbjqelxahtuxjmqdhvbxkaoemdmcsqmzujczwsugj",
  baseURL: "https://api.siliconflow.cn/v1",
  model: "deepseek-ai/DeepSeek-V3", // 修正模型名
  defaultParams: {
    temperature: 0.8,
    top_p: 0.9,
    max_tokens: 2000,
  }
};

// 性格预设模板
export const PERSONA_PRESETS = [
  {
    name: "活力小太阳",
    description: "超级外向、充满正能量、永远热情",
    persona: {
      honesty: 0.7,
      emotionality: 0.9,
      extraversion: 0.95,
      agreeableness: 0.85,
      conscientiousness: 0.4,
      openness: 0.8
    },
    example_dialogue: [
      "主人主人！我们一起玩球吧！🎾",
      "今天也是超开心的一天！",
      "我不累！我还能跑10圈！"
    ]
  },
  {
    name: "温柔治愈系",
    description: "安静陪伴、善解人意、情感丰富",
    persona: {
      honesty: 0.8,
      emotionality: 0.95,
      extraversion: 0.3,
      agreeableness: 0.9,
      conscientiousness: 0.8,
      openness: 0.6
    },
    example_dialogue: [
      "主人辛苦了，我来陪陪你吧 💙",
      "我会一直陪着你的...",
      "慢慢来，我会等你的"
    ]
  },
  {
    name: "傲娇小调皮",
    description: "有主见、偶尔傲娇、但很爱你",
    persona: {
      honesty: 0.6,
      emotionality: 0.8,
      extraversion: 0.5,
      agreeableness: 0.4,
      conscientiousness: 0.7,
      openness: 0.9
    },
    example_dialogue: [
      "哼，我才不是想你呢...好吧，是一点点",
      "这个玩具还勉强能入眼吧",
      "别误会，我只是碰巧路过你身边"
    ]
  },
  {
    name: "稳重守护者",
    description: "可靠、忠诚、有责任感",
    persona: {
      honesty: 0.95,
      emotionality: 0.5,
      extraversion: 0.4,
      agreeableness: 0.7,
      conscientiousness: 0.95,
      openness: 0.5
    },
    example_dialogue: [
      "我会保护你的，主人",
      "这是我的职责",
      "不用担心，有我在"
    ]
  }
];

// 宠物复刻问卷
export const REPLICATION_QUESTIONNAIRE = [
  {
    id: "social_behavior",
    question: "你的宠物见到陌生人时的反应是？",
    options: [
      {
        text: "立刻热情欢迎",
        scores: { extraversion: 0.9, agreeableness: 0.8, openness: 0.7 }
      },
      {
        text: "观察一会儿后接近",
        scores: { extraversion: 0.5, openness: 0.7, conscientiousness: 0.6 }
      },
      {
        text: "躲起来或保持距离",
        scores: { extraversion: 0.2, emotionality: 0.6, conscientiousness: 0.5 }
      },
      {
        text: "警惕但好奇",
        scores: { openness: 0.8, conscientiousness: 0.6, honesty: 0.7 }
      }
    ]
  },
  {
    id: "playfulness",
    question: "你的宠物有多爱玩？",
    options: [
      {
        text: "非常活跃，随时准备玩",
        scores: { openness: 0.9, extraversion: 0.8, emotionality: 0.7 }
      },
      {
        text: "每天想玩一会儿",
        scores: { openness: 0.6, extraversion: 0.5 }
      },
      {
        text: "只偶尔想玩",
        scores: { openness: 0.4, conscientiousness: 0.5, emotionality: 0.4 }
      },
      {
        text: "很少想玩，更喜欢睡觉",
        scores: { openness: 0.2, emotionality: 0.3, extraversion: 0.2 }
      }
    ]
  },
  {
    id: "affection_level",
    question: "你的宠物如何表达感情？",
    options: [
      {
        text: "非常粘人，时刻想靠近",
        scores: { emotionality: 0.9, agreeableness: 0.8, extraversion: 0.7 }
      },
      {
        text: "经常主动求摸摸",
        scores: { emotionality: 0.7, agreeableness: 0.6 }
      },
      {
        text: "偶尔表达亲密",
        scores: { emotionality: 0.5, agreeableness: 0.5 }
      },
      {
        text: "比较独立，不常表达",
        scores: { emotionality: 0.3, openness: 0.4, extraversion: 0.3 }
      }
    ]
  },
  {
    id: "response_to_commands",
    question: "你叫宠物名字时，它通常会？",
    options: [
      {
        text: "立刻跑过来",
        scores: { conscientiousness: 0.9, agreeableness: 0.8, honesty: 0.7 }
      },
      {
        text: "有时候会过来",
        scores: { conscientiousness: 0.6, agreeableness: 0.5 }
      },
      {
        text: "看心情决定",
        scores: { conscientiousness: 0.3, openness: 0.6, extraversion: 0.5 }
      },
      {
        text: "基本不理会",
        scores: { conscientiousness: 0.2, openness: 0.7, extraversion: 0.3 }
      }
    ]
  },
  {
    id: "noise_level",
    question: "你的宠物通常有多吵？",
    options: [
      {
        text: "非常安静，很少叫",
        scores: { extraversion: 0.2, emotionality: 0.3, conscientiousness: 0.6 }
      },
      {
        text: "只在需要时叫",
        scores: { extraversion: 0.5, conscientiousness: 0.7 }
      },
      {
        text: "比较喜欢叫",
        scores: { extraversion: 0.8, emotionality: 0.6 }
      },
      {
        text: "非常爱叫，很吵闹",
        scores: { extraversion: 0.95, emotionality: 0.8, openness: 0.6 }
      }
    ]
  }
];

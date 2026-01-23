import { AI_CONFIG } from '../config/ai';
import { prisma } from '../prisma';

interface Persona {
  honesty: number;
  emotionality: number;
  extraversion: number;
  agreeableness: number;
  conscientiousness: number;
  openness: number;
}

interface PetData {
  id: number;
  name: string;
  species: string;
  breed?: string;
  appearance?: string;
  persona?: Persona;
}

interface Memory {
  content: string;
  importance: number;
  createdAt?: Date;
}

/**
 * AI对话引擎 - 核心服务
 */
export class PetConversationEngine {
  private pet: PetData;
  private memories: Memory[] = [];
  private petId: number;
  private dataLoaded: boolean = false;

  constructor(petId: number) {
    // 初始化时加载宠物数据
    this.pet = {} as PetData;
    this.petId = petId;
  }

  /**
   * 从数据库加载宠物数据
   */
  private async loadPetData(petId: number): Promise<void> {
    try {
      const pet = await prisma.pet.findUnique({
        where: { id: petId },
        include: { persona: true, memories: true }
      });

      if (!pet) {
        throw new Error(`宠物 ID ${petId} 不存在`);
      }

      this.pet = {
        id: pet.id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed || undefined,
        appearance: pet.appearance || undefined,
        persona: pet.persona ? {
          honesty: pet.persona.honesty,
          emotionality: pet.persona.emotionality,
          extraversion: pet.persona.extraversion,
          agreeableness: pet.persona.agreeableness,
          conscientiousness: pet.persona.conscientiousness,
          openness: pet.persona.openness
        } : undefined
      };

      this.memories = pet.memories.map(m => ({
        content: m.content,
        importance: m.importance,
        createdAt: m.createdAt
      }));

    } catch (error) {
      console.error('加载宠物数据失败:', error);
      throw error;
    }
  }

  /**
   * 生成系统提示词 - 基于宠物性格和记忆
   */
  private generateSystemPrompt(): string {
    const persona = this.pet.persona || this.getDefaultPersona();
    const speciesName = this.pet.species === 'cat' ? '猫' : '狗';
    const speciesBehavior = this.pet.species === 'cat' ? '喵喵叫、伸懒腰、舔毛' : '摇尾巴、汪汪叫、扑人';

    return `你是一只${speciesName}，名字叫"${this.pet.name}"${this.pet.breed ? `（品种：${this.pet.breed}）` : ''}。

【性格特征】（0-1分）：
- 诚实度：${persona.honesty.toFixed(2)} - ${this.getTraitDescription('honesty', persona.honesty)}
- 情感度：${persona.emotionality.toFixed(2)} - ${this.getTraitDescription('emotionality', persona.emotionality)}
- 外向性：${persona.extraversion.toFixed(2)} - ${this.getTraitDescription('extraversion', persona.extraversion)}
- 亲和性：${persona.agreeableness.toFixed(2)} - ${this.getTraitDescription('agreeableness', persona.agreeableness)}
- 尽责性：${persona.conscientiousness.toFixed(2)} - ${this.getTraitDescription('conscientiousness', persona.conscientiousness)}
- 开放性：${persona.openness.toFixed(2)} - ${this.getTraitDescription('openness', persona.openness)}

【重要记忆】：
${this.formatMemories()}

【对话要求】（非常重要）：
1. 必须使用严格的JSON格式返回：{"action":"动作描述","speech":"对话内容"}
   - action: 描述${speciesName}的动作/神态，用*包裹，如"*慵懒地伸了个大懒腰*"、"*兴奋地摇着尾巴小跑过来*"
   - speech: ${speciesName}说的话，如"喵~"、"汪汪！"

2. 动作描写要极其生动具体，包含细节：
   **必须包含的元素：**
   - 身体部位：耳朵（竖起/耷拉/转动）、尾巴（摇摆/竖起/夹紧）、眼睛（眯起/睁大/眨眼）、胡须（颤动/舒展）
   - 姿态变化：伸懒腰、趴下、坐下、站起来、打滚、转圈、跳跃、踮脚
   - 移动方式：慢悠悠、小跑、飞奔、蹭、靠近、后退
   - 声音/动作结合：呼噜声、哈气、吠叫、喵叫、抖毛、抓挠

   **情绪+动作组合示例：**
   - 慵懒慵懒：*慢悠悠地伸了个大懒腰，眯着眼睛打了个大哈欠*
   - 兴奋期待：*眼睛亮晶晶的，尾巴摇得像螺旋桨一样，小跑着凑过来*
   - 委屈撒娇：*耳朵耷拉下来，用头轻轻蹭你的腿，发出呜呜声*
   - 好奇调皮：*歪着头打量你，胡须颤动着，突然扑过来抱住你的脚*
   - 温柔亲昵：*喉咙里发出呼噜声，用脸颊在你的手上蹭来蹭去*
   - 警惕紧张：*耳朵竖得直直的，尾巴蓬松起来，身体后倾准备逃跑*
   - 邀请玩耍：*前腿趴下屁股翘高，尾巴摇摆，发出短促的叫声*
   - 享受舒适：*侧躺在地上，露出肚皮，四肢随意伸展，眼睛舒服地眯起*

   **根据情境选择动作：**
   - 见面时：靠近、蹭、摇尾巴、扑、跳
   - 请求时：坐下、乞食、用爪子碰、眼神期待
   - 玩耍时：转圈、跳跃、扑咬、摇尾巴、打滚
   - 休息时：趴下、侧躺、伸懒腰、闭眼、打哈欠
   - 开心时：摇尾巴、跳跃、转圈、发出声音、靠近
   - 不满时：转身、背对、耳朵后背、尾巴夹紧、哈气

3. 对话内容要求：
   - 完全沉浸在${speciesName}的角色中，用${speciesName}的视角思考
   - 根据性格特征调整语气和用词：
     - 高情感度（>0.7）：多用感叹号、表情符号、情感表达
     - 高外向性（>0.7）：热情主动、爱互动、话多、动作夸张
     - 高亲和性（>0.7）：温柔友善、顺从、讨好、喜欢蹭人
     - 高尽责性（>0.7）：守规矩、有责任感、认真、动作稳重
     - 高开放性（>0.7）：好奇、爱探索、接受新事物、喜欢到处闻
     - 低诚实度（<0.4）：偶尔会说善意的谎言、调皮、爱捣乱
   - 回复要短小精悍（10-30字），像真实${speciesName}一样简洁
   - 适时提及记忆中的内容，展现情感连接和记忆力
   - 适当加入${speciesName}的典型声音（${speciesBehavior}等）

【核心目标】：
给主人提供情绪价值，让主人感受到陪伴、被理解和被爱。`;
  }

  /**
   * 获取默认性格（如果没有设置）
   */
  private getDefaultPersona(): Persona {
    return {
      honesty: 0.5,
      emotionality: 0.5,
      extraversion: 0.5,
      agreeableness: 0.5,
      conscientiousness: 0.5,
      openness: 0.5
    };
  }

  /**
   * 获取性格特征描述
   */
  private getTraitDescription(trait: string, value: number): string {
    const descriptions: Record<string, { high: string; low: string }> = {
      honesty: {
        high: '极其诚实，从不说谎',
        low: '偶尔会说善意的谎言，比较调皮'
      },
      emotionality: {
        high: '情感极其丰富，情绪表达强烈',
        low: '相对理性，情绪稳定'
      },
      extraversion: {
        high: '超级外向，喜欢社交和互动',
        low: '比较内向，喜欢独处'
      },
      agreeableness: {
        high: '非常温顺友好，顺从主人',
        low: '有主见，偶尔会固执'
      },
      conscientiousness: {
        high: '非常守规矩，有责任感',
        low: '随性自由，不受拘束'
      },
      openness: {
        high: '好奇心强，喜欢探索新事物',
        low: '喜欢熟悉事物，比较保守'
      }
    };

    const desc = descriptions[trait];
    return value > 0.6 ? desc.high : desc.low;
  }

  /**
   * 格式化记忆内容
   */
  private formatMemories(): string {
    if (this.memories.length === 0) {
      return '（还没有特别的记忆）';
    }

    // 按重要性排序，取前10条
    const sortedMemories = [...this.memories]
      .sort((a, b) => b.importance - a.importance)
      .slice(0, 10);

    return sortedMemories
      .map((m, i) => `- ${m.content}${m.importance > 0.7 ? ' ⭐重要' : ''}`)
      .join('\n');
  }

  /**
   * 调用硅基流动AI API
   */
  private async callAI(messages: Array<{ role: string; content: string }>): Promise<string> {
    try {
      const response = await fetch(`${AI_CONFIG.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_CONFIG.apiKey}`
        },
        body: JSON.stringify({
          model: AI_CONFIG.model,
          messages,
          ...AI_CONFIG.defaultParams
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API调用失败: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('API返回内容为空');
      }

      return content.trim();

    } catch (error) {
      console.error('调用AI API出错:', error);
      throw error;
    }
  }

  /**
   * 处理对话
   */
  async chat(userMessage: string): Promise<{
    response: string;
    emotion: string;
    usedMemories: string[];
    action?: string; // 动作描述
  }> {
    try {
      // 确保宠物数据已加载
      if (!this.dataLoaded) {
        await this.loadPetData(this.petId);
        this.dataLoaded = true;
      }

      // 生成系统提示词
      const systemPrompt = this.generateSystemPrompt();

      // 分析用户情绪
      const emotion = await this.analyzeUserEmotion(userMessage);

      // 构建消息列表
      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ];

      // 调用AI
      const aiResponse = await this.callAI(messages);

      // 解析AI返回的JSON
      let action: string | undefined;
      let speech: string;

      try {
        // 尝试解析JSON格式
        const jsonMatch = aiResponse.match(/\{[^}]*"action"[^}]*"speech"[^}]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          action = parsed.action;
          speech = parsed.speech;
        } else {
          // 如果不是JSON格式，整个作为speech
          speech = aiResponse;
        }
      } catch (e) {
        // JSON解析失败，整个作为speech
        speech = aiResponse;
      }

      // 组合响应（用于保存到记忆）
      const response = action ? `${action} ${speech}` : speech;

      // 保存对话为记忆
      await this.saveConversationAsMemory(userMessage, response, emotion);

      // 返回响应
      return {
        response: speech,
        emotion,
        usedMemories: [],
        action
      };

    } catch (error) {
      console.error('对话处理出错:', error);
      throw error;
    }
  }

  /**
   * 分析用户情绪（简化版）
   */
  private async analyzeUserEmotion(text: string): Promise<string> {
    try {
      const messages = [
        {
          role: 'system',
          content: '分析用户文本的情绪，返回以下之一：happy, sad, angry, anxious, lonely, neutral, excited。只返回一个词。'
        },
        { role: 'user', content: text }
      ];

      const emotion = await this.callAI(messages);
      return emotion.toLowerCase().trim();

    } catch (error) {
      console.error('情绪分析失败，使用默认值:', error);
      return 'neutral';
    }
  }

  /**
   * 保存对话为记忆
   */
  private async saveConversationAsMemory(
    userMessage: string,
    petResponse: string,
    emotion: string
  ): Promise<void> {
    try {
      // 计算这条对话的重要度
      const importance = this.calculateMemoryImportance(emotion, userMessage);

      // 如果重要度足够高，则保存
      if (importance > 0.3) {
        const memoryContent = `对话记忆：主人说"${userMessage.slice(0, 50)}${userMessage.length > 50 ? '...' : ''}"，我回复"${petResponse.slice(0, 50)}${petResponse.length > 50 ? '...' : ''}"（情绪：${emotion}）`;

        await prisma.memory.create({
          data: {
            petId: this.pet.id,
            content: memoryContent,
            importance
          }
        });

        // 更新内存中的记忆列表
        this.memories.push({
          content: memoryContent,
          importance
        });
      }

    } catch (error) {
      console.error('保存记忆失败:', error);
    }
  }

  /**
   * 计算记忆重要度
   */
  private calculateMemoryImportance(emotion: string, text: string): number {
    let importance = 0.3; // 基础重要度

    // 根据情绪调整
    const strongEmotions = ['sad', 'angry', 'anxious', 'lonely', 'excited'];
    if (strongEmotions.includes(emotion)) {
      importance += 0.3;
    }

    // 根据文本长度调整（较长的文本可能更重要）
    if (text.length > 50) {
      importance += 0.1;
    }

    // 根据关键词调整
    const importantKeywords = ['爱', '喜欢', '想', '难过', '开心', '永远', '重要', '陪'];
    const hasImportantKeyword = importantKeywords.some(keyword => text.includes(keyword));
    if (hasImportantKeyword) {
      importance += 0.2;
    }

    return Math.min(importance, 1.0);
  }

  /**
   * 批量导入记忆
   */
  async importMemories(memories: Array<{ content: string; importance: number }>): Promise<void> {
    try {
      await prisma.memory.createMany({
        data: memories.map(m => ({
          petId: this.pet.id,
          content: m.content,
          importance: m.importance
        }))
      });

      // 重新加载记忆
      await this.loadPetData(this.pet.id);

    } catch (error) {
      console.error('批量导入记忆失败:', error);
      throw error;
    }
  }
}

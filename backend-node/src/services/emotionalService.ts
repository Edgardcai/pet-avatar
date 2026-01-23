import { AI_CONFIG } from '../config/ai';

interface UserEmotion {
  primaryEmotion: 'happy' | 'sad' | 'angry' | 'anxious' | 'lonely' | 'neutral' | 'excited';
  intensity: number;
  needsAffection: boolean;
  needsEncouragement: boolean;
  needsListening: boolean;
}

interface Persona {
  honesty: number;
  emotionality: number;
  extraversion: number;
  agreeableness: number;
  conscientiousness: number;
  openness: number;
}

/**
 * 情绪价值系统
 */
export class EmotionalValueSystem {
  /**
   * 分析用户情绪（从文本）
   */
  async analyzeUserEmotion(text: string): Promise<UserEmotion> {
    try {
      const prompt = `分析这段文字的情绪，返回JSON格式：
"${text}"

返回格式：
{
  "primaryEmotion": "happy/sad/angry/anxious/lonely/neutral/excited之一",
  "intensity": 0.0-1.0（情绪强度）,
  "needsAffection": true/false（是否需要感情支持）,
  "needsEncouragement": true/false（是否需要鼓励）,
  "needsListening": true/false（是否只是需要倾听）
}

注意：
- 只返回JSON，不要其他内容
- intensity根据情绪表达的强烈程度判断
- 根据内容判断用户的需求类型`;

      const response = await this.callAI(prompt, 0.3);

      try {
        return JSON.parse(response) as UserEmotion;
      } catch (parseError) {
        // 如果解析失败，返回默认值
        console.error('情绪分析JSON解析失败');
        return this.getDefaultEmotion();
      }

    } catch (error) {
      console.error('分析用户情绪失败:', error);
      return this.getDefaultEmotion();
    }
  }

  /**
   * 生成共情回复
   */
  async generateEmpatheticResponse(
    userEmotion: UserEmotion,
    userMessage: string,
    petPersona: Persona,
    petName: string,
    species: 'cat' | 'dog'
  ): Promise<string> {
    try {
      const speciesName = species === 'cat' ? '猫' : '狗';
      const highEmotionality = petPersona.emotionality > 0.7;
      const highAgreeableness = petPersona.agreeableness > 0.7;
      const highExtraversion = petPersona.extraversion > 0.7;

      const prompt = `你是一只${speciesName}，名字叫"${petName}"。

【用户当前状态】：
- 情绪：${userEmotion.primaryEmotion}（强度：${userEmotion.intensity}）
- 需求：感情支持=${userEmotion.needsAffection}, 鼓励=${userEmotion.needsEncouragement}, 倾听=${userEmotion.needsListening}
- 用户说："${userMessage}"

【你的性格】：
- 诚实度：${petPersona.honesty}
- 情感度：${petPersona.emotionality}${highEmotionality ? '（情感非常丰富，会用更多情感表达）' : ''}
- 外向性：${petPersona.extraversion}${highExtraversion ? '（非常外向热情）' : ''}
- 亲和性：${petPersona.agreeableness}${highAgreeableness ? '（非常温顺友善）' : ''}
- 尽责性：${petPersona.conscientiousness}
- 开放性：${petPersona.openness}

请生成一个回复，要求：
1. 根据用户情绪调整语气（例如用户难过时用温柔安慰的语气）
2. 符合你的性格特征
3. 提供情绪价值（安慰、鼓励、陪伴或倾听）
4. 回复要自然，不要说教
5. 长度：10-30字
6. 可以用适当的表情符号或动作描述（如摇尾巴、蹭蹭等）
7. ${highEmotionality ? '多用感叹号和情感表达' : '保持适度的情感'}
8. ${userEmotion.needsAffection ? '主动表达爱意和关心' : ''}
9. ${userEmotion.needsEncouragement ? '给予积极的鼓励' : ''}
10. ${userEmotion.needsListening ? '表现出你在认真倾听' : ''}

只返回回复内容，不要其他说明。`;

      const response = await this.callAI(prompt, 0.9);
      return response.trim();

    } catch (error) {
      console.error('生成共情回复失败:', error);

      // 返回默认回复
      const defaultResponses = {
        sad: `${petName}轻轻蹭了蹭你的手，似乎想安慰你 💙`,
        happy: `${petName}开心地摇起了尾巴！`,
        angry: `${petName}安静地陪在你身边`,
        anxious: `${petName}用温柔的眼神看着你，让你安心`,
        lonely: `${petName}靠过来，紧紧依偎着你`,
        neutral: `${petName}好奇地看着你`,
        excited: `${petName}也变得兴奋起来！`
      };

      return defaultResponses[userEmotion.primaryEmotion] ||
        `${petName}温柔地看着你`;
    }
  }

  /**
   * 检测情绪变化（用于记忆系统）
   */
  async detectEmotionalChange(
    previousEmotions: UserEmotion[],
    currentEmotion: UserEmotion
  ): Promise<{
    hasChanged: boolean;
    changeType: 'improved' | 'worsened' | 'stable';
    significance: number; // 0-1
  }> {
    if (previousEmotions.length === 0) {
      return { hasChanged: false, changeType: 'stable', significance: 0 };
    }

    // 计算之前的平均情绪强度
    const avgIntensity = previousEmotions.reduce(
      (sum, e) => sum + e.intensity,
      0
    ) / previousEmotions.length;

    // 计算变化
    const intensityChange = Math.abs(currentEmotion.intensity - avgIntensity);
    const hasChanged = intensityChange > 0.2;

    // 判断是好转还是恶化
    let changeType: 'improved' | 'worsened' | 'stable' = 'stable';
    if (hasChanged) {
      // 如果之前是负面情绪，现在情绪强度降低 = 好转
      const negativeEmotions = ['sad', 'angry', 'anxious', 'lonely'];
      if (negativeEmotions.includes(currentEmotion.primaryEmotion)) {
        changeType = currentEmotion.intensity < avgIntensity ? 'improved' : 'worsened';
      } else {
        changeType = currentEmotion.intensity > avgIntensity ? 'improved' : 'worsened';
      }
    }

    return {
      hasChanged,
      changeType,
      significance: Math.min(intensityChange, 1.0)
    };
  }

  /**
   * 生成情绪化行为建议（用于3D动画）- 增强版
   */
  generateBehaviorSuggestion(emotion: UserEmotion, persona: Persona, species: 'cat' | 'dog'): {
    animation: string;
    facialExpression: string;
    action: string;
    detailedAction: string; // 详细的动作描述，供前端动画系统使用
  } {
    // 根据物种和性格调整行为
    const isExtraverted = persona.extraversion > 0.6;
    const isEmotional = persona.emotionality > 0.6;
    const isAgreeable = persona.agreeableness > 0.6;

    const behaviors: Record<string, any> = {
      sad: {
        animation: isExtraverted ? 'approach_cuddle' : 'sit_close',
        facialExpression: 'concerned_loving',
        action: isExtraverted ? '快步走过来用头蹭你的手' : '安静地坐在你身边',
        detailedAction: species === 'cat'
          ? '*耳朵轻轻向后，慢悠悠地走过来，用脸颊在你的手上蹭来蹭去，喉咙里发出温柔的呼噜声*'
          : '*耳朵耷拉下来，眼神温柔地看着你，轻轻用鼻子碰你的手，然后把头枕在你的腿上*'
      },
      happy: {
        animation: 'wag_tail_excited',
        facialExpression: 'happy_bright',
        action: '开心地摇尾巴跳跃',
        detailedAction: species === 'cat'
          ? '*尾巴竖得笔直，尖端微微弯曲，快步小跑过来，发出轻快的"喵~"声，然后在你脚边转圈*'
          : '*尾巴摇得像螺旋桨，眼睛亮晶晶的，兴奋地小跳几下，发出欢快的"汪汪"声*'
      },
      excited: {
        animation: isEmotional ? 'jump_spin' : 'wag_tail_fast',
        facialExpression: 'excited_playful',
        action: '兴奋地跳跃转圈',
        detailedAction: species === 'cat'
          ? '*瞳孔放大，胡须向前伸展，突然蹦起来，在空中转了个圈，落地后立刻摆出玩耍的姿势，屁股翘高前腿趴下*'
          : '*整个身体都在摇摆，尾巴摇得飞快，跳起来用前爪搭在你身上，舌头伸出来哈气，眼睛里闪着光*'
      },
      angry: {
        animation: 'calm_approach_careful',
        facialExpression: 'calm_cautious',
        action: isAgreeable ? '小心翼翼地靠近' : '保持距离观察',
        detailedAction: species === 'cat'
          ? '*胡须微微向后，身体放低，慢慢靠近，眼睛盯着你的脸看，尾巴尖轻轻摆动，试探性地伸出爪子碰碰你*'
          : '*耳朵向后贴着，身体略微后倾，用鼻子嗅探空气，慢慢靠近但保持可以后退的姿势，发出轻微的呜呜声*'
      },
      anxious: {
        animation: 'gentle_nudge_comfort',
        facialExpression: 'gentle_reassuring',
        action: '温柔地靠近安慰',
        detailedAction: species === 'cat'
          ? '*轻手轻脚地走过来，身体微微弓起，用头顶轻轻撞你的手，然后侧身靠在你身上，发出安抚的呼噜声*'
          : '*压低身体慢慢靠近，用温柔的眼神看着你，轻轻舔你的手，然后把整个身体靠在你腿上，传递温暖*'
      },
      lonely: {
        animation: 'cuddle_close',
        facialExpression: 'affectionate_warm',
        action: '紧紧依偎',
        detailedAction: species === 'cat'
          ? '*用力在你腿上蹭来蹭去，然后跳上你的大腿，团成一团，把头埋在你怀里，呼噜声震动着整个身体*'
          : '*眼神专注地看着你，慢慢爬到你身边，把整个身体靠在你身上，头枕在你腿上，发出满足的叹息声*'
      },
      neutral: {
        animation: 'look_attentive_curious',
        facialExpression: 'curious_interested',
        action: '好奇地打量',
        detailedAction: species === 'cat'
          ? '*歪着头看你，耳朵一前一后地转动，尾巴尖轻轻摆动，突然向前走几步，又停下来继续观察*'
          : '*坐下来，头微微歪向一边，耳朵竖得直直的，眼睛专注地看着你，尾巴慢慢摇摆，等待你的下一步动作*'
      }
    };

    const behavior = behaviors[emotion.primaryEmotion] || behaviors.neutral;

    // 根据需求类型微调
    if (emotion.needsAffection && isAgreeable) {
      behavior.detailedAction = behavior.detailedAction.replace('轻轻', '用力').replace('温柔', '热情');
    }
    if (emotion.needsEncouragement && isExtraverted) {
      behavior.detailedAction = behavior.detailedAction + (species === 'cat' ? '，然后仰起头喵喵叫' : '，然后发出鼓励的短促吠叫');
    }

    return behavior;
  }

  /**
   * 默认情绪
   */
  private getDefaultEmotion(): UserEmotion {
    return {
      primaryEmotion: 'neutral',
      intensity: 0.3,
      needsAffection: false,
      needsEncouragement: false,
      needsListening: false
    };
  }

  /**
   * 调用AI API
   */
  private async callAI(prompt: string, temperature: number = 0.7): Promise<string> {
    try {
      const response = await fetch(`${AI_CONFIG.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_CONFIG.apiKey}`
        },
        body: JSON.stringify({
          model: AI_CONFIG.model,
          messages: [
            {
              role: 'system',
              content: '你是一个专业的情绪分析专家，擅长理解人类情绪并提供情感支持。'
            },
            { role: 'user', content: prompt }
          ],
          temperature,
          max_tokens: 800
        })
      });

      if (!response.ok) {
        throw new Error(`API调用失败: ${response.status}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content?.trim() || '';

    } catch (error) {
      console.error('AI调用失败:', error);
      throw error;
    }
  }

  /**
   * 评估情绪价值得分（用于衡量一次交互的情感质量）
   */
  calculateEmotionalValueScore(
    userEmotion: UserEmotion,
    petResponse: string,
    persona: Persona
  ): number {
    let score = 0.5; // 基础分

    // 如果用户需要支持，检查回复是否提供了支持
    if (userEmotion.needsAffection) {
      const affectionKeywords = ['爱', '喜欢', '陪', '在', '抱', '蹭'];
      const hasAffection = affectionKeywords.some(kw => petResponse.includes(kw));
      if (hasAffection) score += 0.2;
    }

    if (userEmotion.needsEncouragement) {
      const encourageKeywords = ['加油', '可以', '能行', '棒', '厉害'];
      const hasEncouragement = encourageKeywords.some(kw => petResponse.includes(kw));
      if (hasEncouragement) score += 0.2;
    }

    // 根据宠物性格调整评分
    if (persona.emotionality > 0.7) {
      // 高情感度的宠物应该有更多情感表达
      const emotionalMarkers = ['!', '~', '💙', '❤️', '🎾', '✨'];
      const hasEmotion = emotionalMarkers.some(m => petResponse.includes(m));
      if (hasEmotion) score += 0.1;
    }

    return Math.min(score, 1.0);
  }
}

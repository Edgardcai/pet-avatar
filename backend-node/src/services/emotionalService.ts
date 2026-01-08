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
   * 生成情绪化行为建议（用于3D动画）
   */
  generateBehaviorSuggestion(emotion: UserEmotion, persona: Persona): {
    animation: string;
    facialExpression: string;
    action: string;
  } {
    const behaviors = {
      sad: {
        animation: persona.extraversion > 0.5 ? 'approach' : 'sit_close',
        facialExpression: 'concerned',
        action: '靠近用户，表达安慰'
      },
      happy: {
        animation: 'wag_tail',
        facialExpression: 'happy',
        action: '开心地摇尾巴'
      },
      excited: {
        animation: 'jump',
        facialExpression: 'excited',
        action: '跳跃表达兴奋'
      },
      angry: {
        animation: 'calm_approach',
        facialExpression: 'calm',
        action: '安静地陪伴'
      },
      anxious: {
        animation: 'gentle_nudge',
        facialExpression: 'gentle',
        action: '温柔地蹭蹭'
      },
      lonely: {
        animation: 'cuddle',
        facialExpression: 'affectionate',
        action: '紧紧依偎'
      },
      neutral: {
        animation: 'look_attentive',
        facialExpression: 'curious',
        action: '好奇地看着'
      }
    };

    return behaviors[emotion.primaryEmotion] || behaviors.neutral;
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

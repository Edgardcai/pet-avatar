import { AI_CONFIG } from '../config/ai';
import { prisma } from '../prisma';
import { REPLICATION_QUESTIONNAIRE } from '../config/ai';

interface PersonaScores {
  honesty?: number;
  emotionality?: number;
  extraversion?: number;
  agreeableness?: number;
  conscientiousness?: number;
  openness?: number;
}

interface QuestionnaireAnswer {
  questionId: string;
  selectedOption: number;
}

interface ImageAnalysis {
  species: 'cat' | 'dog';
  breed?: string;
  colorPattern?: string;
  size?: string;
  distinctiveFeatures?: string;
  estimatedAge?: string;
  expression?: string;
}

/**
 * 宠物复刻服务
 */
export class PetReplicationService {
  /**
   * 从图片分析宠物外观（使用Vision API）
   */
  async analyzeFromImages(imageBase64List: string[]): Promise<ImageAnalysis> {
    try {
      // 如果有AI Vision API能力，可以调用
      // 这里提供一个基于AI的描述性方案
      const analysisPrompt = `我有多张宠物的照片，请帮我分析这些宠物的特征。

请以JSON格式返回：
{
  "species": "cat或dog",
  "breed": "品种（如金毛、英短、哈士奇等）",
  "colorPattern": "毛色和花纹描述",
  "size": "体型（小型/中型/大型）",
  "distinctiveFeatures": "显著特征（如折耳、不同颜色的眼睛、特殊花纹等）",
  "estimatedAge": "预估年龄段（幼年/成年/老年）",
  "expression": "表情特征（如友善、高冷、调皮等）"
}

注意���如果无法确定某些信息，请根据常见特征给出合理推测。`;

      const response = await this.callAI(analysisPrompt);

      // 尝试解析JSON
      try {
        const analysis = JSON.parse(response);
        return analysis as ImageAnalysis;
      } catch (parseError) {
        // 如果AI没有返回有效JSON，再次请求
        const retryPrompt = `请严格按照JSON格式返回以下宠物分析结果。之前的回复不是有效JSON。${analysisPrompt}`;
        const retryResponse = await this.callAI(retryPrompt);
        return JSON.parse(retryResponse) as ImageAnalysis;
      }

    } catch (error) {
      console.error('图片分析失败:', error);

      // 返回默认值
      return {
        species: 'cat',
        breed: '未知品种',
        colorPattern: '未知毛色',
        size: '中型',
        distinctiveFeatures: '',
        estimatedAge: '成年',
        expression: '友善'
      };
    }
  }

  /**
   * 从问卷推断性格
   */
  async inferPersonaFromQuestionnaire(
    answers: QuestionnaireAnswer[]
  ): Promise<{
    persona: PersonaScores;
    confidence: number;
  }> {
    try {
      // 初始化分数累加器
      const scoreSums: Record<string, number[]> = {
        honesty: [],
        emotionality: [],
        extraversion: [],
        agreeableness: [],
        conscientiousness: [],
        openness: []
      };

      // 处理每个问题的答案
      for (const answer of answers) {
        const question = REPLICATION_QUESTIONNAIRE.find(
          q => q.id === answer.questionId
        );

        if (!question) continue;

        const selectedOption = question.options[answer.selectedOption];
        if (!selectedOption) continue;

        // 累加每个维度的分数
        for (const [trait, score] of Object.entries(selectedOption.scores)) {
          scoreSums[trait].push(score as number);
        }
      }

      // 计算平均分
      const persona: PersonaScores = {};
      for (const [trait, scores] of Object.entries(scoreSums)) {
        if (scores.length > 0) {
          const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
          persona[trait as keyof PersonaScores] = Math.round(avgScore * 100) / 100;
        }
      }

      // 计算置信度（基于回答的问题数量）
      const confidence = Math.min(answers.length / REPLICATION_QUESTIONNAIRE.length, 1.0);

      return { persona, confidence };

    } catch (error) {
      console.error('问卷分析失败:', error);
      throw error;
    }
  }

  /**
   * 使用AI增强推断性格（结合问卷和描述）
   */
  async enhancePersonaWithAI(
    questionnaireScores: PersonaScores,
    ownerDescription: string
  ): Promise<PersonaScores> {
    try {
      const prompt = `基于以下信息，推断并优化宠物的性格参数（0-1之间的浮点数）：

【问卷评分】：
${JSON.stringify(questionnaireScores, null, 2)}

【主人描述】：
${ownerDescription}

请返回JSON格式（保持相同的键，但可以调整数值使其更准确）：
{
  "honesty": 0.0-1.0,
  "emotionality": 0.0-1.0,
  "extraversion": 0.0-1.0,
  "agreeableness": 0.0-1.0,
  "conscientiousness": 0.0-1.0,
  "openness": 0.0-1.0
}

注意：
1. 如果主人的描述与问卷有冲突，以主人的描述为准
2. 数值应该精确到小数点后两位
3. 确保数值在0-1之间`;

      const response = await this.callAI(prompt);

      try {
        return JSON.parse(response) as PersonaScores;
      } catch (parseError) {
        console.error('AI返回的不是有效JSON，使用问卷原始分数');
        return questionnaireScores;
      }

    } catch (error) {
      console.error('AI增强性格推断失败:', error);
      return questionnaireScores;
    }
  }

  /**
   * 生成背景故事
   */
  async generateBackstory(
    petName: string,
    species: string,
    breed: string,
    persona: PersonaScores
  ): Promise<string> {
    try {
      const prompt = `请为一只名叫"${petName}"的${species === 'cat' ? '猫' : '狗'}${breed ? `（${breed}）` : ''}生成一个温馨的背景故事（3-5句话）。

性格特征：
- 诚实度：${persona.honesty}
- 情感度：${persona.emotionality}
- 外向性：${persona.extraversion}
- 亲和性：${persona.agreeableness}
- 尽责性：${persona.conscientiousness}
- 开放性：${persona.openness}

要求：
1. 故事要温馨感人，能提供情绪价值
2. 符合性格特征
3. 体现宠物的独特性
4. 让主人更容易产生情感连接
5. 不要太长，3-5句话即可`;

      return await this.callAI(prompt);

    } catch (error) {
      console.error('生成背景故事失败:', error);
      return `${petName}是一只特别的${species === 'cat' ? '猫咪' : '狗狗'}，它有着独特的性格，正在等待与主人建立美好的回忆。`;
    }
  }

  /**
   * 调用AI API
   */
  private async callAI(prompt: string): Promise<string> {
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
              content: '你是一个专业的宠物性格分析师和故事创作者，擅长理解和描述宠物的特征。'
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 1000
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
}

/**
 * 宠物生成服务（从零创建）
 */
export class PetGenerationService {
  /**
   * 从用户描述生成宠物
   */
  async generateFromDescription(userDescription: string): Promise<{
    name: string;
    species: 'cat' | 'dog';
    breed: string;
    appearance: string;
    persona: PersonaScores;
    backstory: string;
  }> {
    try {
      const prompt = `用户想要一只虚拟宠物，描述如下：
"${userDescription}"

请生成并返回JSON格式：
{
  "name": "宠物名字（如果用户没指定，请生成一个可爱的名字）",
  "species": "cat或dog",
  "breed": "品种（如金毛、英短、柯基等）",
  "appearance": "外观描述（颜色、体型、花纹等，20-30字）",
  "persona": {
    "honesty": 0.0-1.0,
    "emotionality": 0.0-1.0,
    "extraversion": 0.0-1.0,
    "agreeableness": 0.0-1.0,
    "conscientiousness": 0.0-1.0,
    "openness": 0.0-1.0
  },
  "backstory": "生成一个背景故事（3-5句话），让宠物更有生命力"
}

注意：
1. 性格数值要与用户描述匹配
2. 背景故事要温馨，能提供情绪价值
3. 所有字段都必须填写
4. 数值精确到小数点后两位`;

      const response = await this.callAI(prompt);

      try {
        return JSON.parse(response);
      } catch (parseError) {
        console.error('AI返回的不是有效JSON');
        throw new Error('生成宠物信息失败');
      }

    } catch (error) {
      console.error('从描述生成宠物失败:', error);
      throw error;
    }
  }

  /**
   * 应用性格预设
   */
  applyPersonaPreset(presetName: string): PersonaScores {
    const presets = [
      {
        name: "活力小太阳",
        persona: {
          honesty: 0.7,
          emotionality: 0.9,
          extraversion: 0.95,
          agreeableness: 0.85,
          conscientiousness: 0.4,
          openness: 0.8
        }
      },
      {
        name: "温柔治愈系",
        persona: {
          honesty: 0.8,
          emotionality: 0.95,
          extraversion: 0.3,
          agreeableness: 0.9,
          conscientiousness: 0.8,
          openness: 0.6
        }
      },
      {
        name: "傲娇小调皮",
        persona: {
          honesty: 0.6,
          emotionality: 0.8,
          extraversion: 0.5,
          agreeableness: 0.4,
          conscientiousness: 0.7,
          openness: 0.9
        }
      },
      {
        name: "稳重守护者",
        persona: {
          honesty: 0.95,
          emotionality: 0.5,
          extraversion: 0.4,
          agreeableness: 0.7,
          conscientiousness: 0.95,
          openness: 0.5
        }
      }
    ];

    const preset = presets.find(p => p.name === presetName);
    return preset?.persona || {
      honesty: 0.5,
      emotionality: 0.5,
      extraversion: 0.5,
      agreeableness: 0.5,
      conscientiousness: 0.5,
      openness: 0.5
    };
  }

  /**
   * 调用AI API
   */
  private async callAI(prompt: string): Promise<string> {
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
              content: '你是一个专业的宠物设计师，擅长根据用户需求创建完美的虚拟宠物。'
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.8,
          max_tokens: 1500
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
}

import { Router } from 'express';
import { prisma } from '../prisma';
import { z } from 'zod';
import { PetConversationEngine } from '../services/aiService';
import { PetReplicationService, PetGenerationService } from '../services/replicationService';
import { EmotionalValueSystem } from '../services/emotionalService';
import { PERSONA_PRESETS, REPLICATION_QUESTIONNAIRE } from '../config/ai';

const router = Router();

// ========== 基础 CRUD ==========

const petCreateSchema = z.object({
  name: z.string().min(1),
  species: z.enum(['cat', 'dog']),
  breed: z.string().optional(),
  appearance: z.string().optional(),
});

router.get('/', async (_req, res) => {
  try {
    const pets = await prisma.pet.findMany({
      include: { persona: true, memories: true }
    });
    res.json(pets);
  } catch (error) {
    console.error('获取宠物列表失败:', error);
    res.status(500).json({ error: '获取宠物列表失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const pet = await prisma.pet.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { persona: true, memories: true }
    });

    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    res.json(pet);
  } catch (error) {
    console.error('获取宠物详情失败:', error);
    res.status(500).json({ error: '获取宠物详情失败' });
  }
});

router.post('/', async (req, res) => {
  try {
    const parsed = petCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error });
    }

    const p = parsed.data;
    const pet = await prisma.pet.create({
      data: {
        name: p.name,
        species: p.species,
        breed: p.breed,
        appearance: p.appearance,
        persona: {
          create: {
            honesty: 0.5,
            emotionality: 0.5,
            extraversion: 0.5,
            agreeableness: 0.5,
            conscientiousness: 0.5,
            openness: 0.5,
          },
        },
      },
      include: { persona: true },
    });

    res.status(201).json(pet);
  } catch (error) {
    console.error('创建宠物失败:', error);
    res.status(500).json({ error: '创建宠物失败' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const petId = parseInt(req.params.id);

    // 先删除关联的记忆
    await prisma.memory.deleteMany({
      where: { petId }
    });

    // 再删除关联的性格
    await prisma.persona.delete({
      where: { petId }
    }).catch(() => {
      // 如果没有persona数据，忽略错误
    });

    // 最后删除宠物
    await prisma.pet.delete({
      where: { id: petId }
    });

    res.status(204).send();
  } catch (error) {
    console.error('删除宠物失败:', error);
    res.status(500).json({ error: '删除宠物失败' });
  }
});

// ========== AI 对话 ==========

router.post('/:id/chat', async (req, res) => {
  try {
    const petId = parseInt(req.params.id);
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: '消息不能为空' });
    }

    const engine = new PetConversationEngine(petId);
    const result = await engine.chat(message);

    res.json(result);
  } catch (error) {
    console.error('对话失败:', error);
    res.status(500).json({ error: '对话处理失败', details: error.message });
  }
});

// ========== 性格管理 ==========

router.put('/:id/persona', async (req, res) => {
  try {
    const petId = parseInt(req.params.id);
    const personaData = req.body;

    // 更新或创建性格
    const existingPersona = await prisma.persona.findUnique({
      where: { petId }
    });

    if (existingPersona) {
      const updated = await prisma.persona.update({
        where: { petId },
        data: {
          honesty: personaData.honesty,
          emotionality: personaData.emotionality,
          extraversion: personaData.extraversion,
          agreeableness: personaData.agreeableness,
          conscientiousness: personaData.conscientiousness,
          openness: personaData.openness,
        }
      });
      res.json(updated);
    } else {
      const created = await prisma.persona.create({
        data: {
          petId,
          honesty: personaData.honesty || 0.5,
          emotionality: personaData.emotionality || 0.5,
          extraversion: personaData.extraversion || 0.5,
          agreeableness: personaData.agreeableness || 0.5,
          conscientiousness: personaData.conscientiousness || 0.5,
          openness: personaData.openness || 0.5,
        }
      });
      res.status(201).json(created);
    }
  } catch (error) {
    console.error('更新性格失败:', error);
    res.status(500).json({ error: '更新性格失败' });
  }
});

// ========== 记忆管理 ==========

router.get('/:id/memories', async (req, res) => {
  try {
    const memories = await prisma.memory.findMany({
      where: { petId: parseInt(req.params.id) },
      orderBy: { importance: 'desc' }
    });
    res.json(memories);
  } catch (error) {
    console.error('获取记忆失败:', error);
    res.status(500).json({ error: '获取记忆失败' });
  }
});

router.post('/:id/memories', async (req, res) => {
  try {
    const { content, importance } = req.body;

    if (!content || typeof importance !== 'number') {
      return res.status(400).json({ error: '内容或重要度参数错误' });
    }

    const memory = await prisma.memory.create({
      data: {
        petId: parseInt(req.params.id),
        content,
        importance: Math.max(0, Math.min(1, importance))
      }
    });

    res.status(201).json(memory);
  } catch (error) {
    console.error('添加记忆失败:', error);
    res.status(500).json({ error: '添加记忆失败' });
  }
});

router.delete('/:id/memories/:memoryId', async (req, res) => {
  try {
    await prisma.memory.delete({
      where: { id: parseInt(req.params.memoryId) }
    });
    res.status(204).send();
  } catch (error) {
    console.error('删除记忆失败:', error);
    res.status(500).json({ error: '删除记忆失败' });
  }
});

// ========== 宠物复刻 ==========

// 获取问卷
router.get('/replication/questionnaire', (_req, res) => {
  res.json(REPLICATION_QUESTIONNAIRE);
});

// 分析图片
router.post('/replication/analyze-images', async (req, res) => {
  try {
    const { images } = req.body;

    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: '图片列表不能为空' });
    }

    const replicationService = new PetReplicationService();
    const analysis = await replicationService.analyzeFromImages(images);

    res.json(analysis);
  } catch (error) {
    console.error('图片分析失败:', error);
    res.status(500).json({ error: '图片分析失败', details: error.message });
  }
});

// 分析问卷
router.post('/replication/analyze-questionnaire', async (req, res) => {
  try {
    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({ error: '答案必须是数组' });
    }

    const replicationService = new PetReplicationService();
    const result = await replicationService.inferPersonaFromQuestionnaire(answers);

    res.json(result);
  } catch (error) {
    console.error('问卷分析失败:', error);
    res.status(500).json({ error: '问卷分析失败', details: error.message });
  }
});

// AI增强性格推断
router.post('/replication/enhance-persona', async (req, res) => {
  try {
    const { questionnaireScores, ownerDescription } = req.body;

    if (!questionnaireScores || !ownerDescription) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const replicationService = new PetReplicationService();
    const enhancedPersona = await replicationService.enhancePersonaWithAI(
      questionnaireScores,
      ownerDescription
    );

    res.json(enhancedPersona);
  } catch (error) {
    console.error('AI增强失败:', error);
    res.status(500).json({ error: 'AI增强失败', details: error.message });
  }
});

// 生成背景故事
router.post('/replication/generate-backstory', async (req, res) => {
  try {
    const { petName, species, breed, persona } = req.body;

    if (!petName || !species || !persona) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const replicationService = new PetReplicationService();
    const backstory = await replicationService.generateBackstory(
      petName,
      species,
      breed || '',
      persona
    );

    res.json({ backstory });
  } catch (error) {
    console.error('生成背景故事失败:', error);
    res.status(500).json({ error: '生成背景故事失败', details: error.message });
  }
});

// 创建复刻的宠物
router.post('/replication/create', async (req, res) => {
  try {
    const {
      name,
      species,
      breed,
      appearance,
      persona,
      backstory
    } = req.body;

    if (!name || !species || !persona) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 创建宠物
    const pet = await prisma.pet.create({
      data: {
        name,
        species,
        breed,
        appearance,
        persona: {
          create: {
            honesty: persona.honesty || 0.5,
            emotionality: persona.emotionality || 0.5,
            extraversion: persona.extraversion || 0.5,
            agreeableness: persona.agreeableness || 0.5,
            conscientiousness: persona.conscientiousness || 0.5,
            openness: persona.openness || 0.5,
          }
        }
      },
      include: { persona: true }
    });

    // 添加背景故事为重要记忆
    if (backstory) {
      await prisma.memory.create({
        data: {
          petId: pet.id,
          content: `背景故事：${backstory}`,
          importance: 1.0
        }
      });
    }

    res.status(201).json(pet);
  } catch (error) {
    console.error('创建复刻宠物失败:', error);
    res.status(500).json({ error: '创建复刻宠物失败', details: error.message });
  }
});

// ========== 智能宠物生成 ==========

// 从描述生成宠物
router.post('/generation/from-description', async (req, res) => {
  try {
    const { description } = req.body;

    if (!description || typeof description !== 'string') {
      return res.status(400).json({ error: '描述不能为空' });
    }

    const generationService = new PetGenerationService();
    const generatedPet = await generationService.generateFromDescription(description);

    res.json(generatedPet);
  } catch (error) {
    console.error('从描述生成宠物失败:', error);
    res.status(500).json({ error: '生成失败', details: error.message });
  }
});

// 应用性格预设
router.get('/generation/persona-presets', (_req, res) => {
  res.json(PERSONA_PRESETS);
});

router.post('/generation/apply-preset', async (req, res) => {
  try {
    const { presetName } = req.body;

    if (!presetName) {
      return res.status(400).json({ error: '预设名称不能为空' });
    }

    const generationService = new PetGenerationService();
    const persona = generationService.applyPersonaPreset(presetName);

    res.json({ persona, presetName });
  } catch (error) {
    console.error('应用预设失败:', error);
    res.status(500).json({ error: '应用预设失败' });
  }
});

// ========== 情绪价值系统 ==========

// 分析用户情绪
router.post('/emotion/analyze', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: '文本不能为空' });
    }

    const emotionalSystem = new EmotionalValueSystem();
    const emotion = await emotionalSystem.analyzeUserEmotion(text);

    res.json(emotion);
  } catch (error) {
    console.error('情绪分析失败:', error);
    res.status(500).json({ error: '情绪分析失败', details: error.message });
  }
});

// 生成共情回复
router.post('/emotion/empathetic-response', async (req, res) => {
  try {
    const {
      userEmotion,
      userMessage,
      petPersona,
      petName,
      species
    } = req.body;

    if (!userEmotion || !petPersona || !petName || !species) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const emotionalSystem = new EmotionalValueSystem();
    const response = await emotionalSystem.generateEmpatheticResponse(
      userEmotion,
      userMessage || '',
      petPersona,
      petName,
      species
    );

    res.json({ response });
  } catch (error) {
    console.error('生成共情回复失败:', error);
    res.status(500).json({ error: '生成共情回复失败', details: error.message });
  }
});

// 获取行为建议（用于3D动画）
router.post('/emotion/behavior-suggestion', async (req, res) => {
  try {
    const { emotion, persona } = req.body;

    if (!emotion || !persona) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    const emotionalSystem = new EmotionalValueSystem();
    const suggestion = emotionalSystem.generateBehaviorSuggestion(emotion, persona);

    res.json(suggestion);
  } catch (error) {
    console.error('生成行为建议失败:', error);
    res.status(500).json({ error: '生成行为建议失败' });
  }
});

export default router;

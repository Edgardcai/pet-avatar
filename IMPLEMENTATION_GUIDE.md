# 宠物电子分身 - 使用指南

## 🎉 已实现功能清单

### ✅ 核心功能
- [x] AI对话引擎 - 使用硅基流动DeepSeek-V3模型
- [x] 六维性格系统（诚实度、情感度、外向性、亲和性、尽责性、开放性）
- [x] 智能记忆系统 - 自动保存重要对话
- [x] 情绪识别与共情回复
- [x] 宠物复刻功能（问卷 + AI增强）
- [x] 智能宠物生成（从描述创建）
- [x] 3D宠物展示（猫/狗模型 + 性格动画）
- [x] 实时聊天界面

---

## 🚀 快速开始

### 1. 后端启动（Node.js）

```bash
cd backend-node

# 安装依赖
npm install

# 初始化数据库
npx prisma generate
npx prisma db push

# 配置环境变量（可选，已有默认配置）
# 复制 .env.example 到 .env 并修改

# 启动开发服务器
npm run dev
```

后端将运行在 `http://localhost:3000`

### 2. 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，设置 VITE_API_URL

# 启动开发服务器
npm run dev
```

前端将运行在 `http://localhost:5173`

---

## 📚 API使用指南

### 基础 CRUD操作

#### 获取所有宠物
```bash
GET /api/pets
```

#### 创建新宠物
```bash
POST /api/pets
Content-Type: application/json

{
  "name": "旺财",
  "species": "dog",
  "breed": "金毛",
  "appearance": "金黄色，中型犬"
}
```

#### 获取宠物详情
```bash
GET /api/pets/{id}
```

#### 删除宠物
```bash
DELETE /api/pets/{id}
```

---

### AI对话功能

#### 与宠物对话
```bash
POST /api/pets/{id}/chat
Content-Type: application/json

{
  "message": "你好，想玩吗？"
}

# 返回：
{
  "response": "汪汪！当然想玩！我们玩球吧！🎾",
  "emotion": "happy",
  "usedMemories": []
}
```

---

### 性格管理

#### 更新宠物性格
```bash
PUT /api/pets/{id}/persona
Content-Type: application/json

{
  "honesty": 0.8,
  "emotionality": 0.9,
  "extraversion": 0.7,
  "agreeableness": 0.85,
  "conscientiousness": 0.6,
  "openness": 0.75
}
```

**性格参数说明（0-1）**：
- `honesty`: 诚实度 - 高值表示从不说谎，低值表示偶尔调皮
- `emotionality`: 情感度 - 高值表示情感丰富、表达欲强
- `extraversion`: 外向性 - 高值表示喜欢社交、爱互动
- `agreeableness`: 亲和性 - 高值表示温顺友好、顺从
- `conscientiousness`: 尽责性 - 高值表示守规矩、有责任感
- `openness`: 开放性 - 高值表示好奇、爱探索

---

### 记忆管理

#### 获取宠物记忆
```bash
GET /api/pets/{id}/memories
```

#### 添加记忆
```bash
POST /api/pets/{id}/memories
Content-Type: application/json

{
  "content": "主人今天生日，要特别开心！",
  "importance": 1.0
}
```

#### 删除记忆
```bash
DELETE /api/pets/{id}/memories/{memoryId}
```

---

## 🎨 宠物复刻功能

### 步骤1：获取问卷
```bash
GET /api/pets/replication/questionnaire
```

返回5个问题，每个问题4个选项，用于推断宠物性格。

### 步骤2：分析问卷答案
```bash
POST /api/pets/replication/analyze-questionnaire
Content-Type: application/json

{
  "answers": [
    { "questionId": "social_behavior", "selectedOption": 0 },
    { "questionId": "playfulness", "selectedOption": 1 },
    { "questionId": "affection_level", "selectedOption": 0 },
    { "questionId": "response_to_commands", "selectedOption": 0 },
    { "questionId": "noise_level", "selectedOption": 1 }
  ]
}

# 返回：
{
  "persona": {
    "honesty": 0.76,
    "emotionality": 0.88,
    "extraversion": 0.8,
    "agreeableness": 0.78,
    "conscientiousness": 0.66,
    "openness": 0.7
  },
  "confidence": 1.0
}
```

### 步骤3：AI增强（可选）
```bash
POST /api/pets/replication/enhance-persona
Content-Type: application/json

{
  "questionnaireScores": {
    "honesty": 0.76,
    "emotionality": 0.88
    // ... 其他维度
  },
  "ownerDescription": "我的狗非常聪明，学动作很快，有时候会耍小聪明偷零食"
}

# 返回优化后的性格参数
```

### 步骤4：生成背景故事
```bash
POST /api/pets/replication/generate-backstory
Content-Type: application/json

{
  "petName": "旺财",
  "species": "dog",
  "breed": "金毛",
  "persona": {
    "honesty": 0.76,
    "emotionality": 0.88
    // ...
  }
}

# 返回：
{
  "backstory": "旺财是一只特别的金毛，从小就展现出惊人的智慧..."
}
```

### 步骤5：创建复刻宠物
```bash
POST /api/pets/replication/create
Content-Type: application/json

{
  "name": "旺财",
  "species": "dog",
  "breed": "金毛",
  "appearance": "金黄色，体型健壮，眼神友善",
  "persona": {
    "honesty": 0.76,
    "emotionality": 0.88
    // ...
  },
  "backstory": "旺财是一只特别的金毛..."
}
```

---

## 🌟 智能宠物生成

### 从描述生成宠物
```bash
POST /api/pets/generation/from-description
Content-Type: application/json

{
  "description": "我想要一只超级活泼、爱玩、特别粘人的猫咪，最好是橘色的"
}

# 返回：
{
  "name": "橘子",
  "species": "cat",
  "breed": "橘猫",
  "appearance": "温暖的橘色毛发，体型圆润",
  "persona": {
    "honesty": 0.7,
    "emotionality": 0.95,
    "extraversion": 0.9,
    "agreeableness": 0.85,
    "conscientiousness": 0.4,
    "openness": 0.8
  },
  "backstory": "橘子是一只阳光般温暖的橘猫..."
}
```

### 获取性格预设
```bash
GET /api/pets/generation/persona-presets

# 返回4种性格预设：
# 1. 活力小太阳 - 超级外向热情
# 2. 温柔治愈系 - 安静陪伴善解人意
# 3. 傲娇小调皮 - 有主见偶尔傲娇
# 4. 稳重守护者 - 可靠忠诚有责任感
```

### 应用性格预设
```bash
POST /api/pets/generation/apply-preset
Content-Type: application/json

{
  "presetName": "活力小太阳"
}

# 返回对应的性格参数
```

---

## 💭 情绪价值系统

### 分析用户情绪
```bash
POST /api/pets/emotion/analyze
Content-Type: application/json

{
  "text": "今天工作很累，有点难过"
}

# 返回：
{
  "primaryEmotion": "sad",
  "intensity": 0.7,
  "needsAffection": true,
  "needsEncouragement": true,
  "needsListening": false
}
```

### 生成共情回复
```bash
POST /api/pets/emotion/empathetic-response
Content-Type: application/json

{
  "userEmotion": {
    "primaryEmotion": "sad",
    "intensity": 0.7,
    "needsAffection": true,
    "needsEncouragement": false,
    "needsListening": true
  },
  "userMessage": "今天工作很累",
  "petPersona": {
    "emotionality": 0.9,
    "agreeableness": 0.85
    // ...
  },
  "petName": "旺财",
  "species": "dog"
}

# 返回：
{
  "response": "主人辛苦了！来，让我抱抱你，我会一直陪着你的 💙"
}
```

### 获取3D行为建议
```bash
POST /api/pets/emotion/behavior-suggestion
Content-Type: application/json

{
  "emotion": {
    "primaryEmotion": "sad",
    "intensity": 0.7
  },
  "persona": {
    "extraversion": 0.5
    // ...
  }
}

# 返回：
{
  "animation": "approach",
  "facialExpression": "concerned",
  "action": "靠近用户，表达安慰"
}
```

---

## 🎯 前端功能说明

### 主界面布局
- **左侧**：宠物列表（创建、选择、删除）
- **中间**：3D宠物展示（根据性格有不同动画）
- **右侧**：聊天界面（快捷消息、实时对话）

### 聊天功能
1. **快捷消息**：预设常用语，一键发送
2. **情绪显示**：显示宠物当前情绪状态
3. **自动滚动**：新消息自动滚动到底部
4. **加载状态**：显示AI思考状态

### 3D动画
- **呼吸效果**：根据情感度调整呼吸频率和幅度
- **猫咪**：耳朵摆动
- **狗狗**：尾巴摇摆（根据外向性调整速度）

---

## 🔧 配置说明

### 后端配置（backend-node/src/config/ai.ts）

```typescript
export const AI_CONFIG = {
  apiKey: process.env.SILICONFLOW_API_KEY || "你的API密钥",
  baseURL: "https://api.siliconflow.cn/v1",
  model: "deepseek-ai/DeepSeek-V3",
  defaultParams: {
    temperature: 0.8,
    top_p: 0.9,
    max_tokens: 2000,
  }
};
```

### 前端配置（frontend/.env）

```bash
VITE_API_URL=http://localhost:3000/api
VITE_SIGNALING_WS=ws://localhost:3000/ws
```

---

## 📊 数据库结构

### Pet（宠物表）
- id: 宠物ID
- name: 名字
- species: 物种（cat/dog）
- breed: 品种
- appearance: 外观描述

### Persona（性格表）
- petId: 关联宠物ID
- honesty: 诚实度
- emotionality: 情感度
- extraversion: 外向性
- agreeableness: 亲和性
- conscientiousness: 尽责性
- openness: 开放性

### Memory（记忆表）
- petId: 关联宠物ID
- content: 记忆内容
- importance: 重要度（0-1）
- createdAt: 创建时间

---

## 🎮 使用示例

### 示例1：创建一只活泼的狗狗
```bash
# 1. 创建宠物
curl -X POST http://localhost:3000/api/pets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "旺财",
    "species": "dog",
    "breed": "金毛"
  }'

# 2. 设置性格为活泼型
curl -X PUT http://localhost:3000/api/pets/1/persona \
  -H "Content-Type: application/json" \
  -d '{
    "honesty": 0.7,
    "emotionality": 0.9,
    "extraversion": 0.95,
    "agreeableness": 0.85,
    "conscientiousness": 0.4,
    "openness": 0.8
  }'

# 3. 开始对话
curl -X POST http://localhost:3000/api/pets/1/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "你好旺财！"}'
```

### 示例2：复刻真实的宠物
```bash
# 1. 获取问卷
curl http://localhost:3000/api/pets/replication/questionnaire

# 2. 提交问卷答案
curl -X POST http://localhost:3000/api/pets/replication/analyze-questionnaire \
  -H "Content-Type: application/json" \
  -d '{
    "answers": [
      {"questionId": "social_behavior", "selectedOption": 0},
      {"questionId": "playfulness", "selectedOption": 1},
      {"questionId": "affection_level", "selectedOption": 0},
      {"questionId": "response_to_commands", "selectedOption": 0},
      {"questionId": "noise_level", "selectedOption": 1}
    ]
  }'

# 3. AI增强
curl -X POST http://localhost:3000/api/pets/replication/enhance-persona \
  -H "Content-Type: application/json" \
  -d '{
    "questionnaireScores": {...},
    "ownerDescription": "我的狗特别聪明，有时候会偷零食"
  }'

# 4. 生成背景故事并创建
curl -X POST http://localhost:3000/api/pets/replication/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "咪咪",
    "species": "cat",
    "breed": "英短",
    "persona": {...},
    "backstory": "..."
  }'
```

---

## 🐛 故障排查

### 问题1：AI调用失败
**错误信息**：`API调用失败: 401`
**解决方案**：
1. 检查 `SILICONFLOW_API_KEY` 是否正确
2. 确认API密钥未过期
3. 检查网络连接

### 问题2：数据库错误
**错误信息**：`Database connection failed`
**解决方案**：
```bash
cd backend-node
npx prisma generate
npx prisma db push
```

### 问题3：前端无法连接后端
**错误信息**：`Network Error`
**解决方案**：
1. 检查后端是否运行在 `http://localhost:3000`
2. 检查 `frontend/.env` 中的 `VITE_API_URL` 配置
3. 确认后端CORS配置正确

---

## 🚀 性能优化建议

### 1. 减少AI调用成本
- 合理设置 `max_tokens` 参数
- 使用缓存机制（Redis）存储常见对话
- 批量处理消息

### 2. 数据库优化
- 为常用查询添加索引
- 定期清理低重要度的旧记忆
- 使用连接池

### 3. 前端优化
- 实现消息虚拟滚动
- 懒加载3D模型
- 优化Three.js渲染性能

---

## 📝 下一步计划

### 短期（1-2周）
- [ ] 实现用户认证系统
- [ ] 添加语音识别（ASR）
- [ ] 添加语音合成（TTS）
- [ ] 实现多轮对话上下文管理

### 中期（1个月）
- [ ] 接入真实图像分析API
- [ ] 实现3D模型自动生成
- [ ] 添加社交分享功能
- [ ] 移动端适配

### 长期（3个月+）
- [ ] 开发移动App
- [ ] 实现视频分析（宠物行为）
- [ ] 添加AR功能
- [ ] 多语言支持

---

## 📄 License

MIT License

---

## 💬 联系方式

如有问题或建议，请提交Issue或PR。

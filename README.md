# 🐾 宠物电子分身 - AI智能宠物系统

> 创建你的专属AI宠物伙伴 - 复刻真实宠物的性格，或在虚拟世界中生成完美伴侣

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-cyan)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.160-green)](https://threejs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.7-2D3748)](https://www.prisma.io/)

---

## ✨ 核心功能

### 🎯 已实现功能

#### 1. **AI对话引擎**
- ✅ 基于硅基流动DeepSeek-V3大语言模型
- ✅ 智能上下文管理，记住每次对话
- ✅ 自然的宠物角色扮演，不生硬
- ✅ 短小精悍的回复，符合真实宠物特点

#### 2. **六维性格系统**
- ✅ **诚实度**：诚实守信 vs 偶尔调皮
- ✅ **情感度**：情感丰富 vs 相对理性
- ✅ **外向性**：喜欢社交 vs 比较内向
- ✅ **亲和性**：温顺友好 vs 有主见
- ✅ **尽责性**：守规矩 vs 随性自由
- ✅ **开放性**：好奇探索 vs 喜欢熟悉

#### 3. **智能记忆系统**
- ✅ 自动保存重要对话
- ✅ 记忆重要度评分（0-1）
- ✅ 在对话中自然提及记忆内容
- ✅ 根据情绪和关键词判断重要性

#### 4. **情绪价值系统**
- ✅ 实时识别用户情绪（7种情绪类型）
- ✅ 分析用户需求（感情支持/鼓励/倾听）
- ✅ 生成共情回复，提供情绪价值
- ✅ 3D行为建议（动画/表情/动作）

#### 5. **宠物复刻功能**
- ✅ 5题性格问卷，精准推断性格
- ✅ AI增强分析（结合主人描述）
- ✅ 自动生成温馨背景故事
- ✅ 图像分析接口（可扩展）

#### 6. **智能宠物生成**
- ✅ 从自然语言描述生成宠物
- ✅ 4种性格预设模板
- ✅ 自动设定外观和背景故事
- ✅ 个性化参数调整

#### 7. **3D宠物展示**
- ✅ 猫咪/狗狗不同3D模型
- ✅ 根据性格自动调整颜色
- ✅ 动态动画（呼吸、耳朵摆动、尾巴摇摆）
- ✅ 阴影和光照效果

#### 8. **完整Web界面**
- ✅ 宠物列表管理（创建/删除/选择）
- ✅ 实时聊天界面
- ✅ 快捷消息按钮
- ✅ 情绪状态显示

---

## 🏗️ 技术架构

### 前端技术栈
```
React 18 + TypeScript
├── UI框架：React Hooks
├── 3D渲染：Three.js 0.160
├── 构建工具：Vite 5.0
├── 样式：Inline Styles (可扩展为Tailwind)
└── 类型系统：TypeScript 5.6
```

### 后端技术栈
```
Node.js + Express
├── API框架：Express 4.18
├── ORM：Prisma 5.7
├── 数据库：SQLite (开发) / PostgreSQL (生产)
├── 验证：Zod 3.22
├── 实时通信：WebSocket (ws 8.16)
└── AI模型：硅基流动 DeepSeek-V3
```

### 系统架构图
```
┌─────────────────────────────────────────┐
│           用户浏览器                     │
│  (React + Three.js + WebSocket)         │
└──────────────┬──────────────────────────┘
               │ HTTP/WS
               ↓
┌─────────────────────────────────────────┐
│        API Gateway (Express)            │
│  ┌───────────┬───────────┬──────────┐  │
│  │ 宠物服务  │ AI服务   │ 记忆服务 │  │
│  └───────────┴───────────┴──────────┘  │
└──────────────┬──────────────────────────┘
               │
               ↓
┌──────────────┴──────────────────────────┐
│  ┌─────────┐  ┌──────────┐  ┌────────┐ │
│  │Prisma   │  │  SQLite  │  │  AI    │ │
│  │ORM      │  │  数据库  │  │  API   │ │
│  └─────────┘  └──────────┘  └────────┘ │
└─────────────────────────────────────────┘
```

---

## 🚀 快速开始

### 前置要求
- Node.js 18+
- npm 或 pnpm
- Git

### 1. 克隆项目
```bash
git clone <repository-url>
cd pet-avatar
```

### 2. 启动后端
```bash
cd backend-node

# 安装依赖
npm install

# 初始化数据库
npx prisma generate
npx prisma db push

# 启动开发服务器
npm run dev
```

后端将运行在 `http://localhost:3000`

### 3. 启动前端
```bash
cd frontend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env

# 启动开发服务器
npm run dev
```

前端将运行在 `http://localhost:5173`

### 4. 开始使用
1. 打开浏览器访问 `http://localhost:5173`
2. 点击"创建新宠物"
3. 输入宠物名字，选择类型（猫/狗）
4. 开始和你的AI宠物对话！

---

## 📖 API文档

### 基础操作

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/pets` | 获取所有宠物 |
| POST | `/api/pets` | 创建新宠物 |
| GET | `/api/pets/:id` | 获取宠物详情 |
| DELETE | `/api/pets/:id` | 删除宠物 |
| PUT | `/api/pets/:id/persona` | 更新宠物性格 |

### AI对话

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/pets/:id/chat` | 与宠物对话 |

**请求示例**：
```json
{
  "message": "你好！想玩吗？"
}
```

**响应示例**：
```json
{
  "response": "汪汪！当然想玩！我们玩球吧！🎾",
  "emotion": "happy"
}
```

### 宠物复刻

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/pets/replication/questionnaire` | 获取性格问卷 |
| POST | `/api/pets/replication/analyze-questionnaire` | 分析问卷 |
| POST | `/api/pets/replication/enhance-persona` | AI增强分析 |
| POST | `/api/pets/replication/create` | 创建复刻宠物 |

### 智能生成

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/pets/generation/from-description` | 从描述生成 |
| GET | `/api/pets/generation/persona-presets` | 获取性格预设 |
| POST | `/api/pets/generation/apply-preset` | 应用预设 |

### 情绪系统

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/pets/emotion/analyze` | 分析情绪 |
| POST | `/api/pets/emotion/empathetic-response` | 生成共情回复 |
| POST | `/api/pets/emotion/behavior-suggestion` | 获取行为建议 |

完整API文档请查看 [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)

---

## 🎨 功能演示

### 场景1：创建一只活泼的狗狗
```
1. 创建宠物：名字="旺财", 物种="狗"
2. 设置性格：高外向性(0.95), 高情感度(0.9)
3. 对话测试：
   用户："你好旺财！"
   宠物："汪汪！主人好！今天天气真好，我们去玩球吧！🎾"
```

### 场景2：复刻真实的猫咪
```
1. 填写性格问卷（5个问题）
2. AI增强：添加主人描述"很聪明但有点高冷"
3. 生成背景故事
4. 创建复刻宠物
5. 验证：对话风格是否与真实宠物相似
```

### 场景3：情绪陪伴
```
1. 用户："今天工作很累，有点难过"
2. 系统识别：情绪=sad, 需求=感情支持
3. AI生成："主人辛苦了，让我抱抱你，我会一直陪着你的 💙"
4. 3D行为：靠近用户，表情关切
```

---

## 💡 核心优势

### vs 其他AI聊天机器人
| 特性 | 本项目 | 传统聊天机器人 |
|------|--------|----------------|
| 角色代入 | ✅ 完全沉浸宠物角色 | ❌ 通用AI助手 |
| 性格系统 | ✅ 六维精准性格 | ❌ 简单人设 |
| 记忆系统 | ✅ 智能记忆 + 自动评分 | ❌ 无/简单存储 |
| 情绪价值 | ✅ 共情回复 + 行为反馈 | ❌ 无情绪理解 |
| 3D展示 | ✅ 动态3D宠物 | ❌ 纯文字 |
| 复刻功能 | ✅ 问卷 + AI增强 | ❌ 无 |

### vs 其他虚拟宠物游戏
| 特性 | 本项目 | 虚拟宠物游戏 |
|------|--------|--------------|
| 智能对话 | ✅ 真正理解上下文 | ❌ 预设台词 |
| 个性化 | ✅ 复刻真实宠物 | ❌ 固定模板 |
| 情绪价值 | ✅ 提供情感支持 | ❌ 娱乐为主 |
| 记忆能力 | ✅ 记住每次对话 | ❌ 无记忆 |

---

## 📊 性能指标

### AI对话
- **响应速度**：< 2秒（取决于网络）
- **Token使用**：平均500 tokens/轮对话
- **成本估算**：约$0.001/轮对话

### 3D渲染
- **帧率**：60 FPS
- **模型加载**：< 1秒
- **内存占用**：< 100MB

---

## 🔧 配置说明

### AI配置（backend-node/src/config/ai.ts）
```typescript
export const AI_CONFIG = {
  apiKey: process.env.SILICONFLOW_API_KEY,
  baseURL: "https://api.siliconflow.cn/v1",
  model: "deepseek-ai/DeepSeek-V3",
  defaultParams: {
    temperature: 0.8,
    top_p: 0.9,
    max_tokens: 2000,
  }
};
```

### 数据库配置（backend-node/prisma/schema.prisma）
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

生产环境建议改为PostgreSQL。

---

## 🛣️ 开发路线

### ✅ Phase 1 - 已完成（当前版本）
- [x] AI对话引擎
- [x] 性格系统
- [x] 记忆系统
- [x] 情绪价值
- [x] 宠物复刻
- [x] 智能生成
- [x] 3D展示
- [x] Web界面

### 🚧 Phase 2 - 进行中
- [ ] 用户认证系统
- [ ] 语音识别（ASR）
- [ ] 语音合成（TTS）
- [ ] 多轮对话优化

### 📋 Phase 3 - 计划中
- [ ] 真实图像分析（GPT-4V）
- [ ] AI生成3D模型
- [ ] 视频行为分析
- [ ] 社交分享功能
- [ ] 移动端App

---

## 📄 License

MIT License - 自由使用和修改

---

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发规范
- TypeScript严格模式
- 代码注释清晰
- 提交前测试通过
- 遵循现有代码风格

---

## 📞 联系方式

- 项目主页：[GitHub Repository]
- 问题反馈：[Issues]
- 讨论区：[Discussions]

---

## 🙏 致谢

感谢以下开源项目和服务：
- [React](https://react.dev/)
- [Three.js](https://threejs.org/)
- [Prisma](https://www.prisma.io/)
- [硅基流动](https://siliconflow.cn/) - AI模型服务

---

<div align="center">

**如果这个项目对你有帮助，请给个⭐️Star支持一下！**

Made with ❤️ by Pet Avatar Team

</div>

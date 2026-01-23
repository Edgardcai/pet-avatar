# 🗂️ 项目结构说明

## 📁 目录结构
```
pet-avatar/
├── 📄 README.md                    # 主文档（整合所有指南）
├── 📄 CHANGELOG.md                 # 更新日志
├── 🔧 quick-start.sh               # 一键启动脚本
├── 🔧 download_models.sh           # 模型下载辅助
│
├── 📦 backend-node/                # Node.js后端（主要）
│   ├── src/
│   │   ├── index.ts               # 服务器入口
│   │   ├── prisma.ts              # 数据库客户端
│   │   ├── config/
│   │   │   └── ai.ts              # AI配置（DeepSeek-V3）
│   │   ├── routes/
│   │   │   ├── pets.ts            # 宠物CRUD + AI对话
│   │   │   └── photo3d.ts         # 照片生成3D API
│   │   └── services/
│   │       ├── aiService.ts       # AI对话引擎
│   │       ├── emotionalService.ts # 情绪识别
│   │       ├── replicationService.ts # 宠物复刻
│   │       └── photo3DService.ts  # Meshy.ai集成
│   ├── prisma/
│   │   └── schema.prisma          # 数据模型定义
│   └── .env                       # 环境变量（API密钥）
│
├── 📦 backend-fastapi/             # FastAPI后端（实验性）
│   ├── app/
│   │   ├── main.py                # 服务器入口
│   │   ├── api/routes.py          # API路由
│   │   └── db/models.py           # 数据模型
│   └── requirements.txt
│
├── 🎨 frontend/                    # React前端
│   ├── src/
│   │   ├── App.tsx                # 主应用
│   │   ├── components/
│   │   │   ├── PetList.tsx        # 宠物列表
│   │   │   ├── PetChat.tsx        # 聊天界面
│   │   │   ├── ThreeSceneAdvanced.tsx # 3D场景
│   │   │   ├── PhotoUploadModal.tsx # 照片上传
│   │   │   └── TaskProgressModal.tsx # 进度跟踪
│   │   ├── config/
│   │   │   └── petModels.ts       # 3D模型配置
│   │   ├── types/
│   │   │   └── petCustomization.ts # 类型定义
│   │   └── utils/
│   │       ├── animationStateMachine.ts # 动画系统
│   │       └── expressionSystem.ts # 表情系统
│   └── public/
│       └── models/
│           ├── realistic/         # 手动下载模型
│           │   ├── cat/
│           │   └── dog/
│           └── generated/         # AI生成模型
│
└── 📚 docs/
    └── archive/                   # 归档文档
        ├── MODEL_DOWNLOAD_GUIDE.md
        ├── PHOTO_TO_3D_GUIDE.md
        ├── QUICK_SETUP_PHOTO3D.md
        ├── TESTING_CHECKLIST.md
        └── REALISTIC_3D_PLAN.md
```

## 🔑 关键文件说明

### 根目录
- **README.md** - 完整项目文档，包含所有使用指南
- **CHANGELOG.md** - 版本更新记录
- **quick-start.sh** - 自动安装依赖并启动前后端
- **download_models.sh** - 显示模型下载步骤
- **.gitignore** - 排除生成文件、模型文件、敏感信息

### 后端核心文件
| 文件 | 功能 | 说明 |
|------|------|------|
| `src/index.ts` | 服务器入口 | Express服务器 + WebSocket |
| `src/routes/pets.ts` | 宠物API | CRUD + AI对话 + 复刻 |
| `src/routes/photo3d.ts` | 照片3D API | 上传/状态/下载 |
| `src/services/aiService.ts` | AI引擎 | DeepSeek-V3集成 |
| `src/services/photo3DService.ts` | 3D生成 | Meshy.ai封装 |
| `prisma/schema.prisma` | 数据模型 | Pet + Persona + Memory |

### 前端核心文件
| 文件 | 功能 | 说明 |
|------|------|------|
| `App.tsx` | 主应用 | 布局 + 状态管理 |
| `PetList.tsx` | 宠物列表 | 创建/选择/删除 + 照片上传入口 |
| `PetChat.tsx` | 聊天界面 | 对话 + 快捷回复 |
| `ThreeSceneAdvanced.tsx` | 3D场景 | 模型加载 + 动画 + 表情 |
| `PhotoUploadModal.tsx` | 照片上传 | 文件选择 + 验证 |
| `TaskProgressModal.tsx` | 进度跟踪 | 轮询状态 + 自动下载 |
| `config/petModels.ts` | 模型配置 | 品种 → 模型路径映射 |
| `utils/animationStateMachine.ts` | 动画系统 | 18种状态 + 转换 |
| `utils/expressionSystem.ts` | 表情系统 | 10种表情 + 微表情 |

## 🔌 数据流

### 1. 创建宠物流程
```
用户输入 → PetList.tsx
  ↓
POST /api/pets → pets.ts
  ↓
Prisma创建记录 → SQLite
  ↓
返回新宠物 → 前端刷新列表
```

### 2. AI对话流程
```
用户消息 → PetChat.tsx
  ↓
POST /api/pets/:id/chat → pets.ts
  ↓
aiService.ts → DeepSeek-V3 API
  ↓
返回AI回复 + 动作建议
  ↓
前端显示文本 + 触发3D动画
```

### 3. 照片生成3D流程
```
用户上传照片 → PhotoUploadModal.tsx
  ↓
POST /api/photo3d/upload → photo3d.ts
  ↓
photo3DService.ts → Meshy.ai API
  ↓
返回taskId → TaskProgressModal.tsx
  ↓
轮询 GET /api/photo3d/status/:taskId
  ↓
完成后 POST /api/photo3d/download/:taskId
  ↓
下载GLB → frontend/public/models/generated/
  ↓
ThreeSceneAdvanced.tsx 自动加载新模型
```

## 🗄️ 数据库模型

### Pet（宠物）
```prisma
model Pet {
  id         Int       @id @default(autoincrement())
  name       String    # 名字
  species    String    # 物种: cat/dog
  breed      String?   # 品种
  appearance Json?     # 外观JSON
  persona    Persona?  # 1:1性格
  memories   Memory[]  # 1:N记忆
}
```

### Persona（性格）
```prisma
model Persona {
  id                  Int    @id @default(autoincrement())
  petId               Int    @unique
  honesty             Float  # 诚实度 0.0-1.0
  emotionality        Float  # 情感度
  extraversion        Float  # 外向性
  agreeableness       Float  # 亲和性
  conscientiousness   Float  # 尽责性
  openness            Float  # 开放性
}
```

### Memory（记忆）
```prisma
model Memory {
  id         Int      @id @default(autoincrement())
  petId      Int
  content    String   # 对话内容
  importance Float    # 重要度 0.0-1.0
  createdAt  DateTime @default(now())
}
```

## 🎯 技术栈总览

### 后端
- **Node.js 18+** - 运行时
- **Express** - Web框架
- **Prisma** - ORM
- **SQLite** - 数据库（开发）
- **PostgreSQL** - 数据库（生产）
- **TypeScript** - 类型安全
- **axios** - HTTP客户端
- **multer** - 文件上传
- **ws** - WebSocket

### 前端
- **React 18** - UI框架
- **Vite** - 构建工具
- **Three.js** - 3D引擎
- **TypeScript** - 类型安全

### AI服务
- **SiliconFlow API** - DeepSeek-V3调用
- **Meshy.ai API** - 照片转3D

## 📊 文件大小估算

```
backend-node/       ~50MB (含node_modules)
frontend/           ~300MB (含node_modules + Three.js)
models/realistic/   ~50MB (2-3个模型)
models/generated/   ~10MB (3-5个AI生成模型)
数据库 dev.db       <1MB
```

## 🚀 快速导航

- 查看完整文档：[README.md](../README.md)
- 查看更新日志：[CHANGELOG.md](../CHANGELOG.md)
- 归档文档：[docs/archive/](archive/)
- 提交问题：[GitHub Issues](https://github.com/your-repo/issues)

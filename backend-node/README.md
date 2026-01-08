# Backend (Node.js)

该后端提供与 FastAPI 相同的功能集合，但基于 Node.js 技术栈，实现 REST 与 WebSocket 信令端点，并使用 Prisma 管理数据库模式。

| 功能 | 端点 | 说明 |
| --- | --- | --- |
| WebRTC 信令 | `ws://host/ws` | 交换 SDP/ICE，实现音频媒体通道 |
| 宠物 CRUD | `/api/pets` | 创建/查询/更新/删除虚拟宠物 |
| Persona | `/api/persona` | 管理人格参数（HEXACO） |
| 记忆 | `/api/memories` | 长期记忆与情境记忆占位 |

## 安装与运行

```bash
cd backend-node
pnpm init -y
pnpm add express ws cors dotenv prisma @prisma/client zod
pnpm add -D typescript ts-node ts-node-dev @types/node @types/express @types/ws
pnpm prisma init
# 编辑 .env，设置数据库连接，例如：DATABASE_URL="file:./dev.db"（SQLite）
pnpm prisma migrate dev --name init
pnpm ts-node-dev src/index.ts
```

## 代码结构

```text
backend-node/
  src/
    index.ts            # Express入口，注册路由与WS信令
    routes/pets.ts      # 宠物REST
    routes/signaling.ts # WebSocket信令（简单回显版）
  prisma/
    schema.prisma       # 数据库模型定义
  package.json
  tsconfig.json
```

## 说明

- 若使用 PostgreSQL，请在 `.env` 中将 `DATABASE_URL` 设置为 pg 连接串，并修改 `schema.prisma` 的 provider。
- 生产环境建议引入鉴权（JWT）、速率限制与审计日志。

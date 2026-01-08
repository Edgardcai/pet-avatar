# Backend (FastAPI)

本后端提供 REST API 与 WebSocket 信令端点，用于：

| 功能 | 端点 | 说明 |
| --- | --- | --- |
| WebRTC 信令 | `ws://host/ws/signaling` | 交换 SDP/ICE，实现音频媒体通道 |
| 宠物 CRUD | `/api/pets` | 创建/查询/更新/删除虚拟宠物 |
| Persona | `/api/persona` | 管理人格参数（HEXACO） |
| 记忆 | `/api/memories` | 长期记忆（向量库可选）与情境记忆占位 |

## 安装与运行

```bash
cd backend-fastapi
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## 数据库说明

- 默认使用 SQLite 快速启动（开发用）。
- 若使用 PostgreSQL，请在 `DATABASE_URL` 环境变量中设置连接串，并修改 `app/db/database.py`。

## 代码结构

```text
backend-fastapi/
  app/
    main.py            # FastAPI入口、路由注册
    signaling.py       # WebSocket信令（offer/answer/ice）
    api/routes.py      # REST路由
    db/database.py     # SQLAlchemy引擎与会话
    db/models.py       # ORM模型（Pet/Persona/Memory）
    schemas.py         # Pydantic模式
  requirements.txt
```

## REST 示例

- 创建宠物：`POST /api/pets`，Body含名称、品种、外观与初始性格参数。
- 获取宠物列表：`GET /api/pets`
- 更新人格：`PUT /api/persona/{pet_id}`，Body为 HEXACO 参数对象。

## 信令工作流

- 客户端通过 `createClient()` 打开 WebSocket 并发送 `{type:'offer', sdp}`。
- 服务器生成 `answer` 并返回；双方随后通过 `{type:'ice', candidate}` 互换 ICE 候选。

## 安全与合规占位

- 在生产环境中为 REST 与 WS 层添加鉴权（JWT/Bearer），并记录审计日志。
- 所有上传素材应进行去标识化与最小化处理，保证用户撤回后彻底删除。

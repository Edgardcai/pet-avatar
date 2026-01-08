from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import asyncio

signaling_router = APIRouter()

@signaling_router.websocket("/ws/signaling")
async def ws_signaling(ws: WebSocket):
    await ws.accept()
    try:
        peer_state = {"remote_desc_set": False}
        while True:
            msg = await ws.receive_json()
            mtype = msg.get("type")
            if mtype == "offer":
                # 这里通常会调用媒体服务器或WebRTC SFU生成answer
                # 为简化示例，直接回显一个伪answer（客户端仍会设置RemoteDescription）
                answer = {"type": "answer", "sdp": msg.get("sdp")}
                await ws.send_json(answer)
                peer_state["remote_desc_set"] = True
            elif mtype == "ice":
                # 在真实场景中应把 candidate 转发到媒体层或保存转发
                await ws.send_json({"type": "ice", "candidate": msg.get("candidate")})
            else:
                await ws.send_json({"type": "error", "message": "unsupported message"})
    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await ws.send_json({"type": "error", "message": str(e)})
        except Exception:
            pass

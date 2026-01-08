# Frontend (React + Three.js + WebRTC)

本文档介绍如何在本地启动前端项目，以及如何与后端的 WebSocket 信令与 WebRTC 媒体流进行交互。

## 技术栈

| 组件 | 说明 |
| --- | --- |
| React + Vite | 现代前端框架与构建工具 |
| Three.js | WebGL 3D 渲染与场景控制 |
| WebRTC (MediaDevices) | 浏览器端音频采集与媒体传输 |
| WebSocket | 与后端进行信令握手（SDP/ICE） |

## 安装与启动

```bash
cd frontend
# 使用 pnpm（推荐）
pnpm init vite@latest . -- --template react-ts
pnpm install three
pnpm install
pnpm dev
```

> 若使用 npm：将上述 pnpm 命令替换为 npm 等价命令。

## 目录结构

```text
frontend/
  src/
    main.tsx
    App.tsx
    components/ThreeScene.tsx
    webrtc/client.ts
  index.html
  package.json
```

## 环境变量

在 `src/webrtc/client.ts` 中修改后端信令地址：

```ts
const SIGNALING_WS = import.meta.env.VITE_SIGNALING_WS || "ws://localhost:8000/ws/signaling";
```

在 `vite.config.ts` 或 `index.html` 中注入 `VITE_SIGNALING_WS` 以适配不同环境。

## 运行流程

1. 前端加载 Three.js 场景并渲染“宠物”占位（后续可以替换为 glTF 模型）。
2. 用户点击“连接信令”，建立 WebSocket 到后端，并创建 RTCPeerConnection。
3. 用户按住“按住说话”，通过 `getUserMedia` 采集麦克风音频，添加到 `RTCPeerConnection`。
4. 通过 SDP/ICE 候选信息与后端完成握手，开启媒体通道。

## 后续扩展

- 替换占位几何体为 glTF 模型（猫/狗），支持骨骼动画与 BlendShapes。
- 音频输出与视觉动作联动（如检测语音振幅驱动耳朵与尾巴动态）。
- 摄像头视频采集与图像输入以提升情绪理解与动作反馈。

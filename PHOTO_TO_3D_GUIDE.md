# 📸 照片生成3D功能使用指南

## 🌟 功能介绍

使用AI技术从宠物照片自动生成3D模型，让你的真实宠物在虚拟世界中栩栩如生！

**技术支持：** Meshy.ai - 业界领先的照片转3D技术
**生成时间：** 2-5分钟
**支持格式：** JPG, PNG, WebP
**费用：** 约 $0.08 per模型（需要API密钥）

---

## 🚀 快速开始

### 步骤1：获取Meshy.ai API密钥

1. **注册账号**
   - 访问：https://www.meshy.ai/
   - 点击右上角 "Sign Up" 注册

2. **获取API Key**
   - 登录后访问：https://app.meshy.ai/api
   - 点击 "Create API Key"
   - 复制生成的密钥（格式：`msy_xxxxxxxxxxxx`）

3. **充值额度（可选）**
   - 新用户通常有免费试用额度
   - 照片转3D约 $0.08/次
   - 访问：https://app.meshy.ai/billing 充值

### 步骤2：配置后端

编辑 `backend-node/.env` 文件，添加API密钥：

```env
# Meshy.ai API配置
MESHY_API_KEY=msy_your_api_key_here
```

重启后端服务：
```bash
cd backend-node
npm run dev
```

### 步骤3：使用功能

1. 启动前端服务
2. 点击"创建宠物"
3. 选择"从照片生成"选项
4. 上传清晰的宠物照片
5. 等待2-5分钟自动生成
6. 生成的3D模型会自动显示

---

## 📷 照片拍摄建议

### ✅ 推荐照片特征：

1. **清晰度**
   - 高分辨率（建议 1024x1024 以上）
   - 对焦准确，无模糊

2. **角度和构图**
   - 正面或3/4侧面
   - 完整的身体（包括头、身体、四肢）
   - 站立姿势效果最佳

3. **光线**
   - 光线均匀，无强烈阴影
   - 避免逆光
   - 自然光效果最佳

4. **背景**
   - 背景简洁，对比度高
   - 纯色背景（白色/灰色）最佳
   - 避免杂乱物体

### ❌ 避免的照片：

- ⚠️ 模糊或低分辨率
- ⚠️ 严重遮挡（如只有脸部）
- ⚠️ 极端角度（如俯拍、仰拍）
- ⚠️ 多只宠物在同一张照片
- ⚠️ 强烈光线对比（过曝/欠曝）

---

## 🔧 API集成详情

### 后端服务（已实现）

#### 1. 照片上传
```typescript
POST /api/photo3d/upload
Content-Type: multipart/form-data

{
  photo: File,
  petName: string,
  species: 'cat' | 'dog',
  petId?: number
}

Response: {
  success: true,
  taskId: string,
  status: 'pending',
  message: '照片已上传，正在生成3D模型...',
  estimatedTime: '约2-5分钟'
}
```

#### 2. 查询任务状态
```typescript
GET /api/photo3d/status/:taskId

Response: {
  success: true,
  taskId: string,
  status: 'pending' | 'processing' | 'succeeded' | 'failed',
  progress: number,  // 0-100
  modelUrl?: string,
  thumbnailUrl?: string,
  error?: string
}
```

#### 3. 下载模型
```typescript
POST /api/photo3d/download/:taskId
Content-Type: application/json

{
  petId?: number,
  filename: string
}

Response: {
  success: true,
  modelPath: string,
  thumbnailUrl?: string
}
```

#### 4. 检查服务可用性
```typescript
GET /api/photo3d/check

Response: {
  available: boolean,
  message: string,
  apiConfigured: boolean
}
```

### 前端组件（已实现）

#### PhotoUploadModal
照片上传界面组件
- 文件选择和预览
- 实时验证（格式、大小）
- 上传进度显示

#### TaskProgressModal
任务进度跟踪组件
- 实时状态轮询（5秒间隔）
- 进度条显示
- 缩略图预览
- 自动下载完成的模型

---

## 📊 生成参数说明

### Meshy.ai配置选项

```typescript
interface GenerationOptions {
  enablePBR: boolean;           // 启用PBR材质（推荐：true）
  topology: 'quad' | 'triangle'; // 拓扑类型（推荐：triangle）
  targetPolycount: number;      // 目标面数（推荐：10000）
  aiModel: 'meshy-1' | 'meshy-2'; // AI模型版本（推荐：meshy-2）
}
```

### 默认配置（优化过）

```typescript
{
  enablePBR: true,        // PBR材质，真实感强
  topology: 'triangle',   // 三角面，性能好
  targetPolycount: 10000, // 1万面，实时渲染流畅
  aiModel: 'meshy-2'      // 最新模型，质量高
}
```

---

## 🎯 生成流程详解

### 1. 上传阶段（< 5秒）
```
用户选择照片 → 前端验证 → 上传到后端 → 
创建FormData → 调用Meshy.ai API → 返回taskId
```

### 2. 处理阶段（2-5分钟）
```
Meshy.ai后台处理：
├─ 图像分析（识别宠物轮廓）
├─ 3D重建（生成网格）
├─ 纹理映射（应用颜色和材质）
└─ 模型优化（压缩和清理）

前端每5秒轮询状态
```

### 3. 下载阶段（< 10秒）
```
生成完成 → 后端下载GLB文件 → 
保存到 frontend/public/models/generated/ → 
前端加载并显示
```

---

## 🗂️ 文件结构

```
backend-node/
├── src/
│   ├── services/
│   │   └── photo3DService.ts     # Meshy.ai集成服务
│   └── routes/
│       └── photo3d.ts            # 照片生成API路由
│
frontend/
├── src/
│   └── components/
│       ├── PhotoUploadModal.tsx  # 照片上传组件
│       └── TaskProgressModal.tsx # 进度跟踪组件
│
└── public/
    └── models/
        └── generated/            # 生成的模型存储目录
            ├── cat_小白_1234567890.glb
            └── dog_旺财_1234567891.glb
```

---

## ⚡ 性能优化建议

### 1. 照片预处理
```typescript
// 前端压缩照片（可选）
import imageCompression from 'browser-image-compression';

const options = {
  maxSizeMB: 2,
  maxWidthOrHeight: 2048,
  useWebWorker: true
};

const compressedFile = await imageCompression(file, options);
```

### 2. 模型优化
生成的模型已针对实时渲染优化：
- 面数：~10,000 三角形
- 纹理：2048x2048 PBR贴图
- 文件大小：通常 < 3MB

### 3. 缓存策略
- 已生成的模型自动缓存在 `public/models/generated/`
- 重复使用无需再次生成
- 定期清理旧模型以节省空间

---

## 🐛 常见问题

### Q1: API密钥配置后仍提示不可用？
**A:** 
1. 检查 `.env` 文件格式是否正确
2. 重启后端服务
3. 访问 `http://localhost:3000/api/photo3d/check` 验证配置

### Q2: 生成时间过长（>10分钟）？
**A:** 
1. Meshy.ai服务器可能负载高，耐心等待
2. 检查网络连接是否正常
3. 查看后端日志是否有错误

### Q3: 生成的模型质量不佳？
**A:** 
1. 使用高质量照片（建议 > 1024px）
2. 确保照片清晰、角度合适
3. 尝试调整 `targetPolycount` 参数（更高面数 = 更多细节）

### Q4: 上传失败或报错？
**A:** 
1. 检查照片格式（JPG/PNG/WebP）
2. 检查文件大小（< 10MB）
3. 查看浏览器控制台错误信息
4. 检查后端日志

### Q5: 模型显示不正确？
**A:** 
1. 刷新页面重新加载
2. 检查模型文件是否完整下载
3. 在 https://gltf-viewer.donmccurdy.com/ 预览模型文件

---

## 💰 费用说明

### Meshy.ai定价（2024年）
- **免费额度**：新用户通常有200-500个积分
- **照片转3D**：约 8个积分/次（~$0.08）
- **最小充值**：$10（约1250个积分）

### 费用估算
- 100只宠物：约 $8
- 1000只宠物：约 $80
- 包月套餐：$20-$50/月（更划算）

**省钱技巧**：
- 批量处理多张照片
- 使用免费额度测试
- 优化照片质量减少重新生成

---

## 🔐 安全注意事项

1. **API密钥保护**
   - 不要提交 `.env` 文件到Git
   - 使用环境变量管理敏感信息
   - 定期轮换API密钥

2. **用户数据隐私**
   - 上传的照片不会永久存储在Meshy.ai
   - 生成的模型仅保存在本地服务器
   - 遵守GDPR和数据保护法规

3. **文件验证**
   - 前后端双重验证文件格式
   - 限制文件大小防止滥用
   - 扫描上传内容防止恶意文件

---

## 📚 更多资源

- **Meshy.ai官方文档**: https://docs.meshy.ai/
- **API参考**: https://docs.meshy.ai/api-reference
- **示例代码**: https://github.com/meshy-ai/examples
- **社区支持**: https://discord.gg/meshy

---

## 🎉 使用示例

### 场景1：为新宠物生成3D模型
```typescript
1. 点击"创建宠物"按钮
2. 选择"从照片生成"
3. 上传宠物照片
4. 填写宠物名称和种类
5. 点击"开始生成"
6. 等待2-5分钟
7. 自动跳转到3D查看界面
```

### 场景2：为现有宠物更新模型
```typescript
1. 选择已有宠物
2. 点击"更新外观"
3. 上传新照片
4. 系统自动替换旧模型
```

### 场景3：批量生成
```typescript
// 后端API支持批量处理
const photos = [photo1, photo2, photo3];
const tasks = await Promise.all(
  photos.map(photo => uploadPhoto(photo))
);

// 监控所有任务进度
const results = await monitorAllTasks(tasks);
```

---

**祝你使用愉快！🐾 如有问题，请查看日志或联系技术支持。**

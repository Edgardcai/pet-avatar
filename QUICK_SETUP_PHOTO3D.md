# 🚀 照片生成3D功能 - 快速设置指南

本指南帮助你在5分钟内完成照片生成3D功能的设置和测试。

## ✅ 前置检查

确认以下文件已创建：

```bash
# 后端服务
✓ backend-node/src/services/photo3DService.ts
✓ backend-node/src/routes/photo3d.ts
✓ backend-node/src/index.ts (已注册photo3d路由)

# 前端组件
✓ frontend/src/components/PhotoUploadModal.tsx
✓ frontend/src/components/TaskProgressModal.tsx
✓ frontend/src/components/PetList.tsx (已集成照片上传按钮)

# 配置文件
✓ backend-node/.env.example
✓ frontend/public/models/generated/ (目录)
```

## 📝 步骤1：获取Meshy.ai API密钥（5分钟）

### 1.1 注册账号
访问：https://www.meshy.ai/

点击右上角 **"Sign Up"** 按钮

选择注册方式：
- Google账号（推荐，最快）
- Email + 密码

### 1.2 获取API密钥
登录后访问：https://app.meshy.ai/api

点击 **"Create API Key"**

复制生成的密钥，格式类似：
```
msy_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 1.3 充值额度（可选）
- 新用户通常有 **200-500** 免费积分
- 照片转3D约消耗 **8积分**（~$0.08）
- 可先用免费额度测试

如需充值：
- 访问：https://app.meshy.ai/billing
- 最低充值 **$10**（约1250积分）

## ⚙️ 步骤2：配置后端（1分钟）

### 2.1 编辑环境变量
```bash
cd backend-node
nano .env  # 或使用任何文本编辑器
```

### 2.2 添加API密钥
在 `.env` 文件中添加：
```env
# 数据库配置 (已有)
DATABASE_URL="file:./dev.db"

# 服务器配置 (已有)
PORT=3000

# Meshy.ai API密钥 (新增)
MESHY_API_KEY=msy_你的实际密钥
```

**注意**：将 `msy_你的实际密钥` 替换为步骤1.2中复制的真实密钥！

### 2.3 验证配置
保存文件后，无需重启即可验证：
```bash
# 检查环境变量是否正确设置
grep MESHY_API_KEY .env
```

应该看到：
```
MESHY_API_KEY=msy_xxxxxxxx...
```

## 🚀 步骤3：启动服务（2分钟）

### 3.1 确保依赖已安装
```bash
# 后端依赖 (应该已完成)
cd backend-node
npm install

# 前端依赖 (应该已完成)
cd ../frontend
npm install
```

### 3.2 启动后端服务
```bash
cd backend-node
npm run dev
```

等待看到：
```
HTTP listening on 3000
```

### 3.3 测试API是否可用
**新开一个终端窗口**，运行：
```bash
curl http://localhost:3000/api/photo3d/check
```

应该看到：
```json
{
  "available": true,
  "message": "Photo-to-3D service is ready",
  "apiConfigured": true
}
```

如果 `available: false`，检查 `.env` 中的 `MESHY_API_KEY` 是否正确。

### 3.4 启动前端服务
**再开一个终端窗口**：
```bash
cd frontend
npm run dev
```

访问：http://localhost:5173

## 🧪 步骤4：测试照片生成功能（3分钟）

### 4.1 准备测试照片
找一张符合要求的宠物照片：
- ✅ 清晰、高分辨率（推荐 1024x1024+）
- ✅ 完整身体（包括头、身体、四肢）
- ✅ 正面或3/4侧面
- ✅ 简洁背景
- ✅ 文件小于 10MB

**示例测试图片**（可直接使用）：
- Unsplash猫：https://unsplash.com/photos/orange-tabby-cat-on-white-surface-75715CVEJhI
- Unsplash狗：https://unsplash.com/photos/short-coated-white-and-brown-puppy-in-brown-and-white-basket-GoV9v0WlXgM

### 4.2 上传照片
1. 在浏览器中打开 http://localhost:5173
2. 点击左侧边栏的 **"📸 从照片生成3D模型"** 按钮
3. 在弹出窗口中：
   - 选择照片（点击或拖拽）
   - 输入宠物名字（如：小白）
   - 选择物种（猫🐱 或 狗🐶）
4. 点击 **"上传并生成"**

### 4.3 监控生成进度
上传成功后会自动显示进度窗口：
```
⏳ 任务状态：处理中
━━━━━━━━━━━━━━━━━━━━ 45%

预计剩余时间：约1-3分钟
```

典型时间线：
- 0-10秒：上传照片到Meshy.ai
- 10秒-2分钟：AI分析和3D重建
- 2-5分钟：纹理映射和优化
- 完成后：自动下载GLB模型

### 4.4 查看生成结果
生成完成后：
- 进度窗口显示 **"✅ 生成成功！"**
- 模型自动下载到 `frontend/public/models/generated/`
- 新宠物自动添加到列表
- 3D场景自动加载并显示模型

### 4.5 验证模型文件
```bash
# 查看生成的模型
ls -lh frontend/public/models/generated/

# 应该看到类似：
# cat_小白_1704067200.glb  2.8M
```

## 🎯 步骤5：集成到现有流程（可选）

### 5.1 在宠物创建流程中使用
编辑 `frontend/src/App.tsx` 或相关组件，在创建宠物时提供"从照片生成"选项。

### 5.2 批量生成
如需批量处理多张照片：
```typescript
const photos = [photo1, photo2, photo3];
const tasks = await Promise.all(
  photos.map(photo => {
    const formData = new FormData();
    formData.append('photo', photo);
    formData.append('petName', photo.name.split('.')[0]);
    formData.append('species', 'cat');
    return fetch('/api/photo3d/upload', {
      method: 'POST',
      body: formData
    });
  })
);
```

## 🐛 故障排查

### 问题1：API检查返回 `available: false`

**解决方案**：
```bash
# 检查环境变量
cd backend-node
cat .env | grep MESHY

# 如果没有输出或密钥错误，重新设置
echo 'MESHY_API_KEY=msy_your_real_key_here' >> .env

# 重启后端
pkill -f "tsx watch"
npm run dev
```

### 问题2：上传后无响应

**检查后端日志**：
```bash
# 后端终端应显示类似：
# Uploading photo to Meshy.ai...
# Task created: msy-task-xxxxx

# 如果显示错误，检查：
# 1. 照片格式是否正确（JPG/PNG/WebP）
# 2. 文件大小是否 < 10MB
# 3. 网络连接是否正常
```

### 问题3：生成时间过长（>10分钟）

**可能原因**：
- Meshy.ai服务器负载高
- 照片分辨率过高（>4K）
- 网络连接不稳定

**解决方案**：
```bash
# 检查任务状态
curl http://localhost:3000/api/photo3d/status/<taskId>

# 如果status为'failed'，查看error字段
# 如果status为'processing'，继续等待
```

### 问题4：模型无法显示

**调试步骤**：
```bash
# 1. 验证模型文件存在
ls frontend/public/models/generated/

# 2. 在线预览模型
# 访问：https://gltf-viewer.donmccurdy.com/
# 拖拽 .glb 文件查看

# 3. 检查浏览器控制台错误
# 打开F12，查看Network和Console标签
```

### 问题5：积分不足

**错误信息**：
```
API error: Insufficient credits
```

**解决方案**：
1. 访问：https://app.meshy.ai/billing
2. 充值最低 $10
3. 或等待每月免费额度重置

## 📊 性能优化建议

### 优化1：照片预处理
```typescript
// 在前端压缩大图片
import imageCompression from 'browser-image-compression';

const options = {
  maxSizeMB: 2,
  maxWidthOrHeight: 2048
};
const compressed = await imageCompression(file, options);
```

### 优化2：并发限制
```typescript
// 限制同时处理的任务数
const MAX_CONCURRENT = 3;
const queue = new PQueue({ concurrency: MAX_CONCURRENT });

photos.forEach(photo => {
  queue.add(() => uploadPhoto(photo));
});
```

### 优化3：模型缓存
```typescript
// 检查是否已有相同宠物的模型
const existing = await fetch(`/api/pets?name=${petName}`);
if (existing.modelPath) {
  console.log('Using cached model:', existing.modelPath);
  return existing.modelPath;
}
```

## ✅ 验收清单

完成以下所有项即表示功能正常：

- [ ] Meshy.ai账号已注册
- [ ] API密钥已配置到 `.env`
- [ ] `curl /api/photo3d/check` 返回 `available: true`
- [ ] 后端服务正常运行（端口3000）
- [ ] 前端服务正常运行（端口5173）
- [ ] 能看到"📸 从照片生成3D模型"按钮
- [ ] 上传照片后显示进度窗口
- [ ] 生成完成后模型显示在3D场景
- [ ] `frontend/public/models/generated/` 中有 .glb 文件

## 🎉 成功标志

如果看到以下现象，说明功能完全正常：

1. **上传阶段**（< 5秒）
   ```
   ✓ 照片已上传
   ✓ 任务已创建：msy-task-xxxxx
   ✓ 正在排队处理...
   ```

2. **处理阶段**（2-5分钟）
   ```
   ⏳ 处理中... 25%
   ⏳ 处理中... 50%
   ⏳ 处理中... 75%
   ```

3. **完成阶段**（< 10秒）
   ```
   ✅ 生成成功！
   ✅ 模型已下载
   ✅ 宠物已创建
   ```

4. **3D场景**
   - 自动加载新模型
   - 模型外观与上传照片相似
   - 支持旋转、缩放、平移

## 📚 下一步

完成基础设置后，可以探索：

1. **高级配置**：调整 `targetPolycount`、`enablePBR` 等参数
2. **自定义UI**：美化上传界面和进度显示
3. **批量处理**：实现多照片批量生成
4. **模型优化**：使用 gltf-transform 压缩模型
5. **错误处理**：添加重试机制和详细错误提示

---

**完成时间**：约10分钟（不包括AI生成时间）

**预计费用**：$0.08/次（或使用免费额度）

**技术支持**：
- Meshy.ai文档：https://docs.meshy.ai/
- 项目Issues：https://github.com/your-repo/issues
- 技术博客：[PHOTO_TO_3D_GUIDE.md](PHOTO_TO_3D_GUIDE.md)

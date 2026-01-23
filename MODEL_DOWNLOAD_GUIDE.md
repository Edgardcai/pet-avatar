# 🐾 3D模型下载和准备指南

## 📦 快速开始

### 步骤1：创建目录结构
```bash
cd frontend/public/models
mkdir -p realistic/cat realistic/dog
```

### 步骤2：推荐模型资源

## 🐱 猫咪模型（免费资源）

### 选项1：Sketchfab（推荐）
1. **访问**: https://sketchfab.com/
2. **搜索关键词**: `cat rigged free` 或 `realistic cat animated`
3. **筛选条件**:
   - ✅ Downloadable
   - ✅ Animated
   - 📜 License: CC BY 4.0 或 CC0

**推荐模型**:
- **Cat - Rigged and Animated**: https://sketchfab.com/3d-models/cat-f151e07f28114c4492b9cf7f998e2de6
- **Realistic Cat (Low Poly)**: https://sketchfab.com/3d-models/cat-realistic-64a4c90b2bd249b5bf2cf04f79ad5a30
- **Tabby Cat**: 搜索 "tabby cat rigged"

### 选项2：Poly Pizza（完全免费CC0）
1. **访问**: https://poly.pizza/
2. **搜索**: `cat` 或 `kitten`
3. **下载**: 直接点击GLB格式下载

### 选项3：Mixamo自动绑定
如果找到好看的静态猫模型：
1. 下载FBX或OBJ格式
2. 上传到 https://www.mixamo.com/
3. 自动绑定骨骼
4. 选择动画（Idle, Walk, Sit等）
5. 导出FBX → 转换为GLB

## 🐶 狗狗模型（免费资源）

### 推荐模型（Sketchfab）:
- **Dog (GLTF)**: https://sketchfab.com/3d-models/dog-gltf-e8e5140e4ca04b7f98b9f747ad94914e
- **German Shepherd**: 搜索 "german shepherd rigged"
- **Golden Retriever**: 搜索 "golden retriever rigged free"
- **Husky**: 搜索 "husky dog 3d free"
- **Corgi**: 搜索 "corgi dog low poly"

## 📥 下载步骤

### 从Sketchfab下载：
1. 注册/登录账号
2. 找到模型页面
3. 点击 **Download 3D Model** 按钮
4. 选择格式：**glTF 2.0 (.gltf/.glb)**
5. 下载ZIP文件并解压

### 文件命名规范：
将下载的模型重命名为：
```
cat_tabby.glb           # 虎斑猫
cat_persian.glb         # 波斯猫
cat_siamese.glb         # 暹罗猫
dog_shepherd.glb        # 德国牧羊犬
dog_husky.glb           # 哈士奇
dog_golden.glb          # 金毛寻回犬
dog_corgi.glb           # 柯基
```

## 🛠️ 模型优化（可选）

### 安装优化工具：
```bash
npm install -g @gltf-transform/cli
```

### 优化模型大小：
```bash
cd frontend/public/models/realistic/cat
gltf-transform optimize cat_tabby.glb cat_tabby_optimized.glb
```

### 压缩纹理（Draco压缩）：
```bash
gltf-transform draco cat_tabby_optimized.glb cat_tabby_final.glb
```

## 🔍 模型预览和测试

### 在线预览器：
- **GLTF Viewer**: https://gltf-viewer.donmccurdy.com/
- **Three.js Editor**: https://threejs.org/editor/

### 本地测试：
1. 拖拽.glb文件到GLTF Viewer
2. 检查：
   - ✅ 模型是否完整显示
   - ✅ 动画是否正常播放
   - ✅ 材质和纹理是否正确
   - ✅ 文件大小（建议<5MB）

## 📁 最终文件结构

```
frontend/public/models/
├── realistic/
│   ├── cat/
│   │   ├── cat_tabby.glb
│   │   ├── cat_persian.glb
│   │   ├── cat_siamese.glb
│   │   └── cat_default.glb
│   └── dog/
│       ├── dog_shepherd.glb
│       ├── dog_husky.glb
│       ├── dog_golden.glb
│       ├── dog_corgi.glb
│       └── dog_default.glb
└── textures/
    └── README.md
```

## ⚡ 快速下载脚本

保存以下内容为 `download_models.sh`:

```bash
#!/bin/bash

echo "🐾 开始下载宠物3D模型..."

# 创建目录
mkdir -p frontend/public/models/realistic/cat
mkdir -p frontend/public/models/realistic/dog

echo "📁 目录结构已创建"
echo ""
echo "📋 请手动下载以下模型："
echo ""
echo "🐱 猫咪模型："
echo "1. 访问: https://sketchfab.com/search?q=cat+rigged+free&type=models"
echo "2. 筛选: Downloadable + Animated"
echo "3. 下载为 GLB 格式"
echo "4. 重命名并放到: frontend/public/models/realistic/cat/"
echo ""
echo "🐶 狗狗模型："
echo "1. 访问: https://sketchfab.com/search?q=dog+rigged+free&type=models"
echo "2. 筛选: Downloadable + Animated"
echo "3. 下载为 GLB 格式"
echo "4. 重命名并放到: frontend/public/models/realistic/dog/"
echo ""
echo "✨ 推荐使用以下搜索词："
echo "   - cat rigged animated free"
echo "   - realistic cat low poly"
echo "   - dog gltf rigged"
echo "   - golden retriever 3d free"
echo ""
echo "⚠️  注意事项："
echo "   - 选择 CC BY 4.0 或 CC0 许可的模型"
echo "   - 文件大小建议 < 5MB"
echo "   - 优先选择带动画的模型"
echo ""
echo "🎯 下载完成后，模型会自动被系统识别和使用！"
```

## 🚀 启用真实模型

下载模型后，系统会自动检测并使用。查看以下文件确认配置：

```typescript
// frontend/src/config/petModels.ts
export const REALISTIC_PET_MODELS = [
  {
    id: 'cat_tabby',
    species: 'cat',
    breed: 'Tabby',
    path: '/models/realistic/cat/cat_tabby.glb',
    // ...
  },
  // 添加你下载的模型
];
```

## 📊 性能优化建议

### 1. 模型大小
- ✅ 优秀: < 2MB
- ⚠️ 可接受: 2-5MB
- ❌ 过大: > 5MB（需要优化）

### 2. 多边形数量
- 移动端: 10k-30k triangles
- 桌面端: 30k-100k triangles

### 3. 纹理分辨率
- 推荐: 1024x1024 或 2048x2048
- 使用Draco压缩可减少50-70%文件大小

## 🆘 常见问题

### Q: 模型下载需要付费吗？
A: 不需要！选择CC BY 4.0或CC0许可的模型完全免费。

### Q: GLB和GLTF有什么区别？
A: GLB是二进制格式（单文件），GLTF是JSON格式（多文件）。推荐使用GLB。

### Q: 如何转换FBX到GLB？
A: 使用在线工具 https://products.aspose.app/3d/conversion/fbx-to-glb

### Q: 模型没有动画怎么办？
A: 
1. 上传到Mixamo自动添加动画
2. 或使用我们的程序化动画系统

### Q: 下载的模型方向不对？
A: 在Three.js中调整：`model.rotation.y = Math.PI;`

## 📚 更多资源

- **Three.js文档**: https://threejs.org/docs/
- **GLTF规范**: https://www.khronos.org/gltf/
- **模型优化指南**: https://www.khronos.org/blog/art-pipeline-for-gltf

---

**完成下载后，运行 `npm run dev` 即可看到真实的3D宠物！** 🎉

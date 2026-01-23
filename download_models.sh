#!/bin/bash

# 🐾 宠物3D模型下载辅助脚本
# 自动创建目录结构并提供下载指引

set -e

echo "🐾 宠物Avatar - 3D模型下载助手"
echo "================================"
echo ""

# 检查是否在项目根目录
if [ ! -d "frontend" ]; then
    echo "❌ 错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 创建目录结构
echo "📁 创建模型目录结构..."
mkdir -p frontend/public/models/realistic/cat
mkdir -p frontend/public/models/realistic/dog
mkdir -p frontend/public/models/realistic/source

echo "✅ 目录结构已创建"
echo ""

# 检查是否安装了必要工具
echo "🔍 检查依赖工具..."

if command -v gltf-transform &> /dev/null; then
    echo "✅ gltf-transform 已安装"
else
    echo "⚠️  gltf-transform 未安装"
    echo "   可选安装: npm install -g @gltf-transform/cli"
fi

if command -v curl &> /dev/null; then
    echo "✅ curl 已安装"
else
    echo "❌ curl 未安装，无法自动下载"
fi

echo ""
echo "================================================"
echo "📋 手动下载步骤"
echo "================================================"
echo ""

echo "🐱 猫咪模型下载："
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1️⃣  访问 Sketchfab："
echo "   https://sketchfab.com/search?q=cat+rigged+free&type=models"
echo ""
echo "2️⃣  推荐搜索关键词："
echo "   • cat rigged animated free"
echo "   • realistic cat low poly"
echo "   • tabby cat 3d"
echo ""
echo "3️⃣  筛选条件："
echo "   ✓ Downloadable"
echo "   ✓ Animated (优先)"
echo "   ✓ License: CC BY 4.0 或 CC0"
echo ""
echo "4️⃣  具体推荐模型："
echo "   • Cat F151E07F (带动画): sketchfab.com/3d-models/cat-f151e07f28114c4492b9cf7f998e2de6"
echo "   • Poly Pizza 猫咪集合: poly.pizza (搜索 cat)"
echo ""
echo "5️⃣  下载和重命名："
echo "   下载 GLB 格式 → 重命名为以下之一："
echo "   • cat_tabby.glb      (虎斑猫)"
echo "   • cat_persian.glb    (波斯猫)"
echo "   • cat_siamese.glb    (暹罗猫)"
echo "   • cat_british.glb    (英短)"
echo "   • cat_mainecoon.glb  (缅因猫)"
echo ""
echo "6️⃣  放置位置："
echo "   → frontend/public/models/realistic/cat/"
echo ""

echo "🐶 狗狗模型下载："
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1️⃣  访问 Sketchfab："
echo "   https://sketchfab.com/search?q=dog+rigged+free&type=models"
echo ""
echo "2️⃣  推荐搜索关键词："
echo "   • dog gltf rigged"
echo "   • realistic dog animated"
echo "   • german shepherd 3d"
echo "   • golden retriever free"
echo ""
echo "3️⃣  具体推荐模型："
echo "   • Dog GLTF (E8E5140E): sketchfab.com/3d-models/dog-gltf-e8e5140e4ca04b7f98b9f747ad94914e"
echo "   • Mixamo Dogs: mixamo.com (搜索 dog, 免费下载)"
echo ""
echo "4️⃣  下载和重命名："
echo "   下载 GLB 格式 → 重命名为以下之一："
echo "   • dog_shepherd.glb   (德国牧羊犬)"
echo "   • dog_husky.glb      (哈士奇)"
echo "   • dog_golden.glb     (金毛)"
echo "   • dog_corgi.glb      (柯基)"
echo "   • dog_poodle.glb     (贵宾犬)"
echo "   • dog_bulldog.glb    (斗牛犬)"
echo ""
echo "5️⃣  放置位置："
echo "   → frontend/public/models/realistic/dog/"
echo ""

echo "================================================"
echo "🛠️  可选：模型优化"
echo "================================================"
echo ""
echo "如果模型文件过大（>5MB），可以优化："
echo ""
echo "# 安装优化工具"
echo "npm install -g @gltf-transform/cli"
echo ""
echo "# 优化单个模型"
echo "cd frontend/public/models/realistic/cat"
echo "gltf-transform optimize cat_tabby.glb cat_tabby_opt.glb"
echo ""
echo "# Draco压缩（可减少70%大小）"
echo "gltf-transform draco cat_tabby_opt.glb cat_tabby.glb"
echo ""

echo "================================================"
echo "🔍 模型预览和验证"
echo "================================================"
echo ""
echo "在线预览工具："
echo "• GLTF Viewer: https://gltf-viewer.donmccurdy.com/"
echo "• Three.js Editor: https://threejs.org/editor/"
echo ""
echo "拖拽你的 .glb 文件到上述网站检查："
echo "✓ 模型完整性"
echo "✓ 动画播放"
echo "✓ 材质和纹理"
echo "✓ 文件大小（建议<5MB）"
echo ""

echo "================================================"
echo "🎯 快速参考链接"
echo "================================================"
echo ""
echo "免费模型资源："
echo "• Sketchfab:      https://sketchfab.com/feed"
echo "• Poly Pizza:     https://poly.pizza/"
echo "• Mixamo:         https://www.mixamo.com/"
echo "• TurboSquid:     https://www.turbosquid.com/Search/3D-Models/free"
echo "• Free3D:         https://free3d.com/3d-models/animals"
echo ""
echo "格式转换："
echo "• FBX to GLB:     https://products.aspose.app/3d/conversion/fbx-to-glb"
echo "• OBJ to GLB:     https://products.aspose.app/3d/conversion/obj-to-glb"
echo ""

echo "================================================"
echo "📊 当前模型状态"
echo "================================================"
echo ""

# 检查已下载的模型
cat_count=$(find frontend/public/models/realistic/cat -name "*.glb" -o -name "*.gltf" 2>/dev/null | wc -l)
dog_count=$(find frontend/public/models/realistic/dog -name "*.glb" -o -name "*.gltf" 2>/dev/null | wc -l)

echo "已下载的模型："
echo "🐱 猫咪: $cat_count 个模型"
if [ $cat_count -gt 0 ]; then
    find frontend/public/models/realistic/cat -name "*.glb" -o -name "*.gltf" 2>/dev/null | while read file; do
        size=$(du -h "$file" | cut -f1)
        echo "   ✓ $(basename "$file") ($size)"
    done
fi

echo "🐶 狗狗: $dog_count 个模型"
if [ $dog_count -gt 0 ]; then
    find frontend/public/models/realistic/dog -name "*.glb" -o -name "*.gltf" 2>/dev/null | while read file; do
        size=$(du -h "$file" | cut -f1)
        echo "   ✓ $(basename "$file") ($size)"
    done
fi

echo ""

if [ $cat_count -eq 0 ] && [ $dog_count -eq 0 ]; then
    echo "⚠️  还没有下载任何模型"
    echo "   请按照上述步骤手动下载模型文件"
else
    echo "✅ 已有模型文件，系统会自动使用！"
fi

echo ""
echo "================================================"
echo "✨ 下载完成后"
echo "================================================"
echo ""
echo "1. 启动开发服务器："
echo "   cd frontend && npm run dev"
echo ""
echo "2. 打开浏览器访问："
echo "   http://localhost:5173"
echo ""
echo "3. 创建宠物时选择对应品种即可看到真实3D模型！"
echo ""
echo "🎉 祝你好运！如有问题请查看 MODEL_DOWNLOAD_GUIDE.md"

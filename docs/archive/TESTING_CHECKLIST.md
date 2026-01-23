# 功能测试清单

本文档用于测试照片生成3D功能和模型下载功能的各项特性。

## 测试前准备

### 环境检查
```bash
# 1. 检查Node版本
node --version  # 应该 >= 18

# 2. 检查依赖安装
cd backend-node && npm list axios multer form-data
cd frontend && npm list

# 3. 检查目录结构
ls frontend/public/models/generated/
ls frontend/public/models/realistic/cat/
ls frontend/public/models/realistic/dog/
```

### 配置检查
```bash
# 1. 检查.env文件
cat backend-node/.env | grep MESHY_API_KEY

# 2. 测试API配置
curl http://localhost:3000/api/photo3d/check
# 预期返回：{"available": true, "apiConfigured": true}

# 3. 检查后端健康
curl http://localhost:3000/api/health
```

## 功能B：模型下载测试

### 测试1：查看下载指南
```bash
# 1. 阅读MODEL_DOWNLOAD_GUIDE.md
cat MODEL_DOWNLOAD_GUIDE.md

# 2. 运行下载脚本
./download_models.sh

# 预期：显示详细的下载步骤和当前已有模型
```

### 测试2：手动下载模型
1. 访问 Sketchfab: https://sketchfab.com/search?q=cat+rigged+free
2. 下载一个免费猫咪模型（GLTF格式）
3. 保存到 `frontend/public/models/realistic/cat/`
4. 重命名为 `cat_tabby.glb`
5. 刷新前端，检查是否能加载

### 测试3：模型文件验证
```bash
# 1. 检查文件大小
ls -lh frontend/public/models/realistic/cat/

# 2. 在线预览（确保模型格式正确）
# 访问：https://gltf-viewer.donmccurdy.com/
# 拖拽 .glb 文件查看

# 3. 检查文件完整性
file frontend/public/models/realistic/cat/cat_tabby.glb
# 应显示：glTF binary
```

## 功能C：照片生成3D测试

### 测试1：API端点测试
```bash
# 1. 检查服务可用性
curl http://localhost:3000/api/photo3d/check

# 2. 模拟照片上传（需要真实照片文件）
curl -X POST http://localhost:3000/api/photo3d/upload \
  -F "photo=@/path/to/cat-photo.jpg" \
  -F "petName=测试喵" \
  -F "species=cat"

# 预期返回：
# {
#   "success": true,
#   "taskId": "msy-task-xxxxx",
#   "status": "pending",
#   "message": "照片已上传，正在生成3D模型..."
# }
```

### 测试2：任务状态查询
```bash
# 使用上一步返回的 taskId
TASK_ID="msy-task-xxxxx"

curl http://localhost:3000/api/photo3d/status/$TASK_ID

# 预期返回（处理中）：
# {
#   "success": true,
#   "status": "processing",
#   "progress": 45,
#   "taskId": "msy-task-xxxxx"
# }

# 预期返回（完成）：
# {
#   "success": true,
#   "status": "succeeded",
#   "progress": 100,
#   "modelUrl": "https://...",
#   "thumbnailUrl": "https://..."
# }
```

### 测试3：模型下载测试
```bash
# 使用完成的 taskId
TASK_ID="msy-task-xxxxx"

curl -X POST http://localhost:3000/api/photo3d/download/$TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"filename": "cat_test_123.glb"}'

# 预期返回：
# {
#   "success": true,
#   "modelPath": "/models/generated/cat_test_123.glb"
# }

# 验证文件已下载
ls -lh frontend/public/models/generated/
```

### 测试4：前端UI测试
```bash
# 1. 启动前后端服务
cd backend-node && npm run dev &
cd frontend && npm run dev &

# 2. 打开浏览器
open http://localhost:5173
```

**测试步骤**：
1. ✅ 能看到"📸 从照片生成3D模型"按钮
2. ✅ 点击按钮，弹出PhotoUploadModal
3. ✅ 选择照片文件，显示预览
4. ✅ 输入宠物名字，选择物种
5. ✅ 点击"上传并生成"
6. ✅ 自动显示TaskProgressModal
7. ✅ 进度条从0%增长到100%
8. ✅ 状态从⏳变为✅
9. ✅ 自动下载完成
10. ✅ 新宠物出现在列表
11. ✅ 3D场景加载新模型

### 测试5：文件格式验证
```bash
# 测试不同照片格式
test_formats=("jpg" "jpeg" "png" "webp" "gif" "bmp")

for format in "${test_formats[@]}"; do
  echo "Testing $format..."
  # 上传测试（jpg/png/webp应成功，其他应失败）
done
```

### 测试6：文件大小限制
```bash
# 测试文件大小限制（10MB）
# 创建测试文件
dd if=/dev/zero of=test_large.jpg bs=1M count=11  # 11MB（应失败）
dd if=/dev/zero of=test_ok.jpg bs=1M count=9      # 9MB（应成功）

# 上传测试
curl -X POST http://localhost:3000/api/photo3d/upload \
  -F "photo=@test_large.jpg" \
  -F "petName=大文件测试" \
  -F "species=cat"

# 预期：返回413或400错误
```

### 测试7：并发上传测试
```bash
# 同时上传多张照片
for i in {1..3}; do
  curl -X POST http://localhost:3000/api/photo3d/upload \
    -F "photo=@cat$i.jpg" \
    -F "petName=测试猫$i" \
    -F "species=cat" &
done

wait

# 检查所有任务状态
# 预期：3个任务都成功创建
```

### 测试8：错误处理测试
```bash
# 1. 无效API密钥
# 在 .env 中临时修改 MESHY_API_KEY=invalid_key
# 重启后端，测试上传
# 预期：返回API认证错误

# 2. 无效taskId查询
curl http://localhost:3000/api/photo3d/status/invalid-task-id
# 预期：返回404或错误信息

# 3. 重复下载
curl -X POST http://localhost:3000/api/photo3d/download/$TASK_ID \
  -d '{"filename": "same_file.glb"}'
# 预期：覆盖旧文件或返回错误
```

## 集成测试

### 端到端测试流程
```bash
# 完整流程测试（从照片到3D展示）
echo "=== 端到端测试开始 ==="

# 1. 准备测试照片
TEST_PHOTO="test_cat.jpg"
if [ ! -f "$TEST_PHOTO" ]; then
  echo "错误：测试照片不存在"
  exit 1
fi

# 2. 上传照片
echo "1. 上传照片..."
UPLOAD_RESULT=$(curl -s -X POST http://localhost:3000/api/photo3d/upload \
  -F "photo=@$TEST_PHOTO" \
  -F "petName=E2E测试猫" \
  -F "species=cat")

echo "上传结果：$UPLOAD_RESULT"

TASK_ID=$(echo $UPLOAD_RESULT | jq -r '.taskId')
echo "任务ID：$TASK_ID"

# 3. 轮询任务状态
echo "2. 等待生成完成..."
MAX_ATTEMPTS=60  # 5分钟
ATTEMPT=0

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
  STATUS_RESULT=$(curl -s http://localhost:3000/api/photo3d/status/$TASK_ID)
  STATUS=$(echo $STATUS_RESULT | jq -r '.status')
  PROGRESS=$(echo $STATUS_RESULT | jq -r '.progress')
  
  echo "状态：$STATUS ($PROGRESS%)"
  
  if [ "$STATUS" = "succeeded" ]; then
    echo "✅ 生成成功！"
    break
  elif [ "$STATUS" = "failed" ]; then
    echo "❌ 生成失败"
    echo $STATUS_RESULT | jq '.error'
    exit 1
  fi
  
  sleep 5
  ATTEMPT=$((ATTEMPT+1))
done

# 4. 下载模型
echo "3. 下载模型..."
DOWNLOAD_RESULT=$(curl -s -X POST http://localhost:3000/api/photo3d/download/$TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"filename": "e2e_test.glb"}')

echo "下载结果：$DOWNLOAD_RESULT"

MODEL_PATH=$(echo $DOWNLOAD_RESULT | jq -r '.modelPath')

# 5. 验证文件
echo "4. 验证模型文件..."
if [ -f "frontend/public$MODEL_PATH" ]; then
  FILE_SIZE=$(ls -lh "frontend/public$MODEL_PATH" | awk '{print $5}')
  echo "✅ 文件已生成：$MODEL_PATH (大小：$FILE_SIZE)"
  
  # 检查文件类型
  FILE_TYPE=$(file "frontend/public$MODEL_PATH")
  if [[ $FILE_TYPE == *"glTF"* ]]; then
    echo "✅ 文件格式正确：GLB"
  else
    echo "⚠️  文件格式异常：$FILE_TYPE"
  fi
else
  echo "❌ 文件未找到：$MODEL_PATH"
  exit 1
fi

echo "=== 端到端测试完成 ==="
```

## 性能测试

### 响应时间测试
```bash
# 测试各API端点的响应时间
echo "=== 性能测试 ==="

# 1. 健康检查
time curl -s http://localhost:3000/api/health > /dev/null

# 2. 可用性检查
time curl -s http://localhost:3000/api/photo3d/check > /dev/null

# 3. 上传耗时
time curl -s -X POST http://localhost:3000/api/photo3d/upload \
  -F "photo=@test.jpg" \
  -F "petName=性能测试" \
  -F "species=cat" > /dev/null

# 预期响应时间：
# - 健康检查：< 50ms
# - 可用性检查：< 100ms
# - 照片上传：< 5s（取决于文件大小和网络）
```

### 内存占用测试
```bash
# 监控后端内存使用
ps aux | grep "tsx watch"

# 预期：正常运行时 < 500MB
# 上传大文件时可能短暂增加
```

## 测试结果记录

### 测试清单
- [ ] 功能B：模型下载指南可访问
- [ ] 功能B：下载脚本可执行
- [ ] 功能B：手动下载的模型能正常加载
- [ ] 功能C：API健康检查通过
- [ ] 功能C：照片上传成功
- [ ] 功能C：任务状态查询正常
- [ ] 功能C：模型下载成功
- [ ] 功能C：前端UI显示正常
- [ ] 功能C：进度跟踪实时更新
- [ ] 功能C：生成的模型能正常显示
- [ ] 错误处理：文件格式验证
- [ ] 错误处理：文件大小限制
- [ ] 错误处理：无效API密钥
- [ ] 性能：响应时间在预期范围
- [ ] 性能：内存使用正常

### 已知问题
记录测试过程中发现的问题：

1. **问题描述**：
   - 现象：
   - 重现步骤：
   - 预期行为：
   - 实际行为：
   - 解决方案/临时方案：

### 测试总结
- **测试日期**：
- **测试人员**：
- **测试环境**：
  - OS：
  - Node版本：
  - 浏览器：
- **测试结果**：
  - 通过项：X / 15
  - 失败项：
  - 阻塞问题：
- **建议**：

---

**测试完成后**，请将此清单和测试结果保存到项目文档中，便于后续维护和问题追踪。

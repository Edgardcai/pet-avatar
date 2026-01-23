# 自动生成的3D模型存储目录

此目录用于存储通过照片生成3D功能（Meshy.ai）自动生成的宠物3D模型。

## 文件命名规则

```
<物种>_<宠物名>_<时间戳>.glb
```

示例：
- `cat_小白_1704067200.glb` - 猫咪"小白"的3D模型
- `dog_旺财_1704067201.glb` - 狗狗"旺财"的3D模型

## 文件管理

- **自动生成**：当用户通过照片生成功能创建宠物时自动生成
- **文件格式**：GLB（GL Transmission Format Binary）
- **典型大小**：2-5 MB（取决于模型复杂度）
- **优化参数**：~10,000 三角形面，2048x2048 PBR纹理

## 清理建议

此目录可能随时间累积大量文件。建议定期清理：

```bash
# 查看所有生成的模型
ls -lh

# 删除超过30天的旧模型（可选）
find . -name "*.glb" -mtime +30 -delete
```

## 注意事项

1. **不要手动修改**此目录中的文件名，因为宠物记录依赖准确的路径
2. **备份重要模型**：如果某个模型特别重要，请备份到其他位置
3. **版本控制**：此目录应添加到 `.gitignore`，不要提交到Git仓库

## 性能优化

如果模型文件过大影响加载速度，可以使用工具优化：

```bash
# 使用 gltf-transform 压缩模型
npx gltf-transform optimize input.glb output.glb --compress

# 使用 Draco 压缩
npx gltf-transform draco input.glb output.glb
```

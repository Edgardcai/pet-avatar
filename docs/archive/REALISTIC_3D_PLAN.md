# 🎨 真实3D宠物系统 - 实现方案

## 📋 项目目标

将当前的程序化3D模型替换为真实的猫狗模型，并实现以下功能：
1. **真实3D模型集成**：使用高质量的开源猫狗模型
2. **外观自定义系统**：毛色、体型、品种选择
3. **照片生成3D**：从用户上传的照片生成虚拟3D宠物

---

## 🎯 阶段1：真实3D模型集成（立即实施）

### 1.1 推荐的高质量开源模型资源

#### A. Sketchfab（最佳选择）
**推荐模型（免费下载）**：

**猫咪模型**：
1. **Realistic Cat (Rigged)**
   - 链接：https://sketchfab.com/3d-models/realistic-cat-rigged-[ID]
   - 特点：带骨骼绑定、支持动画
   - 格式：GLB/GLTF
   - 许可：CC BY 4.0（免费商用）

2. **Domestic Cat (Animated)**
   - 搜索：`cat rigged animated free`
   - 筛选：License: Free Download + Animated
   - 推荐作者：nickylugil, Poly by Google

3. **Tabby Cat Low Poly**
   - 适合性能优化的真实风格
   - 多种毛色变体

**狗狗模型**：
1. **German Shepherd Dog (Rigged)**
   - 链接：https://sketchfab.com/3d-models/dog-gltf-e8e5140e4ca04b7f98b9f747ad94914e
   - 特点：完整骨骼、真实毛发
   - 动画：Idle, Walk, Run, Sit

2. **Husky Dog (Realistic)**
   - 搜索：`dog rigged realistic free`
   - 特点：高质量纹理、PBR材质
   - 适合：展示和互动

3. **Golden Retriever**
   - 温顺形象、适合陪伴场景
   - 表情丰富

#### B. Poly Pizza
- 网址：https://poly.pizza/
- 搜索：`cat`, `dog`, `animal`
- 优势：所有模型CC0许可（完全免费商用）
- 特点：质量参差不齐，需筛选

#### C. Mixamo（Adobe）
- 网址：https://www.mixamo.com/
- 功能：上传自定义模型 → 自动绑定骨骼 → 添加动画
- 推荐动画：Idle, Walk, Run, Sit, Jump, Lying Down
- **使用流程**：
  1. 从Sketchfab下载静态模型
  2. 上传到Mixamo进行自动绑定
  3. 选择动画导出FBX格式
  4. 转换为GLTF格式

#### D. 其他资源
- **TurboSquid Free Models**：https://www.turbosquid.com/Search/3D-Models/free/cat
- **Free3D**：https://free3d.com/3d-models/animals/cat
- **CGTrader Free**：https://www.cgtrader.com/free-3d-models/animals/cat

### 1.2 模型下载和准备

**推荐下载流程**：
```bash
# 1. 创建模型目录结构
mkdir -p frontend/public/models/realistic
mkdir -p frontend/public/models/realistic/cat
mkdir -p frontend/public/models/realistic/dog

# 2. 从Sketchfab下载模型
# - 注册账号 → 搜索模型 → 点击Download → 选择GLTF格式
# - 解压后将 .glb 文件重命名：
#   cat_realistic_01.glb
#   cat_realistic_02.glb (不同品种)
#   dog_realistic_01.glb
#   dog_realistic_02.glb

# 3. 使用gltf-transform优化模型（可选）
npm install -g @gltf-transform/cli
gltf-transform optimize cat_realistic_01.glb cat_realistic_01_optimized.glb

# 4. 验证模型
# 使用 https://gltf-viewer.donmccurdy.com/ 在线预览
```

### 1.3 代码集成

**A. 创建模型配置文件**：
```typescript
// frontend/src/config/petModels.ts
export interface PetModel {
  id: string;
  name: string;
  species: 'cat' | 'dog';
  breed: string;
  path: string;
  thumbnail: string;
  animations: string[];
  tags: string[];
}

export const REALISTIC_PET_MODELS: PetModel[] = [
  // 猫咪模型
  {
    id: 'cat_tabby_01',
    name: '虎斑猫',
    species: 'cat',
    breed: 'Tabby',
    path: '/models/realistic/cat/cat_tabby.glb',
    thumbnail: '/models/realistic/cat/cat_tabby_thumb.jpg',
    animations: ['idle', 'walk', 'sit', 'lie', 'groom'],
    tags: ['short-hair', 'striped', 'common']
  },
  {
    id: 'cat_persian_01',
    name: '波斯猫',
    species: 'cat',
    breed: 'Persian',
    path: '/models/realistic/cat/cat_persian.glb',
    thumbnail: '/models/realistic/cat/cat_persian_thumb.jpg',
    animations: ['idle', 'walk', 'sit'],
    tags: ['long-hair', 'fluffy', 'elegant']
  },
  {
    id: 'cat_siamese_01',
    name: '暹罗猫',
    species: 'cat',
    breed: 'Siamese',
    path: '/models/realistic/cat/cat_siamese.glb',
    thumbnail: '/models/realistic/cat/cat_siamese_thumb.jpg',
    animations: ['idle', 'walk', 'sit', 'jump'],
    tags: ['short-hair', 'slender', 'blue-eyes']
  },
  
  // 狗狗模型
  {
    id: 'dog_shepherd_01',
    name: '德国牧羊犬',
    species: 'dog',
    breed: 'German Shepherd',
    path: '/models/realistic/dog/dog_shepherd.glb',
    thumbnail: '/models/realistic/dog/dog_shepherd_thumb.jpg',
    animations: ['idle', 'walk', 'run', 'sit', 'bark'],
    tags: ['large', 'working-dog', 'loyal']
  },
  {
    id: 'dog_husky_01',
    name: '哈士奇',
    species: 'dog',
    breed: 'Husky',
    path: '/models/realistic/dog/dog_husky.glb',
    thumbnail: '/models/realistic/dog/dog_husky_thumb.jpg',
    animations: ['idle', 'walk', 'run', 'howl'],
    tags: ['medium', 'energetic', 'blue-eyes']
  },
  {
    id: 'dog_golden_01',
    name: '金毛寻回犬',
    species: 'dog',
    breed: 'Golden Retriever',
    path: '/models/realistic/dog/dog_golden.glb',
    thumbnail: '/models/realistic/dog/dog_golden_thumb.jpg',
    animations: ['idle', 'walk', 'sit', 'wag-tail', 'fetch'],
    tags: ['large', 'friendly', 'family-dog']
  }
];

// 根据品种获取模型
export function getModelByBreed(species: 'cat' | 'dog', breed?: string): PetModel {
  if (breed) {
    const model = REALISTIC_PET_MODELS.find(
      m => m.species === species && m.breed === breed
    );
    if (model) return model;
  }
  
  // 默认返回第一个匹配物种的模型
  return REALISTIC_PET_MODELS.find(m => m.species === species)!;
}

// 获取所有品种选项
export function getBreedOptions(species: 'cat' | 'dog'): string[] {
  return REALISTIC_PET_MODELS
    .filter(m => m.species === species)
    .map(m => m.breed);
}
```

**B. 更新ThreeSceneAdvanced.tsx**：
```typescript
import { REALISTIC_PET_MODELS, getModelByBreed } from '../config/petModels';

// 在loadPetModel函数中
const loadPetModel = async () => {
  const loader = new GLTFLoader();
  
  // 获取对应品种的真实模型
  const petModel = getModelByBreed(pet.species, pet.breed);
  const modelPath = petModel.path;
  
  try {
    const gltf = await loader.loadAsync(modelPath);
    const model = gltf.scene;
    
    // 处理动画
    if (gltf.animations && gltf.animations.length > 0) {
      const mixer = new THREE.AnimationMixer(model);
      mixerRef.current = mixer;
      
      // 创建动画映射
      const animClips: { [key: string]: THREE.AnimationAction } = {};
      gltf.animations.forEach((clip) => {
        animClips[clip.name.toLowerCase()] = mixer.clipAction(clip);
      });
      animationClipsRef.current = animClips;
      
      // 播放默认idle动画
      if (animClips['idle']) {
        animClips['idle'].play();
      }
    }
    
    // ... 其余加载逻辑
  } catch (error) {
    console.error('模型加载失败，使用备用方案:', error);
    // 回退到程序化模型
    const fallbackModel = createProceduralModel(pet.species);
    scene.add(fallbackModel);
  }
};
```

---

## 🎨 阶段2：外观自定义系统（中期实施）

### 2.1 自定义参数设计

```typescript
// frontend/src/types/petCustomization.ts
export interface PetCustomization {
  // 基础品种
  breed: string;
  
  // 体型参数
  size: {
    scale: number;        // 整体缩放 0.5-1.5
    bodyLength: number;   // 身体长度 0.8-1.2
    legLength: number;    // 腿长 0.8-1.2
    tailLength: number;   // 尾巴长度 0.5-1.5
  };
  
  // 毛发参数
  fur: {
    color: string;        // 主色调 HEX
    pattern: 'solid' | 'striped' | 'spotted' | 'bicolor' | 'tricolor';
    length: 'short' | 'medium' | 'long';
    texture: 'smooth' | 'fluffy' | 'curly';
    secondaryColor?: string;  // 花纹颜色
  };
  
  // 面部特征
  face: {
    eyeColor: string;     // 眼睛颜色
    earSize: number;      // 耳朵大小 0.8-1.2
    noseColor: string;    // 鼻子颜色
    whiskerLength: number; // 胡须长度 0-1.5
  };
  
  // 身体特征
  body: {
    muscularity: number;  // 肌肉感 0-1
    fatness: number;      // 胖瘦 0-1
    neckThickness: number; // 脖子粗细 0.8-1.2
  };
}
```

### 2.2 材质动态调整系统

```typescript
// frontend/src/utils/petCustomizer.ts
import * as THREE from 'three';

export class PetCustomizer {
  private model: THREE.Group;
  
  constructor(model: THREE.Group) {
    this.model = model;
  }
  
  // 应用自定义参数
  applyCustomization(custom: PetCustomization) {
    this.applySize(custom.size);
    this.applyFurColor(custom.fur);
    this.applyFaceFeatures(custom.face);
    this.applyBodyShape(custom.body);
  }
  
  // 体型调整
  private applySize(size: PetCustomization['size']) {
    this.model.scale.setScalar(size.scale);
    
    // 查找身体部件
    const body = this.model.getObjectByName('body');
    const legs = this.model.getObjectByName('legs');
    const tail = this.model.getObjectByName('tail');
    
    if (body) body.scale.x = size.bodyLength;
    if (legs) legs.scale.y = size.legLength;
    if (tail) tail.scale.z = size.tailLength;
  }
  
  // 毛发颜色和纹理
  private applyFurColor(fur: PetCustomization['fur']) {
    this.model.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const material = child.material as THREE.MeshStandardMaterial;
        
        // 主色调
        material.color = new THREE.Color(fur.color);
        
        // 根据pattern应用纹理
        if (fur.pattern === 'striped') {
          this.applyStripedPattern(material, fur.secondaryColor);
        } else if (fur.pattern === 'spotted') {
          this.applySpottedPattern(material, fur.secondaryColor);
        }
        
        // 根据length调整粗糙度
        switch (fur.length) {
          case 'short':
            material.roughness = 0.7;
            break;
          case 'medium':
            material.roughness = 0.8;
            break;
          case 'long':
            material.roughness = 0.9;
            break;
        }
        
        material.needsUpdate = true;
      }
    });
  }
  
  // 条纹纹理生成
  private applyStripedPattern(
    material: THREE.MeshStandardMaterial,
    secondaryColor?: string
  ) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // 绘制条纹
    const stripeWidth = 32;
    for (let i = 0; i < canvas.width; i += stripeWidth * 2) {
      ctx.fillStyle = material.color.getStyle();
      ctx.fillRect(i, 0, stripeWidth, canvas.height);
      
      if (secondaryColor) {
        ctx.fillStyle = secondaryColor;
        ctx.fillRect(i + stripeWidth, 0, stripeWidth, canvas.height);
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    material.map = texture;
  }
  
  // 斑点纹理生成
  private applySpottedPattern(
    material: THREE.MeshStandardMaterial,
    secondaryColor?: string
  ) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // 背景色
    ctx.fillStyle = material.color.getStyle();
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 随机斑点
    if (secondaryColor) {
      ctx.fillStyle = secondaryColor;
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = 10 + Math.random() * 30;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    material.map = texture;
  }
  
  // 面部特征调整
  private applyFaceFeatures(face: PetCustomization['face']) {
    const leftEye = this.model.getObjectByName('leftEye');
    const rightEye = this.model.getObjectByName('rightEye');
    const ears = this.model.getObjectByName('ears');
    
    // 眼睛颜色
    if (leftEye && rightEye) {
      [leftEye, rightEye].forEach(eye => {
        if (eye instanceof THREE.Mesh) {
          (eye.material as THREE.MeshStandardMaterial).color = 
            new THREE.Color(face.eyeColor);
        }
      });
    }
    
    // 耳朵大小
    if (ears) {
      ears.scale.setScalar(face.earSize);
    }
  }
  
  // 身体形状调整
  private applyBodyShape(body: PetCustomization['body']) {
    const bodyMesh = this.model.getObjectByName('body');
    
    if (bodyMesh) {
      // 肌肉感 - 调整Y轴缩放
      bodyMesh.scale.y = 1 + body.muscularity * 0.2;
      
      // 胖瘦 - 调整XZ轴缩放
      const fatScale = 1 + body.fatness * 0.3;
      bodyMesh.scale.x = fatScale;
      bodyMesh.scale.z = fatScale;
    }
  }
}
```

### 2.3 UI组件 - 外观自定义面板

```typescript
// frontend/src/components/PetCustomizationPanel.tsx
import { useState } from 'react';
import { PetCustomization } from '../types/petCustomization';

interface Props {
  species: 'cat' | 'dog';
  onCustomizationChange: (custom: PetCustomization) => void;
}

export default function PetCustomizationPanel({ species, onCustomizationChange }: Props) {
  const [customization, setCustomization] = useState<PetCustomization>({
    breed: species === 'cat' ? 'Tabby' : 'German Shepherd',
    size: { scale: 1.0, bodyLength: 1.0, legLength: 1.0, tailLength: 1.0 },
    fur: {
      color: '#FFA500',
      pattern: 'solid',
      length: 'medium',
      texture: 'smooth'
    },
    face: {
      eyeColor: '#00FF00',
      earSize: 1.0,
      noseColor: '#FF69B4',
      whiskerLength: 1.0
    },
    body: {
      muscularity: 0.5,
      fatness: 0.5,
      neckThickness: 1.0
    }
  });
  
  const handleChange = (key: string, value: any) => {
    const updated = { ...customization, [key]: value };
    setCustomization(updated);
    onCustomizationChange(updated);
  };
  
  return (
    <div style={{ padding: 16, backgroundColor: 'white', borderRadius: 8 }}>
      <h3>外观自定义</h3>
      
      {/* 品种选择 */}
      <div>
        <label>品种：</label>
        <select 
          value={customization.breed}
          onChange={(e) => handleChange('breed', e.target.value)}
        >
          {species === 'cat' ? (
            <>
              <option value="Tabby">虎斑猫</option>
              <option value="Persian">波斯猫</option>
              <option value="Siamese">暹罗猫</option>
              <option value="British">英国短毛猫</option>
            </>
          ) : (
            <>
              <option value="German Shepherd">德国牧羊犬</option>
              <option value="Husky">哈士奇</option>
              <option value="Golden Retriever">金毛</option>
              <option value="Corgi">柯基</option>
            </>
          )}
        </select>
      </div>
      
      {/* 毛色选择 */}
      <div style={{ marginTop: 12 }}>
        <label>毛色：</label>
        <input 
          type="color" 
          value={customization.fur.color}
          onChange={(e) => handleChange('fur', { 
            ...customization.fur, 
            color: e.target.value 
          })}
        />
      </div>
      
      {/* 花纹选择 */}
      <div style={{ marginTop: 12 }}>
        <label>花纹：</label>
        <select
          value={customization.fur.pattern}
          onChange={(e) => handleChange('fur', {
            ...customization.fur,
            pattern: e.target.value
          })}
        >
          <option value="solid">纯色</option>
          <option value="striped">条纹</option>
          <option value="spotted">斑点</option>
          <option value="bicolor">双色</option>
        </select>
      </div>
      
      {/* 体型滑块 */}
      <div style={{ marginTop: 12 }}>
        <label>体型大小：{customization.size.scale.toFixed(2)}</label>
        <input 
          type="range"
          min="0.5"
          max="1.5"
          step="0.1"
          value={customization.size.scale}
          onChange={(e) => handleChange('size', {
            ...customization.size,
            scale: parseFloat(e.target.value)
          })}
          style={{ width: '100%' }}
        />
      </div>
      
      {/* 胖瘦滑块 */}
      <div style={{ marginTop: 12 }}>
        <label>胖瘦：{customization.body.fatness.toFixed(2)}</label>
        <input 
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={customization.body.fatness}
          onChange={(e) => handleChange('body', {
            ...customization.body,
            fatness: parseFloat(e.target.value)
          })}
          style={{ width: '100%' }}
        />
      </div>
      
      {/* 眼睛颜色 */}
      <div style={{ marginTop: 12 }}>
        <label>眼睛颜色：</label>
        <input 
          type="color"
          value={customization.face.eyeColor}
          onChange={(e) => handleChange('face', {
            ...customization.face,
            eyeColor: e.target.value
          })}
        />
      </div>
    </div>
  );
}
```

---

## 📸 阶段3：照片生成3D模型（长期实施）

### 3.1 技术方案选择

**方案A：使用TripoSR（推荐）**
- GitHub: https://github.com/VAST-AI-Research/TripoSR
- 特点：单张图片生成3D模型
- 速度：~5秒/模型
- 质量：中高
- 部署：需要GPU服务器

**方案B：使用Stable Fast 3D**
- Hugging Face: https://huggingface.co/stabilityai/stable-fast-3d
- 特点：Stability AI官方，质量更高
- 速度：~10秒/模型
- 部署：需要强GPU

**方案C：使用第三方API（最简单）**
- Meshy.ai API: https://www.meshy.ai/
- Rodin API: https://hyperhuman.deemos.com/rodin
- 特点：按使用付费，无需自建服务器
- 成本：约$0.1-0.5/次生成

### 3.2 推荐实现方案：Meshy.ai API集成

**A. 后端API实现**：
```typescript
// backend-node/src/services/photo3DService.ts
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const MESHY_API_KEY = process.env.MESHY_API_KEY;
const MESHY_BASE_URL = 'https://api.meshy.ai/v2';

export class Photo3DService {
  // 步骤1：上传照片并创建3D生成任务
  async createTaskFromPhoto(imagePath: string, prompt: string) {
    const formData = new FormData();
    formData.append('image_file', fs.createReadStream(imagePath));
    formData.append('object_prompt', prompt); // e.g., "a realistic cat"
    formData.append('style_prompt', 'realistic, high quality, detailed fur');
    formData.append('enable_pbr', 'true'); // PBR材质
    
    const response = await axios.post(
      `${MESHY_BASE_URL}/image-to-3d`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${MESHY_API_KEY}`,
          ...formData.getHeaders()
        }
      }
    );
    
    return {
      taskId: response.data.result,
      status: 'pending'
    };
  }
  
  // 步骤2：查询任务状态
  async getTaskStatus(taskId: string) {
    const response = await axios.get(
      `${MESHY_BASE_URL}/image-to-3d/${taskId}`,
      {
        headers: {
          'Authorization': `Bearer ${MESHY_API_KEY}`
        }
      }
    );
    
    return {
      status: response.data.status, // PENDING, IN_PROGRESS, SUCCEEDED, FAILED
      progress: response.data.progress,
      modelUrl: response.data.model_urls?.glb,
      thumbnailUrl: response.data.thumbnail_url
    };
  }
  
  // 步骤3：下载生成的模型
  async downloadModel(modelUrl: string, savePath: string) {
    const response = await axios.get(modelUrl, {
      responseType: 'stream'
    });
    
    const writer = fs.createWriteStream(savePath);
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  }
}
```

**B. API路由**：
```typescript
// backend-node/src/routes/pets.ts
import { Photo3DService } from '../services/photo3DService';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const photo3DService = new Photo3DService();

// 上传照片生成3D模型
router.post('/pets/generate-from-photo', upload.single('photo'), async (req, res) => {
  try {
    const { species, description } = req.body;
    const photoPath = req.file!.path;
    
    // 创建任务
    const prompt = `a realistic ${species}, ${description}`;
    const task = await photo3DService.createTaskFromPhoto(photoPath, prompt);
    
    res.json({
      success: true,
      taskId: task.taskId,
      message: '3D模型生成中，请稍候...'
    });
  } catch (error) {
    res.status(500).json({ error: '生成失败' });
  }
});

// 查询生成状态
router.get('/pets/generation-status/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    const status = await photo3DService.getTaskStatus(taskId);
    
    if (status.status === 'SUCCEEDED') {
      // 下载模型到本地
      const modelPath = `frontend/public/models/generated/${taskId}.glb`;
      await photo3DService.downloadModel(status.modelUrl!, modelPath);
      
      res.json({
        success: true,
        status: 'completed',
        modelPath: `/models/generated/${taskId}.glb`,
        thumbnail: status.thumbnailUrl
      });
    } else {
      res.json({
        success: true,
        status: status.status.toLowerCase(),
        progress: status.progress
      });
    }
  } catch (error) {
    res.status(500).json({ error: '查询失败' });
  }
});
```

**C. 前端UI组件**：
```typescript
// frontend/src/components/PhotoUpload3D.tsx
import { useState } from 'react';
import axios from 'axios';

export default function PhotoUpload3D({ onModelGenerated }: { onModelGenerated: (url: string) => void }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [taskId, setTaskId] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };
  
  const handleUpload = async () => {
    if (!selectedFile) return;
    
    const formData = new FormData();
    formData.append('photo', selectedFile);
    formData.append('species', 'cat'); // 或从UI选择
    formData.append('description', 'fluffy, orange fur');
    
    try {
      setStatus('uploading');
      const response = await axios.post('/api/pets/generate-from-photo', formData);
      setTaskId(response.data.taskId);
      setStatus('processing');
      
      // 轮询状态
      pollStatus(response.data.taskId);
    } catch (error) {
      setStatus('error');
      console.error(error);
    }
  };
  
  const pollStatus = async (id: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`/api/pets/generation-status/${id}`);
        setProgress(response.data.progress || 0);
        
        if (response.data.status === 'completed') {
          clearInterval(interval);
          setStatus('completed');
          onModelGenerated(response.data.modelPath);
        } else if (response.data.status === 'failed') {
          clearInterval(interval);
          setStatus('error');
        }
      } catch (error) {
        clearInterval(interval);
        setStatus('error');
      }
    }, 3000); // 每3秒查询一次
  };
  
  return (
    <div style={{ padding: 16, border: '1px solid #ccc', borderRadius: 8 }}>
      <h3>📸 从照片生成3D宠物</h3>
      
      {/* 文件选择 */}
      <input 
        type="file" 
        accept="image/*"
        onChange={handleFileSelect}
        style={{ marginTop: 12 }}
      />
      
      {/* 预览 */}
      {preview && (
        <div style={{ marginTop: 12 }}>
          <img src={preview} alt="preview" style={{ maxWidth: 200, borderRadius: 8 }} />
        </div>
      )}
      
      {/* 上传按钮 */}
      <button 
        onClick={handleUpload}
        disabled={!selectedFile || status === 'processing'}
        style={{
          marginTop: 12,
          padding: '8px 16px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer'
        }}
      >
        {status === 'processing' ? '生成中...' : '生成3D模型'}
      </button>
      
      {/* 进度显示 */}
      {status === 'processing' && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 14, color: '#666' }}>
            生成进度: {progress}%
          </div>
          <div style={{
            width: '100%',
            height: 8,
            backgroundColor: '#eee',
            borderRadius: 4,
            marginTop: 8
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: '#4CAF50',
              borderRadius: 4,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      )}
      
      {/* 状态消息 */}
      {status === 'completed' && (
        <div style={{ marginTop: 12, color: '#4CAF50' }}>
          ✅ 3D模型生成完成！
        </div>
      )}
      {status === 'error' && (
        <div style={{ marginTop: 12, color: '#f44336' }}>
          ❌ 生成失败，请重试
        </div>
      )}
    </div>
  );
}
```

### 3.3 成本估算

**Meshy.ai定价**：
- 免费额度：200 credits/月
- 付费计划：$16/月（2000 credits）
- 每次生成：10 credits
- **成本**：约$0.08/次生成

**Rodin API定价**：
- Beta期免费
- 正式版：约$0.20/次

**自建TripoSR服务器（推荐大规模使用）**：
- GPU服务器：AWS g4dn.xlarge (~$0.526/小时)
- 或阿里云GPU：ecs.gn6i-c4g1 (~¥6/小时)
- 适合：>1000次/月

---

## 📦 完整实施步骤

### 第1周：真实模型集成
- [ ] 从Sketchfab下载3-5个高质量猫狗模型
- [ ] 创建模型配置文件和管理系统
- [ ] 更新ThreeSceneAdvanced支持真实模型加载
- [ ] 测试不同品种的模型切换

### 第2周：外观自定义
- [ ] 实现PetCustomizer类
- [ ] 开发自定义UI组件
- [ ] 添加材质动态调整功能
- [ ] 测试各种参数组合

### 第3-4周：照片生成功能
- [ ] 注册Meshy.ai账号并获取API密钥
- [ ] 实现后端Photo3DService
- [ ] 开发前端上传和预览UI
- [ ] 实现任务轮询和进度显示
- [ ] 测试完整流程

### 第5周：优化和部署
- [ ] 性能优化（模型压缩、纹理优化）
- [ ] 添加缓存机制
- [ ] 用户体验优化
- [ ] 文档更新

---

## 🔗 相关资源

### 3D模型资源
- Sketchfab: https://sketchfab.com/
- Poly Pizza: https://poly.pizza/
- Mixamo: https://www.mixamo.com/
- TurboSquid: https://www.turbosquid.com/
- CGTrader: https://www.cgtrader.com/

### AI生成3D
- Meshy.ai: https://www.meshy.ai/
- TripoSR: https://github.com/VAST-AI-Research/TripoSR
- Rodin: https://hyperhuman.deemos.com/rodin
- Stable Fast 3D: https://huggingface.co/stabilityai/stable-fast-3d

### 工具
- glTF Viewer: https://gltf-viewer.donmccurdy.com/
- glTF Transform: https://gltf-transform.donmccurdy.com/
- Blender (3D编辑): https://www.blender.org/

---

## 🎯 下一步行动

1. **立即开始**：下载2-3个真实猫狗模型进行测试
2. **本周完成**：集成真实模型加载系统
3. **两周内**：实现基础外观自定义
4. **一个月内**：完成照片生成3D功能原型

需要我现在开始实施第一阶段吗？

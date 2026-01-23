import { useEffect, useRef, useState, Suspense } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

interface Pet {
  id: number;
  name: string;
  species: 'cat' | 'dog';
  breed?: string;
  appearance?: string;
  persona?: {
    honesty: number;
    emotionality: number;
    extraversion: number;
    agreeableness: number;
    conscientiousness: number;
    openness: number;
  };
}

interface ThreeSceneProps {
  pet: Pet;
  actionText?: string;
}

// 动作类型定义
type AnimationAction =
  | 'idle'        // 待机
  | 'sit'         // 坐下
  | 'lie'         // 趴下
  | 'walk'        // 走路
  | 'run'         // 跑步
  | 'jump'        // 跳跃
  | 'wag_tail'    // 摇尾巴
  | 'stretch'     // 伸懒腰
  | 'shake'       // 抖动身体
  | 'roll'        // 打滚
  | 'beg'         // 乞食
  | 'play'        // 玩耍
  | 'sleep'       // 睡觉
  | 'eat'         // 吃东西
  | 'drink'       // 喝水
  | 'bark'        // 叫
  | 'meow'        // 喵
  | 'look_left'   // 向左看
  | 'look_right'  // 向右看
  | 'look_up'     // 向上看
  | 'look_down';  // 向下看

// 动作描述到动画类型的映射
const actionToAnimation: Record<string, AnimationAction> = {
  '伸懒腰': 'stretch',
  '趴下': 'lie',
  '坐下': 'sit',
  '站起来': 'idle',
  '走过来': 'walk',
  '跑过来': 'run',
  '跳': 'jump',
  '摇尾巴': 'wag_tail',
  '抖动': 'shake',
  '打滚': 'roll',
  '乞食': 'beg',
  '玩耍': 'play',
  '睡觉': 'sleep',
  '吃': 'eat',
  '喝': 'drink',
  '叫': 'bark',
  '喵': 'meow',
  '向左看': 'look_left',
  '向右看': 'look_right',
  '向上看': 'look_up',
  '向下看': 'look_down'
};

export default function ThreeScene({ pet, actionText }: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const [visibleAction, setVisibleAction] = useState('');
  const [currentAnimation, setCurrentAnimation] = useState<AnimationAction>('idle');
  const actionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 存储动画剪辑
  const clipsRef = useRef<THREE.AnimationClip[]>([]);

  // 解析动作文本并触发动画
  useEffect(() => {
    if (actionText) {
      setVisibleAction(actionText);

      // 解析动作文本，提取动画类型
      for (const [keyword, animation] of Object.entries(actionToAnimation)) {
        if (actionText.includes(keyword)) {
          playAnimation(animation);
          break;
        }
      }

      if (actionTimeoutRef.current) {
        clearTimeout(actionTimeoutRef.current);
      }
      actionTimeoutRef.current = setTimeout(() => {
        setVisibleAction('');
        playAnimation('idle'); // 回到待机状态
      }, 3000);
    }

    return () => {
      if (actionTimeoutRef.current) {
        clearTimeout(actionTimeoutRef.current);
      }
    };
  }, [actionText]);

  // 播放动画
  const playAnimation = (action: AnimationAction) => {
    if (!mixerRef.current) return;

    const clips = clipsRef.current;
    if (!clips || clips.length === 0) {
      // 如果没有动画数据，使用程序化动画
      playProceduralAnimation(action);
      return;
    }

    // 停止所有当前动画
    mixerRef.current.stopAllAction();

    // 查找并播放目标动画
    const targetClip = clips.find((clip: THREE.AnimationClip) =>
      clip.name.toLowerCase().includes(action)
    );

    if (targetClip) {
      const animAction = mixerRef.current.clipAction(targetClip);
      animAction.reset();
      animAction.setLoop(THREE.LoopRepeat, Infinity);
      animAction.clampWhenFinished = true;
      animAction.play();
      setCurrentAnimation(action);
    } else {
      // 如果没找到对应的动画剪辑，使用程序化动画
      playProceduralAnimation(action);
    }
  };

  // 程序化动画（当模型没有骨骼动画时使用）
  const playProceduralAnimation = (action: AnimationAction) => {
    if (!modelRef.current) return;

    const body = modelRef.current.getObjectByName('body') || modelRef.current;

    switch (action) {
      case 'sit':
        body.rotation.x = -0.3;
        body.position.y = -0.2;
        break;
      case 'lie':
        body.rotation.x = -1.2;
        body.position.y = -0.3;
        break;
      case 'stretch':
        // 伸懒腰动画通过时间戳实现
        animateStretch(body);
        break;
      case 'wag_tail':
        const tail = modelRef.current.getObjectByName('tail');
        if (tail) {
          const wag = () => {
            tail.rotation.y = Math.sin(Date.now() * 0.01) * 0.5;
            if (currentAnimation === 'wag_tail') {
              requestAnimationFrame(wag);
            }
          };
          wag();
        }
        break;
      // ... 其他动画
      default:
        // 回到默认姿态
        body.rotation.x = 0;
        body.position.y = 0;
    }

    setCurrentAnimation(action);
  };

  const animateStretch = (body: any) => {
    // 简化的伸懒腰动画
    let progress = 0;
    const animate = () => {
      progress += 0.02;
      if (progress <= 1) {
        body.rotation.x = Math.sin(progress * Math.PI) * 0.3;
        body.position.y = Math.sin(progress * Math.PI) * 0.1;
        requestAnimationFrame(animate);
      } else {
        body.rotation.x = 0;
        body.position.y = 0;
      }
    };
    animate();
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f4f8);

    const camera = new THREE.PerspectiveCamera(
      45,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0.5, 0);

    // 灯光系统
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.0);
    mainLight.position.set(5, 10, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -10;
    mainLight.shadow.camera.right = 10;
    mainLight.shadow.camera.top = 10;
    mainLight.shadow.camera.bottom = -10;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xffeedd, 0.4);
    fillLight.position.set(-3, 5, 3);
    scene.add(fillLight);

    // 地面
    const groundGeometry = new THREE.CircleGeometry(8, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8e8e8,
      roughness: 0.9
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 配置加载管理器来处理纹理
    const loadingManager = new THREE.LoadingManager(
      () => {
        console.log('✅ All resources loaded!');
      },
      (url, loaded, total) => {
        if (total > 0) {
          const percent = (loaded / total * 100).toFixed(0);
          console.log(`Loading ${url}: ${percent}%`);
        }
      },
      (url) => {
        console.error('❌ Error loading:', url);
      }
    );

    // 根据宠物类型选择加载器和纹理路径
    const isCat = pet.species === 'cat';
    const modelPath = isCat ? '/models/cat/source/Cat_LP3.obj' : '/models/dog.glb';

    // 定义纹理路径
    const textureUrls = isCat ? [
      '/models/cat/textures/Cat_Basecolor.png',
      '/models/cat/textures/Cat_LP2_lambert2SG_Roughness.png',
      '/models/cat/textures/Cat_NM.png'
    ] : [
      '/models/textures/gltf_embedded_0.png',
      '/models/textures/gltf_embedded_1.png',
      '/models/textures/gltf_embedded_2.png',
      '/models/textures/gltf_embedded_3@channels=R.png'
    ];

    console.log(`🐾 Loading ${isCat ? 'cat' : 'dog'} model from:`, modelPath);

    // 预加载所有纹理
    const textureLoader = new THREE.TextureLoader(loadingManager);
    console.log('🎨 Pre-loading textures...');

    const texturePromises = textureUrls.map((url, index) => {
      return new Promise<THREE.Texture>((resolve, reject) => {
        textureLoader.load(
          url,
          (texture: THREE.Texture) => {
            console.log(`✅ Texture ${index} loaded:`, url, `Size: ${texture.image.width}x${texture.image.height}`);
            resolve(texture);
          },
          undefined,
          (error) => {
            console.warn(`⚠️ Failed to load texture ${index}:`, url);
            reject(error);
          }
        );
      });
    });

    // 等待所有纹理加载完成后再加载模型
    Promise.all(texturePromises)
      .then((loadedTextures) => {
        console.log('🎨 All textures loaded! Now loading model...');

        // 配置纹理属性
        loadedTextures.forEach((texture, index) => {
          texture.colorSpace = index === 0 ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
          texture.anisotropy = 16;
          texture.flipY = !isCat; // OBJ纹理需要翻转，GLTF不需要
          texture.needsUpdate = true;
        });

        if (isCat) {
          // 使用 OBJLoader 加载猫模型
          const objLoader = new OBJLoader(loadingManager);
          objLoader.load(
            modelPath,
            (object: any) => {
              const model = object;
              model.scale.set(2, 2, 2);
              model.position.y = 0;
              model.castShadow = true;

              console.log('🎨 Applying textures to cat model...');

              let meshCount = 0;
              model.traverse((node: any) => {
                if (node instanceof THREE.Mesh) {
                  node.castShadow = true;
                  node.receiveShadow = true;

                  // 创建材质（猫模型只有3个纹理：颜色、粗糙度、法线）
                  const material = new THREE.MeshStandardMaterial({
                    map: loadedTextures[0],              // Basecolor
                    roughnessMap: loadedTextures[1],      // Roughness
                    normalMap: loadedTextures[2],         // Normal
                    roughness: 0.8,
                    metalness: 0.0,
                    side: THREE.DoubleSide
                  });

                  node.material = material;
                  meshCount++;
                  console.log(`  ✓ Applied material to mesh: ${node.name || 'unnamed'}`);
                }
              });

              console.log(`🎨 Applied materials to ${meshCount} meshes`);

              modelRef.current = model;
              scene.add(model);

              console.log('Cat model loaded successfully!');
              console.log('Mesh count:', model.children.length);

              // OBJ模型通常没有动画，使用占位符动画
              mixerRef.current = null;
              clipsRef.current = [];
            },
            (progress: any) => {
              console.log('Loading cat model:', (progress.loaded / 1024 / 1024).toFixed(2) + 'MB');
            },
            (error: any) => {
              console.error('Error loading cat model:', error);
              createPlaceholderModel(scene, pet);
            }
          );
        } else {
          // 使用 GLTFLoader 加载狗模型
          const loader = new GLTFLoader(loadingManager);

          // 设置 Draco 解码器
          const dracoLoader = new DRACOLoader();
          dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
          loader.setDRACOLoader(dracoLoader);

          loader.load(
            modelPath,
            (gltf: any) => {
              const model = gltf.scene;
              model.scale.set(2, 2, 2);
              model.position.y = 0;
              model.castShadow = true;

              console.log('🎨 Converting materials to standard PBR...');

              // 遍历模型，将所有材质转换为标准的 MeshStandardMaterial
              let meshCount = 0;
              model.traverse((node: any) => {
                if (node instanceof THREE.Mesh) {
                  node.castShadow = true;
                  node.receiveShadow = true;

                  const oldMaterial = node.material;

                  // 打印原始材质信息
                  console.log(`Mesh ${node.name || 'unnamed'}:`, {
                    type: oldMaterial.type,
                    hasMap: !!oldMaterial.map,
                    color: oldMaterial.color?.getHexString()
                  });

                  // 创建全新的标准PBR材质（完全替换旧材质）
                  const newMaterial = new THREE.MeshStandardMaterial({
                    map: loadedTextures[0],              // 主颜色贴图
                    roughnessMap: loadedTextures[1],      // 粗糙度贴图
                    normalMap: loadedTextures[2],         // 法线贴图
                    metalnessMap: loadedTextures[3],      // 金属度贴图
                    roughness: 0.7,
                    metalness: 0.3,
                    side: THREE.DoubleSide
                  });

                  // 保留原始材质的颜色（如果有）
                  if (oldMaterial.color) {
                    newMaterial.color.copy(oldMaterial.color);
                  }

                  // 替换材质
                  node.material = newMaterial;

                  console.log('  ✓ Created new PBR material with all textures');

                  meshCount++;
                }
              });

              console.log(`🎨 Converted materials for ${meshCount} meshes`);

              modelRef.current = model;
              scene.add(model);

              console.log('Dog model loaded successfully!');
              console.log('Animations:', gltf.animations?.length || 0);
              console.log('Mesh count:', model.children.length);

              // 设置动画混合器
              if (gltf.animations && gltf.animations.length > 0) {
                mixerRef.current = new THREE.AnimationMixer(model);
                clipsRef.current = gltf.animations;

                console.log('Available animations:', gltf.animations.map((a: any) => a.name));

                // 播放待机动画
                const idleClip = gltf.animations.find((clip: THREE.AnimationClip) =>
                  clip.name.toLowerCase().includes('idle') ||
                  clip.name.toLowerCase().includes('stand') ||
                  clip.name.toLowerCase().includes('waiting')
                );

                if (idleClip) {
                  const action = mixerRef.current.clipAction(idleClip);
                  action.play();
                  console.log('Playing idle animation:', idleClip.name);
                } else {
                  // 如果没有待机动画，播放第一个动画
                  if (gltf.animations.length > 0) {
                    const action = mixerRef.current.clipAction(gltf.animations[0]);
                    action.play();
                    console.log('Playing first animation:', gltf.animations[0].name);
                  }
                }
              }
            },
            (progress: any) => {
              if (progress.lengthComputable) {
                const percent = (progress.loaded / progress.total * 100).toFixed(1);
                console.log('Loading model:', percent + '%');
              } else {
                console.log('Loading model:', (progress.loaded / 1024 / 1024).toFixed(2) + 'MB');
              }
            },
            (error: any) => {
              console.error('Error loading dog model:', error);
              console.warn('Falling back to placeholder model');
              createPlaceholderModel(scene, pet);
            }
          );
        }
      })
      .catch((error) => {
        console.error('❌ Failed to load textures:', error);
        console.warn('Falling back to placeholder model');
        createPlaceholderModel(scene, pet);
      });

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const delta = clock.getDelta();

      // 更新动画混合器
      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }

      renderer.render(scene, camera);
    }

    animate();

    const onResize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
      }
    };
  }, [pet]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载3D模型中...</div>}>
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            display: 'block'
          }}
        />
      </Suspense>

      {/* 动作气泡 */}
      {visibleAction && (
        <div
          style={{
            position: 'absolute',
            top: '8%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            padding: '14px 24px',
            borderRadius: 24,
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
            maxWidth: '85%',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: 16,
            color: '#2d3748',
            animation: 'floatUp 0.5s ease-out, pulse 2s ease-in-out infinite',
            pointerEvents: 'none',
            border: '2px solid #e2e8f0',
            fontWeight: 500
          }}
        >
          <style>
            {`
              @keyframes floatUp {
                from {
                  opacity: 0;
                  transform: translateX(-50%) translateY(15px);
                }
                to {
                  opacity: 1;
                  transform: translateX(-50%) translateY(0);
                }
              }
              @keyframes pulse {
                0%, 100% {
                  transform: translateX(-50%) scale(1);
                  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
                }
                50% {
                  transform: translateX(-50%) scale(1.02);
                  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
                }
              }
            `}
          </style>
          {visibleAction}
        </div>
      )}

      {/* 当前动画状态显示（调试用） */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: 8,
        fontSize: 12,
        fontFamily: 'monospace'
      }}>
        动画: {currentAnimation}
      </div>
    </div>
  );
}

// 创建占位符模型（当真实模型加载失败时使用）
function createPlaceholderModel(scene: THREE.Scene, pet: Pet) {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: pet.species === 'cat' ? 0x808080 : 0xd2b48c,
    roughness: 0.8
  });

  // 简单的占位符几何体
  const bodyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.position.y = 0.5;
  body.name = 'body';
  body.castShadow = true;
  group.add(body);

  const headGeometry = new THREE.SphereGeometry(0.3, 32, 32);
  const head = new THREE.Mesh(headGeometry, material);
  head.position.set(0, 1, 0.4);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  scene.add(group);
}

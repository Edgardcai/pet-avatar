import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  generateFurTexture,
  generateEyeTexture,
  generateNoseTexture,
  generateTongueTexture,
  generateGroundTexture,
  getEyeColorCode
} from '../utils/textureGenerator';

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

export default function ThreeScene({ pet, actionText }: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petRef = useRef<THREE.Group | null>(null);
  const [visibleAction, setVisibleAction] = useState('');
  const actionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 显示动作文字
  useEffect(() => {
    if (actionText) {
      setVisibleAction(actionText);
      if (actionTimeoutRef.current) {
        clearTimeout(actionTimeoutRef.current);
      }
      actionTimeoutRef.current = setTimeout(() => {
        setVisibleAction('');
      }, 3000);
    }
    return () => {
      if (actionTimeoutRef.current) {
        clearTimeout(actionTimeoutRef.current);
      }
    };
  }, [actionText]);

  useEffect(() => {
    const canvas = canvasRef.current!;

    // ���建渲染器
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

    // 相机
    const camera = new THREE.PerspectiveCamera(
      45,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0.5, 0);

    // 环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // 主光源
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.0);
    mainLight.position.set(5, 10, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    // 补光
    const fillLight = new THREE.DirectionalLight(0xffeedd, 0.4);
    fillLight.position.set(-3, 5, 3);
    scene.add(fillLight);

    // 轮廓光
    const rimLight = new THREE.DirectionalLight(0xaaccff, 0.3);
    rimLight.position.set(0, 5, -5);
    scene.add(rimLight);

    // 创建地面
    const groundTexture = generateGroundTexture();
    const groundGeometry = new THREE.PlaneGeometry(10, 10);
    const groundMaterial = new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 0.9,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 创建真实纹理的宠物模型
    petRef.current = createRealisticPetModel(pet);
    scene.add(petRef.current);

    const clock = new THREE.Clock();
    let blinkTimer = 0;
    let isBlinking = false;
    let breathePhase = 0;

    function animate() {
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();
      const delta = clock.getDelta();

      if (petRef.current) {
        const emotionality = pet.persona?.emotionality || 0.5;
        const extraversion = pet.persona?.extraversion || 0.5;
        const openness = pet.persona?.openness || 0.5;

        // 呼吸效果
        breathePhase += delta * (1.2 + emotionality * 0.5);
        const breatheAmount = 0.01 + emotionality * 0.015;
        petRef.current.position.y = Math.sin(breathePhase) * breatheAmount;

        // 身体轻微晃动
        petRef.current.rotation.z = Math.sin(t * 0.3) * 0.008;

        // 更新动画
        updatePetAnimation(petRef.current, pet.species, t, {
          emotionality,
          extraversion,
          openness
        });

        // 眨眼动画
        blinkTimer += delta;
        if (!isBlinking && blinkTimer > 3 + Math.random() * 5) {
          isBlinking = true;
          blinkTimer = 0;

          const leftEye = petRef.current.getObjectByName('leftEye');
          const rightEye = petRef.current.getObjectByName('rightEye');

          if (leftEye) leftEye.scale.y = 0.1;
          if (rightEye) rightEye.scale.y = 0.1;

          setTimeout(() => {
            if (leftEye) leftEye.scale.y = 1;
            if (rightEye) rightEye.scale.y = 1;
            isBlinking = false;
          }, 150);
        }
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
      if (petRef.current) {
        petRef.current.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (obj.material instanceof THREE.Material) {
              obj.material.dispose();
            }
          }
        });
      }
    };
  }, [pet]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          background: 'linear-gradient(to bottom, #e8f4f8, #f0f0f0)'
        }}
      />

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
    </div>
  );
}

// 更新宠物动画
function updatePetAnimation(
  petGroup: THREE.Group,
  species: 'cat' | 'dog',
  time: number,
  persona: { emotionality: number; extraversion: number; openness: number }
) {
  const head = petGroup.getObjectByName('head');
  const tail = petGroup.getObjectByName('tail');
  const leftEar = petGroup.getObjectByName('leftEar');
  const rightEar = petGroup.getObjectByName('rightEar');

  // 头部自然转动
  if (head) {
    head.rotation.y = Math.sin(time * 0.25) * 0.12 * (1 + persona.openness * 0.5);
    head.rotation.x = Math.sin(time * 0.35) * 0.04;
  }

  // 耳朵动作
  if (leftEar && rightEar) {
    const earActivity = persona.emotionality * 0.08;
    leftEar.rotation.z = Math.sin(time * 1.8) * 0.06 + earActivity;
    rightEar.rotation.z = -Math.sin(time * 1.9) * 0.06 + earActivity;
  }

  // 尾巴摆动
  if (tail) {
    let wagSpeed, wagAmount;
    if (species === 'cat') {
      wagSpeed = 0.8 + persona.emotionality * 0.5;
      wagAmount = 0.15;
    } else {
      wagSpeed = 2.5 + persona.extraversion * 3;
      wagAmount = 0.35;
    }
    tail.rotation.y = Math.sin(time * wagSpeed) * wagAmount;
  }
}

// 创建真实的宠物模型
function createRealisticPetModel(pet: Pet): THREE.Group {
  const group = new THREE.Group();

  const bodyColor = getPetColor(pet);
  const furTexture = generateFurTexture(bodyColor, 'medium');
  const furMaterial = new THREE.MeshStandardMaterial({
    map: furTexture,
    roughness: 0.85,
    metalness: 0.0,
    bumpScale: 0.02
  });

  if (pet.species === 'cat') {
    createRealisticCatModel(group, furMaterial, pet);
  } else {
    createRealisticDogModel(group, furMaterial, pet);
  }

  return group;
}

// 创建真实的猫咪模型
function createRealisticCatModel(
  group: THREE.Group,
  material: THREE.Material,
  pet: Pet
) {
  // 身体 - 使用多个几何体组合
  const bodyGeometry = new THREE.SphereGeometry(0.42, 64, 64);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.82, 1.25);
  body.position.y = 0.48;
  body.name = 'body';
  body.castShadow = true;
  group.add(body);

  // 头部
  const headGeometry = new THREE.SphereGeometry(0.3, 64, 64);
  const head = new THREE.Mesh(headGeometry, material);
  head.scale.set(1, 0.88, 0.92);
  head.position.set(0, 0.9, 0.32);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  // 耳朵 - 三角形
  const earGeometry = new THREE.ConeGeometry(0.085, 0.2, 4);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.17, 1.22, 0.32);
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.17, 1.22, 0.32);
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 内耳
  const innerEarMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb6c1,
    roughness: 0.95
  });
  const innerEarGeometry = new THREE.ConeGeometry(0.045, 0.11, 4);
  const leftInnerEar = new THREE.Mesh(innerEarGeometry, innerEarMaterial);
  leftInnerEar.position.set(-0.17, 1.2, 0.35);
  group.add(leftInnerEar);

  const rightInnerEar = new THREE.Mesh(innerEarGeometry, innerEarMaterial);
  rightInnerEar.position.set(0.17, 1.2, 0.35);
  group.add(rightInnerEar);

  // 眼睛 - 使用纹理
  const eyeColor = getEyeColorCode(getPetColor(pet));
  const eyeTexture = generateEyeTexture(eyeColor, 'cat');
  const eyeGeometry = new THREE.CircleGeometry(0.065, 32);
  const eyeMaterial = new THREE.MeshBasicMaterial({
    map: eyeTexture,
    transparent: true
  });

  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.11, 0.93, 0.65);
  leftEye.name = 'leftEye';
  leftEye.castShadow = true;
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.11, 0.93, 0.65);
  rightEye.name = 'rightEye';
  rightEye.castShadow = true;
  group.add(rightEye);

  // 鼻子 - 使用纹理
  const noseTexture = generateNoseTexture(true);
  const noseGeometry = new THREE.CircleGeometry(0.022, 32);
  const noseMaterial = new THREE.MeshStandardMaterial({
    map: noseTexture,
    transparent: true
  });
  const nose = new THREE.Mesh(noseGeometry, noseMaterial);
  nose.position.set(0, 0.86, 0.65);
  nose.rotation.x = -0.3;
  group.add(nose);

  // 嘴巴
  const mouthGeometry = new THREE.TorusGeometry(0.025, 0.006, 8, 16, Math.PI);
  const mouthMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.9
  });
  const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
  mouth.position.set(0, 0.83, 0.64);
  mouth.rotation.x = Math.PI;
  group.add(mouth);

  // 胡须
  const whiskerMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.6,
    transparent: true,
    opacity: 0.7
  });

  const leftWhiskers = [
    { pos: [-0.22, 0.86, 0.58], rot: [0, 0.25, 0] },
    { pos: [-0.24, 0.84, 0.56], rot: [0, 0.35, 0.1] },
    { pos: [-0.23, 0.88, 0.56], rot: [0, 0.15, -0.1] }
  ];

  const rightWhiskers = [
    { pos: [0.22, 0.86, 0.58], rot: [0, -0.25, 0] },
    { pos: [0.24, 0.84, 0.56], rot: [0, -0.35, 0.1] },
    { pos: [0.23, 0.88, 0.56], rot: [0, -0.15, -0.1] }
  ];

  [...leftWhiskers, ...rightWhiskers].forEach((w) => {
    const whiskerGeometry = new THREE.CylinderGeometry(0.002, 0.002, 0.14, 8);
    const whisker = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
    whisker.position.set(w.pos[0], w.pos[1], w.pos[2]);
    whisker.rotation.set(w.rot[0], w.rot[1], w.rot[2]);
    group.add(whisker);
  });

  // 尾巴 - 曲线
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.52, -0.5),
    new THREE.Vector3(0, 0.6, -0.8),
    new THREE.Vector3(0, 0.75, -1.05)
  ]);
  const tailGeometry = new THREE.TubeGeometry(tailCurve, 32, 0.042, 12, false);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);

  // 项圈和铃铛（可选）
  if (pet.persona?.openness && pet.persona.openness > 0.6) {
    const collarGeometry = new THREE.TorusGeometry(0.18, 0.022, 16, 32);
    const collarMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      roughness: 0.6
    });
    const collar = new THREE.Mesh(collarGeometry, collarMaterial);
    collar.position.set(0, 0.72, 0.18);
    collar.rotation.x = Math.PI / 2;
    group.add(collar);

    const bellGeometry = new THREE.SphereGeometry(0.032, 16, 16);
    const bellMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.3
    });
    const bell = new THREE.Mesh(bellGeometry, bellMaterial);
    bell.position.set(0, 0.69, 0.35);
    group.add(bell);
  }
}

// 创建真实的狗狗模型
function createRealisticDogModel(
  group: THREE.Group,
  material: THREE.Material,
  pet: Pet
) {
  // 身体
  const bodyGeometry = new THREE.SphereGeometry(0.48, 64, 64);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.88, 1.32);
  body.position.y = 0.58;
  body.name = 'body';
  body.castShadow = true;
  group.add(body);

  // 头部
  const headGeometry = new THREE.SphereGeometry(0.36, 64, 64);
  const head = new THREE.Mesh(headGeometry, material);
  head.scale.set(1, 0.93, 0.98);
  head.position.set(0, 1.05, 0.52);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  // 口鼻部
  const snoutGeometry = new THREE.SphereGeometry(0.15, 32, 32);
  const snoutMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a574,
    roughness: 0.9
  });
  const snout = new THREE.Mesh(snoutGeometry, snoutMaterial);
  snout.position.set(0, 0.93, 0.85);
  snout.scale.set(0.82, 0.73, 0.68);
  group.add(snout);

  // 鼻子 - 使用纹理
  const noseTexture = generateNoseTexture(false);
  const noseGeometry = new THREE.CircleGeometry(0.032, 32);
  const noseMaterial = new THREE.MeshStandardMaterial({
    map: noseTexture,
    transparent: true
  });
  const nose = new THREE.Mesh(noseGeometry, noseMaterial);
  nose.position.set(0, 0.96, 0.98);
  nose.rotation.x = -0.3;
  group.add(nose);

  // 耳朵 - 下垂式
  const earGeometry = new THREE.BoxGeometry(0.11, 0.38, 0.05);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.3, 1.15, 0.32);
  leftEar.rotation.z = 0.4;
  leftEar.rotation.x = -0.15;
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.3, 1.15, 0.32);
  rightEar.rotation.z = -0.4;
  rightEar.rotation.x = -0.15;
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 眼睛 - 使用纹理
  const eyeColor = getEyeColorCode(getPetColor(pet));
  const eyeTexture = generateEyeTexture(eyeColor, 'dog');
  const eyeGeometry = new THREE.CircleGeometry(0.07, 32);
  const eyeMaterial = new THREE.MeshBasicMaterial({
    map: eyeTexture,
    transparent: true
  });

  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.14, 1.1, 0.84);
  leftEye.name = 'leftEye';
  leftEye.castShadow = true;
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.14, 1.1, 0.84);
  rightEye.name = 'rightEye';
  rightEye.castShadow = true;
  group.add(rightEye);

  // 眉毛
  const browGeometry = new THREE.BoxGeometry(0.07, 0.015, 0.015);
  const browMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a2718,
    roughness: 0.85
  });
  const leftBrow = new THREE.Mesh(browGeometry, browMaterial);
  leftBrow.position.set(-0.14, 1.18, 0.78);
  group.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeometry, browMaterial);
  rightBrow.position.set(0.14, 1.18, 0.78);
  group.add(rightBrow);

  // 嘴巴
  const mouthGeometry = new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI);
  const mouthMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.85
  });
  const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
  mouth.position.set(0, 0.9, 0.84);
  mouth.rotation.x = Math.PI;
  group.add(mouth);

  // 舌头（友好狗狗）
  if (pet.persona?.agreeableness && pet.persona.agreeableness > 0.6) {
    const tongueTexture = generateTongueTexture();
    const tongueGeometry = new THREE.SphereGeometry(0.035, 16, 16);
    const tongueMaterial = new THREE.MeshStandardMaterial({
      map: tongueTexture,
      transparent: true
    });
    const tongue = new THREE.Mesh(tongueGeometry, tongueMaterial);
    tongue.position.set(0, 0.86, 0.84);
    tongue.scale.set(0.75, 0.55, 0.35);
    group.add(tongue);
  }

  // 尾巴
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.65, -0.6),
    new THREE.Vector3(0, 0.78, -0.95),
    new THREE.Vector3(0, 0.92, -1.25)
  ]);
  const tailGeometry = new THREE.TubeGeometry(tailCurve, 32, 0.055, 12, false);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);

  // 腿
  const legGeometry = new THREE.CylinderGeometry(0.065, 0.055, 0.42, 16);
  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a574,
    roughness: 0.9
  });

  const legPositions = [
    [-0.2, 0.21, 0.23],
    [0.2, 0.21, 0.23],
    [-0.2, 0.21, -0.23],
    [0.2, 0.21, -0.23]
  ];

  legPositions.forEach((pos) => {
    const leg = new THREE.Mesh(legGeometry, legMaterial);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    group.add(leg);

    // 爪子
    const pawGeometry = new THREE.SphereGeometry(0.055, 16, 16);
    const pawMaterial = new THREE.MeshStandardMaterial({
      color: 0x3a2718,
      roughness: 0.95
    });
    const paw = new THREE.Mesh(pawGeometry, pawMaterial);
    paw.position.set(pos[0], 0, pos[2]);
    paw.scale.set(1, 0.45, 1.15);
    group.add(paw);
  });

  // 项圈
  const collarGeometry = new THREE.TorusGeometry(0.23, 0.025, 16, 32);
  const collarMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a90e2,
    roughness: 0.6
  });
  const collar = new THREE.Mesh(collarGeometry, collarMaterial);
  collar.position.set(0, 0.86, 0.23);
  collar.rotation.x = Math.PI / 2;
  group.add(collar);
}

// 获取宠物颜色
function getPetColor(pet: Pet): number {
  if (pet.appearance) {
    const desc = pet.appearance.toLowerCase();
    if (desc.includes('黑')) return 0x2d2d2d;
    if (desc.includes('白')) return 0xfafafa;
    if (desc.includes('棕') || desc.includes('褐')) return 0x8b4513;
    if (desc.includes('黄') || desc.includes('金')) return 0xdaa520;
    if (desc.includes('灰')) return 0x808080;
    if (desc.includes('橙') || desc.includes('橘')) return 0xff8c00;
  }

  const emotionality = pet.persona?.emotionality || 0.5;
  const openness = pet.persona?.openness || 0.5;

  if (emotionality > 0.7) {
    return 0xf4a460;
  } else if (openness > 0.7) {
    return 0x9370db;
  } else {
    return pet.species === 'cat' ? 0x808080 : 0xd2b48c;
  }
}

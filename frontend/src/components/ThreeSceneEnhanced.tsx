import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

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
  actionText?: string; // 动作描述文本，如 "*慵懒地抬头看了一眼*"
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

      // 3秒后隐藏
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
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();

    // 相机设置
    const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 1.8, 4.5);
    camera.lookAt(0, 0.5, 0);

    // 环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // 主方向光（太阳光）
    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(5, 8, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -5;
    mainLight.shadow.camera.right = 5;
    mainLight.shadow.camera.top = 5;
    mainLight.shadow.camera.bottom = -5;
    scene.add(mainLight);

    // 补光（从侧面）
    const fillLight = new THREE.DirectionalLight(0xffeedd, 0.3);
    fillLight.position.set(-3, 4, 3);
    scene.add(fillLight);

    // 创建地面（更自然的材质）
    const groundGeometry = new THREE.CircleGeometry(8, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0f0f0,
      roughness: 0.9,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 创建宠物模型
    petRef.current = createDetailedPetModel(pet);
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

        // 呼吸效果（更自然）
        breathePhase += delta * (1.5 + emotionality);
        const breatheAmount = 0.015 + emotionality * 0.02;
        petRef.current.position.y = Math.sin(breathePhase) * breatheAmount;

        // 身体轻微晃动
        petRef.current.rotation.z = Math.sin(t * 0.5) * 0.01;

        // 更新各个部位的动画
        updatePetAnimation(petRef.current, pet.species, t, {
          emotionality,
          extraversion,
          openness
        });

        // 眨眼动画
        blinkTimer += delta;
        if (!isBlinking && blinkTimer > 3 + Math.random() * 4) {
          isBlinking = true;
          blinkTimer = 0;

          // 眨眼过程：闭眼 -> 开眼
          setTimeout(() => {
            const leftEye = petRef.current?.getObjectByName('leftEye');
            const rightEye = petRef.current?.getObjectByName('rightEye');
            if (leftEye) leftEye.scale.y = 0.1;
            if (rightEye) rightEye.scale.y = 0.1;

            setTimeout(() => {
              if (leftEye) leftEye.scale.y = 1;
              if (rightEye) rightEye.scale.y = 1;
              isBlinking = false;
            }, 150);
          }, 0);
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
          display: 'block'
        }}
      />

      {/* 动作气泡 */}
      {visibleAction && (
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          padding: '12px 20px',
          borderRadius: 20,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          maxWidth: '80%',
          fontFamily: 'Arial, sans-serif',
          fontSize: 15,
          color: '#374151',
          animation: 'floatUp 0.5s ease-out',
          pointerEvents: 'none',
          border: '2px solid #e5e7eb'
        }}>
          <style>
            {`
              @keyframes floatUp {
                from {
                  opacity: 0;
                  transform: translateX(-50%) translateY(10px);
                }
                to {
                  opacity: 1;
                  transform: translateX(-50%) translateY(0);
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

  // 头部自然转动（好奇性高的宠物转得更频繁）
  if (head) {
    head.rotation.y = Math.sin(time * 0.3) * 0.15 * (1 + persona.openness);
    head.rotation.x = Math.sin(time * 0.4) * 0.05;
  }

  // 耳朵动作（情感度高的更活跃）
  if (leftEar && rightEar) {
    const earActivity = persona.emotionality * 0.1;
    leftEar.rotation.z = Math.sin(time * 2) * 0.08 + earActivity;
    rightEar.rotation.z = -Math.sin(time * 2.1) * 0.08 + earActivity;
  }

  // 尾巴摆动
  if (tail) {
    let wagSpeed, wagAmount;
    if (species === 'cat') {
      // 猫咪：缓慢优雅的尾巴摆动
      wagSpeed = 1 + persona.emotionality;
      wagAmount = 0.2;
    } else {
      // 狗狗：外向性高的摆动更快
      wagSpeed = 3 + persona.extraversion * 4;
      wagAmount = 0.4;
    }
    tail.rotation.y = Math.sin(time * wagSpeed) * wagAmount;
  }
}

// 创建精细的宠物模型
function createDetailedPetModel(pet: Pet): THREE.Group {
  const group = new THREE.Group();

  const bodyColor = getPetColor(pet);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.8,
    metalness: 0.0
  });

  if (pet.species === 'cat') {
    createDetailedCatModel(group, bodyMaterial, pet);
  } else {
    createDetailedDogModel(group, bodyMaterial, pet);
  }

  return group;
}

// 创建精细的猫咪模型
function createDetailedCatModel(group: THREE.Group, material: THREE.Material, pet: Pet) {
  // 身体 - 使用椭圆体，更流畅
  const bodyGeometry = new THREE.SphereGeometry(0.45, 32, 32);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.85, 1.3);
  body.position.y = 0.5;
  body.name = 'body';
  body.castShadow = true;
  group.add(body);

  // 头部 - 稍微扁平
  const headGeometry = new THREE.SphereGeometry(0.32, 32, 32);
  const head = new THREE.Mesh(headGeometry, material);
  head.scale.set(1, 0.9, 0.95);
  head.position.set(0, 0.95, 0.35);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  // 耳朵 - 三角形更尖锐
  const earGeometry = new THREE.ConeGeometry(0.09, 0.22, 4);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.18, 1.28, 0.35);
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.18, 1.28, 0.35);
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 内耳（粉色）
  const innerEarMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb6c1,
    roughness: 0.9
  });
  const innerEarGeometry = new THREE.ConeGeometry(0.05, 0.12, 4);
  const leftInnerEar = new THREE.Mesh(innerEarGeometry, innerEarMaterial);
  leftInnerEar.position.set(-0.18, 1.25, 0.38);
  group.add(leftInnerEar);

  const rightInnerEar = new THREE.Mesh(innerEarGeometry, innerEarMaterial);
  rightInnerEar.position.set(0.18, 1.25, 0.38);
  group.add(rightInnerEar);

  // 眼睛 - 更大更可爱
  const eyeWhiteGeometry = new THREE.SphereGeometry(0.06, 16, 16);
  const eyeWhiteMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
  leftEyeWhite.position.set(-0.12, 0.98, 0.68);
  group.add(leftEyeWhite);

  const rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
  rightEyeWhite.position.set(0.12, 0.98, 0.68);
  group.add(rightEyeWhite);

  // 瞳孔（猫咪特征）
  const pupilGeometry = new THREE.SphereGeometry(0.03, 16, 16);
  const pupilMaterial = new THREE.MeshStandardMaterial({
    color: 0x2d5016,
    roughness: 0.3
  });
  const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
  leftPupil.position.set(-0.12, 0.98, 0.72);
  leftPupil.name = 'leftEye';
  group.add(leftPupil);

  const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
  rightPupil.position.set(0.12, 0.98, 0.72);
  rightPupil.name = 'rightEye';
  group.add(rightPupil);

  // 鼻子 - 小巧粉色
  const noseGeometry = new THREE.SphereGeometry(0.025, 16, 16);
  const noseMaterial = new THREE.MeshStandardMaterial({
    color: 0xffb6c1,
    roughness: 0.9
  });
  const nose = new THREE.Mesh(noseGeometry, noseMaterial);
  nose.position.set(0, 0.9, 0.68);
  nose.scale.set(1.2, 0.8, 0.8);
  group.add(nose);

  // 嘴巴
  const mouthGeometry = new THREE.TorusGeometry(0.03, 0.008, 8, 16, Math.PI);
  const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3728 });
  const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
  mouth.position.set(0, 0.87, 0.67);
  mouth.rotation.x = Math.PI;
  group.add(mouth);

  // 胡须
  const whiskerMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.5
  });

  const leftWhiskers = [
    { pos: [-0.25, 0.9, 0.6], rot: [0, 0.3, 0] },
    { pos: [-0.27, 0.88, 0.58], rot: [0, 0.4, 0.1] },
    { pos: [-0.26, 0.92, 0.58], rot: [0, 0.2, -0.1] }
  ];

  const rightWhiskers = [
    { pos: [0.25, 0.9, 0.6], rot: [0, -0.3, 0] },
    { pos: [0.27, 0.88, 0.58], rot: [0, -0.4, 0.1] },
    { pos: [0.26, 0.92, 0.58], rot: [0, -0.2, -0.1] }
  ];

  [...leftWhiskers, ...rightWhiskers].forEach(w => {
    const whiskerGeometry = new THREE.CylinderGeometry(0.003, 0.003, 0.15, 8);
    const whisker = new THREE.Mesh(whiskerGeometry, whiskerMaterial);
    whisker.position.set(w.pos[0], w.pos[1], w.pos[2]);
    whisker.rotation.set(w.rot[0], w.rot[1], w.rot[2]);
    group.add(whisker);
  });

  // 尾巴 - 长而优雅
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.55, -0.55),
    new THREE.Vector3(0, 0.65, -0.85),
    new THREE.Vector3(0, 0.8, -1.1)
  ]);
  const tailGeometry = new THREE.TubeGeometry(tailCurve, 20, 0.045, 8, false);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);

  // 脖子装饰（可选项）
  if (pet.persona?.openness && pet.persona.openness > 0.6) {
    const collarGeometry = new THREE.TorusGeometry(0.2, 0.025, 8, 32);
    const collarMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      roughness: 0.6
    });
    const collar = new THREE.Mesh(collarGeometry, collarMaterial);
    collar.position.set(0, 0.75, 0.2);
    collar.rotation.x = Math.PI / 2;
    group.add(collar);

    // 铃铛
    const bellGeometry = new THREE.SphereGeometry(0.035, 16, 16);
    const bellMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.8,
      roughness: 0.2
    });
    const bell = new THREE.Mesh(bellGeometry, bellMaterial);
    bell.position.set(0, 0.72, 0.38);
    group.add(bell);
  }
}

// 创建精细的狗狗模型
function createDetailedDogModel(group: THREE.Group, material: THREE.Material, pet: Pet) {
  // 身体
  const bodyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.9, 1.35);
  body.position.y = 0.6;
  body.name = 'body';
  body.castShadow = true;
  group.add(body);

  // 头部
  const headGeometry = new THREE.SphereGeometry(0.38, 32, 32);
  const head = new THREE.Mesh(headGeometry, material);
  head.scale.set(1, 0.95, 1);
  head.position.set(0, 1.1, 0.55);
  head.name = 'head';
  head.castShadow = true;
  group.add(head);

  // 口鼻部 - 更突出
  const snoutGeometry = new THREE.SphereGeometry(0.16, 32, 32);
  const snoutMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a574,
    roughness: 0.9
  });
  const snout = new THREE.Mesh(snoutGeometry, snoutMaterial);
  snout.position.set(0, 0.98, 0.88);
  snout.scale.set(0.85, 0.75, 0.7);
  group.add(snout);

  // 鼻子
  const noseGeometry = new THREE.SphereGeometry(0.035, 16, 16);
  const noseMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.3
  });
  const nose = new THREE.Mesh(noseGeometry, noseMaterial);
  nose.position.set(0, 1.02, 1.02);
  group.add(nose);

  // 耳朵 - 下垂式
  const earGeometry = new THREE.BoxGeometry(0.12, 0.4, 0.06);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.32, 1.2, 0.35);
  leftEar.rotation.z = 0.4;
  leftEar.rotation.x = -0.2;
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.32, 1.2, 0.35);
  rightEar.rotation.z = -0.4;
  rightEar.rotation.x = -0.2;
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 眼睛
  const eyeGeometry = new THREE.SphereGeometry(0.065, 16, 16);
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d2314,
    roughness: 0.4
  });
  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.15, 1.15, 0.88);
  leftEye.name = 'leftEye';
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.15, 1.15, 0.88);
  rightEye.name = 'rightEye';
  group.add(rightEye);

  // 眉毛（表情）
  const browGeometry = new THREE.BoxGeometry(0.08, 0.02, 0.02);
  const browMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.8
  });
  const leftBrow = new THREE.Mesh(browGeometry, browMaterial);
  leftBrow.position.set(-0.15, 1.24, 0.82);
  group.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeometry, browMaterial);
  rightBrow.position.set(0.15, 1.24, 0.82);
  group.add(rightBrow);

  // 嘴巴
  const mouthGeometry = new THREE.TorusGeometry(0.04, 0.01, 8, 16, Math.PI);
  const mouthMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.8
  });
  const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
  mouth.position.set(0, 0.95, 0.88);
  mouth.rotation.x = Math.PI;
  group.add(mouth);

  // 舌头（友好狗狗）
  if (pet.persona?.agreeableness && pet.persona.agreeableness > 0.6) {
    const tongueGeometry = new THREE.SphereGeometry(0.04, 16, 16);
    const tongueMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      roughness: 0.9
    });
    const tongue = new THREE.Mesh(tongueGeometry, tongueMaterial);
    tongue.position.set(0, 0.9, 0.88);
    tongue.scale.set(0.8, 0.6, 0.4);
    group.add(tongue);
  }

  // 尾巴 - 毛茸茸
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.7, -0.65),
    new THREE.Vector3(0, 0.85, -1.0),
    new THREE.Vector3(0, 1.0, -1.3)
  ]);
  const tailGeometry = new THREE.TubeGeometry(tailCurve, 20, 0.06, 8, false);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);

  // 腿
  const legGeometry = new THREE.CylinderGeometry(0.07, 0.06, 0.45, 16);
  const legMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a574,
    roughness: 0.9
  });

  const legPositions = [
    [-0.22, 0.22, 0.25],
    [0.22, 0.22, 0.25],
    [-0.22, 0.22, -0.25],
    [0.22, 0.22, -0.25]
  ];

  legPositions.forEach((pos, i) => {
    const leg = new THREE.Mesh(legGeometry, legMaterial);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    leg.name = `leg${i}`;
    group.add(leg);

    // 爪子
    const pawGeometry = new THREE.SphereGeometry(0.06, 16, 16);
    const pawMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a3728,
      roughness: 0.9
    });
    const paw = new THREE.Mesh(pawGeometry, pawMaterial);
    paw.position.set(pos[0], 0, pos[2]);
    paw.scale.set(1, 0.5, 1.2);
    group.add(paw);
  });

  // 项圈
  const collarGeometry = new THREE.TorusGeometry(0.25, 0.03, 8, 32);
  const collarMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a90e2,
    roughness: 0.6
  });
  const collar = new THREE.Mesh(collarGeometry, collarMaterial);
  collar.position.set(0, 0.88, 0.25);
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

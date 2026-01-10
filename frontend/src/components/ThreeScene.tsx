import { useEffect, useRef } from 'react';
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
}

export default function ThreeScene({ pet }: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f3f4f6');

    // 相机设置
    const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 1.5, 4);
    camera.lookAt(0, 0.5, 0);

    // 灯光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // 创建地面
    const groundGeometry = new THREE.PlaneGeometry(10, 10);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 创建网格辅助线
    const gridHelper = new THREE.GridHelper(10, 20, 0xcccccc, 0xeeeeee);
    scene.add(gridHelper);

    // 创建宠物模型
    petRef.current = createPetModel(pet);
    scene.add(petRef.current);

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();

      // 根据宠物性格调整动画
      if (petRef.current) {
        const emotionality = pet.persona?.emotionality || 0.5;
        const extraversion = pet.persona?.extraversion || 0.5;

        // 呼吸效果
        const breatheSpeed = 1 + emotionality;
        const breatheAmount = 0.02 + emotionality * 0.03;
        petRef.current.position.y = Math.sin(t * breatheSpeed) * breatheAmount;

        // 耳朵摆动
        if (pet.species === 'cat') {
          // 猫咪耳朵动作
          const leftEar = petRef.current.children.find(c => c.name === 'leftEar');
          const rightEar = petRef.current.children.find(c => c.name === 'rightEar');
          if (leftEar && rightEar) {
            leftEar.rotation.z = Math.sin(t * 1.5) * 0.05;
            rightEar.rotation.z = -Math.sin(t * 1.5) * 0.05;
          }
        } else {
          // 狗狗尾巴摆动（外向性高的狗狗摆动更快）
          const tail = petRef.current.children.find(c => c.name === 'tail');
          if (tail) {
            const wagSpeed = 3 + extraversion * 3;
            tail.rotation.y = Math.sin(t * wagSpeed) * 0.3;
          }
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
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block'
      }}
    />
  );
}

// 创建宠物3D模型
function createPetModel(pet: Pet): THREE.Group {
  const group = new THREE.Group();

  // 根据外观或物种选择颜色
  const bodyColor = getPetColor(pet);
  const material = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.7,
    metalness: 0.1
  });

  if (pet.species === 'cat') {
    createCatModel(group, material);
  } else {
    createDogModel(group, material);
  }

  return group;
}

// 创建猫咪模型
function createCatModel(group: THREE.Group, material: THREE.Material) {
  // 身体
  const bodyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.9, 1.2);
  body.position.y = 0.5;
  body.castShadow = true;
  group.add(body);

  // 头
  const headGeometry = new THREE.SphereGeometry(0.35, 32, 32);
  const head = new THREE.Mesh(headGeometry, material);
  head.position.set(0, 1, 0.4);
  head.castShadow = true;
  group.add(head);

  // 左耳
  const earGeometry = new THREE.ConeGeometry(0.1, 0.2, 4);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.2, 1.35, 0.4);
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  // 右耳
  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.2, 1.35, 0.4);
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 眼睛
  const eyeGeometry = new THREE.SphereGeometry(0.05, 16, 16);
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.12, 1.05, 0.7);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.12, 1.05, 0.7);
  group.add(rightEye);

  // 尾巴
  const tailGeometry = new THREE.CylinderGeometry(0.04, 0.06, 0.8, 16);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.position.set(0, 0.6, -0.7);
  tail.rotation.x = Math.PI / 3;
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);
}

// 创建狗狗模型
function createDogModel(group: THREE.Group, material: THREE.Material) {
  // 身体
  const bodyGeometry = new THREE.SphereGeometry(0.55, 32, 32);
  const body = new THREE.Mesh(bodyGeometry, material);
  body.scale.set(1, 0.95, 1.3);
  body.position.y = 0.6;
  body.castShadow = true;
  group.add(body);

  // 头
  const headGeometry = new THREE.SphereGeometry(0.4, 32, 32);
  const head = new THREE.Mesh(headGeometry, material);
  head.position.set(0, 1.1, 0.5);
  head.castShadow = true;
  group.add(head);

  // 鼻子
  const snoutGeometry = new THREE.SphereGeometry(0.18, 32, 32);
  const snoutMaterial = new THREE.MeshStandardMaterial({ color: 0xd4a574 });
  const snout = new THREE.Mesh(snoutGeometry, snoutMaterial);
  snout.position.set(0, 1, 0.85);
  snout.scale.set(0.8, 0.7, 0.6);
  group.add(snout);

  // 左耳
  const earGeometry = new THREE.BoxGeometry(0.15, 0.35, 0.08);
  const leftEar = new THREE.Mesh(earGeometry, material);
  leftEar.position.set(-0.35, 1.25, 0.4);
  leftEar.rotation.z = 0.3;
  leftEar.name = 'leftEar';
  leftEar.castShadow = true;
  group.add(leftEar);

  // 右耳
  const rightEar = new THREE.Mesh(earGeometry, material);
  rightEar.position.set(0.35, 1.25, 0.4);
  rightEar.rotation.z = -0.3;
  rightEar.name = 'rightEar';
  rightEar.castShadow = true;
  group.add(rightEar);

  // 眼睛
  const eyeGeometry = new THREE.SphereGeometry(0.06, 16, 16);
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  leftEye.position.set(-0.15, 1.15, 0.85);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
  rightEye.position.set(0.15, 1.15, 0.85);
  group.add(rightEye);

  // 尾巴（长尾巴）
  const tailGeometry = new THREE.CylinderGeometry(0.05, 0.08, 1.2, 16);
  const tail = new THREE.Mesh(tailGeometry, material);
  tail.position.set(0, 0.7, -0.8);
  tail.rotation.x = Math.PI / 4;
  tail.name = 'tail';
  tail.castShadow = true;
  group.add(tail);

  // 腿
  const legGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16);
  const legMaterial = new THREE.MeshStandardMaterial({ color: 0xd4a574 });

  const positions = [
    [-0.25, 0.25, 0.3],
    [0.25, 0.25, 0.3],
    [-0.25, 0.25, -0.3],
    [0.25, 0.25, -0.3]
  ];

  positions.forEach(pos => {
    const leg = new THREE.Mesh(legGeometry, legMaterial);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    group.add(leg);
  });
}

// 根据宠物外观或性格获取颜色
function getPetColor(pet: Pet): number {
  // 如果有外观描述，可以解析（这里简化处理）
  // 根据性格特征选择颜色（情感度高的偏暖色）
  const emotionality = pet.persona?.emotionality || 0.5;
  const openness = pet.persona?.openness || 0.5;

  if (pet.appearance) {
    const desc = pet.appearance.toLowerCase();
    if (desc.includes('黑')) return 0x2d2d2d;
    if (desc.includes('白')) return 0xfafafa;
    if (desc.includes('棕')) return 0x8b4513;
    if (desc.includes('黄')) return 0xdaa520;
    if (desc.includes('灰')) return 0x808080;
    if (desc.includes('橙')) return 0xff8c00;
  }

  // 默认颜色（根据性格）
  if (emotionality > 0.7) {
    return 0xf4a460; // 暖色
  } else if (openness > 0.7) {
    return 0x9370db; // 紫色
  } else {
    return pet.species === 'cat' ? 0x808080 : 0xd2b48c; // 默认灰色或棕褐色
  }
}

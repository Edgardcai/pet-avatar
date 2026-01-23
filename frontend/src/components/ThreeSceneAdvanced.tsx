import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
    PetAnimationStateMachine,
    parseActionToAnimationState,
    parseEmotionToEmotionState,
    BodyPartControllers
} from '../utils/animationStateMachine';
import {
    PetExpressionSystem,
    emotionToExpression,
    FacialFeatures
} from '../utils/expressionSystem';
import { getModelByBreed } from '../config/petModels';
import { PetCustomizer } from '../utils/petCustomizer';
import { PetCustomization } from '../types/petCustomization';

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

interface Props {
    pet: Pet;
    actionText?: string;
    emotion?: string;
    customization?: PetCustomization;
}

export default function ThreeSceneAdvanced({ pet, actionText, emotion, customization }: Props) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const modelRef = useRef<THREE.Group | null>(null);
    const animationMachineRef = useRef<PetAnimationStateMachine | null>(null);
    const expressionSystemRef = useRef<PetExpressionSystem | null>(null);
    const customizerRef = useRef<PetCustomizer | null>(null);
    const [isModelLoaded, setIsModelLoaded] = useState(false);

    // 处理动作文本变化
    useEffect(() => {
        if (actionText && animationMachineRef.current) {
            console.log('[ThreeSceneAdvanced] 收到动作文本:', actionText);

            const animState = parseActionToAnimationState(actionText);
            if (animState) {
                console.log('[ThreeSceneAdvanced] 切换到动画状态:', animState);
                animationMachineRef.current.transitionTo(animState);
            }
        }
    }, [actionText]);

    // 处理情绪变化
    useEffect(() => {
        if (emotion) {
            console.log('[ThreeSceneAdvanced] 收到情绪:', emotion);

            if (animationMachineRef.current) {
                const emotionState = parseEmotionToEmotionState(emotion);
                animationMachineRef.current.setEmotion(emotionState);
            }

            if (expressionSystemRef.current) {
                const expression = emotionToExpression(emotion);
                expressionSystemRef.current.setExpression(expression);
            }
        }
    }, [emotion]);

    // 处理自定义参数变化
    useEffect(() => {
        if (customization && customizerRef.current) {
            console.log('[ThreeSceneAdvanced] 应用自定义配置:', customization);
            customizerRef.current.applyCustomization(customization);
        }
    }, [customization]);

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;

        // 渲染器设置
        const renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // 场景
        const scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0xf0f0f0, 5, 15);
        sceneRef.current = scene;

        // 相机
        const camera = new THREE.PerspectiveCamera(
            50,
            canvas.clientWidth / canvas.clientHeight,
            0.1,
            100
        );
        camera.position.set(0, 2, 5);
        camera.lookAt(0, 0.5, 0);

        // 环境光
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        // 主光源（模拟阳光）
        const mainLight = new THREE.DirectionalLight(0xfff5e6, 0.9);
        mainLight.position.set(5, 10, 5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.bias = -0.0001;
        scene.add(mainLight);

        // 补光（从侧面）
        const fillLight = new THREE.DirectionalLight(0xb3d9ff, 0.3);
        fillLight.position.set(-3, 5, 3);
        scene.add(fillLight);

        // 轮廓光（背光）
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.2);
        rimLight.position.set(0, 3, -5);
        scene.add(rimLight);

        // 地面
        createGround(scene);

        // 加载宠物模型
        loadPetModel(pet).then((model) => {
            if (model) {
                modelRef.current = model;
                scene.add(model);
                setIsModelLoaded(true);

                // 初始化自定义器
                customizerRef.current = new PetCustomizer(model);

                // 应用自定义配置
                if (customization) {
                    customizerRef.current.applyCustomization(customization);
                }

                // 初始化动画系统
                const bodyParts = extractBodyParts(model);
                const personality = {
                    emotionality: pet.persona?.emotionality || 0.5,
                    extraversion: pet.persona?.extraversion || 0.5,
                    openness: pet.persona?.openness || 0.5
                };

                animationMachineRef.current = new PetAnimationStateMachine(
                    model,
                    bodyParts,
                    personality
                );

                // 初始化表情系统
                const facialFeatures = extractFacialFeatures(model);
                if (facialFeatures) {
                    expressionSystemRef.current = new PetExpressionSystem(facialFeatures);
                }

                console.log('[ThreeSceneAdvanced] 模型加载完成，动画系统已初始化');
            }
        });

        // 动画循环
        const clock = new THREE.Clock();
        let animationId: number;

        function animate() {
            animationId = requestAnimationFrame(animate);

            const deltaTime = clock.getDelta();

            // 更新动画状态机
            if (animationMachineRef.current && isModelLoaded) {
                animationMachineRef.current.update(deltaTime);
            }

            // 更新表情系统
            if (expressionSystemRef.current) {
                expressionSystemRef.current.update(deltaTime);
            }

            // 相机轻微漂移（增加生动感）
            camera.position.x = Math.sin(clock.getElapsedTime() * 0.1) * 0.2;
            camera.position.y = 2 + Math.sin(clock.getElapsedTime() * 0.15) * 0.1;
            camera.lookAt(0, 0.5, 0);

            renderer.render(scene, camera);
        }

        animate();

        // 窗口大小调整
        const onResize = () => {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        };
        window.addEventListener('resize', onResize);

        // 清理
        return () => {
            window.removeEventListener('resize', onResize);
            cancelAnimationFrame(animationId);
            renderer.dispose();

            if (modelRef.current) {
                modelRef.current.traverse((obj) => {
                    if (obj instanceof THREE.Mesh) {
                        obj.geometry.dispose();
                        if (obj.material instanceof THREE.Material) {
                            obj.material.dispose();
                        }
                    }
                });
            }
        };
    }, [pet, isModelLoaded]);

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

            {/* 加载指示器 */}
            {!isModelLoaded && (
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    color: '#666'
                }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>
                        {pet.species === 'cat' ? '🐱' : '🐶'}
                    </div>
                    <div>正在加载宠物模型...</div>
                </div>
            )}

            {/* 调试信息（开发模式） */}
            {isModelLoaded && animationMachineRef.current && (
                <div style={{
                    position: 'absolute',
                    bottom: 16,
                    left: 16,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    padding: 12,
                    borderRadius: 8,
                    fontSize: 12,
                    fontFamily: 'monospace'
                }}>
                    <div>当前状态: {animationMachineRef.current.getCurrentState()}</div>
                    <div>当前情绪: {animationMachineRef.current.getCurrentEmotion()}</div>
                    {expressionSystemRef.current && (
                        <div>当前表情: {expressionSystemRef.current.getCurrentExpression()}</div>
                    )}
                </div>
            )}
        </div>
    );
}

/**
 * 创建地面
 */
function createGround(scene: THREE.Scene): void {
    // 圆形地面
    const groundGeometry = new THREE.CircleGeometry(8, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0xf5f5f5,
        roughness: 0.8,
        metalness: 0.1
    });

    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 添加一些细节（网格线）
    const gridHelper = new THREE.GridHelper(10, 20, 0xe0e0e0, 0xf0f0f0);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

/**
 * 加载宠物模型
 */
async function loadPetModel(pet: Pet): Promise<THREE.Group | null> {
    // 优先尝试加载真实模型（根据品种）
    const petModelConfig = getModelByBreed(pet.species, pet.breed);

    if (petModelConfig) {
        console.log('[loadPetModel] 尝试加载真实模型:', petModelConfig.name);
        try {
            const loader = new GLTFLoader();
            const gltf = await new Promise<any>((resolve, reject) => {
                loader.load(
                    petModelConfig.path,
                    resolve,
                    (progress) => {
                        const percent = (progress.loaded / progress.total * 100).toFixed(2);
                        console.log(`加载进度: ${percent}%`);
                    },
                    reject
                );
            });

            const model = gltf.scene;
            model.scale.set(1, 1, 1);
            model.position.set(0, 0, 0);

            // 启用阴影
            model.traverse((child: THREE.Object3D) => {
                if (child instanceof THREE.Mesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            console.log('[loadPetModel] 真实模型加载成功:', petModelConfig.name);
            return model;

        } catch (error) {
            console.warn('[loadPetModel] 真实模型加载失败，尝试备用路径:', error);
        }
    }

    // 回退：尝试加载默认GLTF模型
    const defaultModelPath = pet.species === 'cat'
        ? '/models/cat/scene.gltf'
        : '/models/dog-gltf/scene.gltf';

    try {
        const loader = new GLTFLoader();
        const gltf = await new Promise<any>((resolve, reject) => {
            loader.load(
                defaultModelPath,
                resolve,
                (progress) => {
                    console.log(`加载进度: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
                },
                reject
            );
        });

        const model = gltf.scene;
        model.scale.set(1, 1, 1);
        model.position.set(0, 0, 0);

        // 启用阴影
        model.traverse((child: THREE.Object3D) => {
            if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        console.log('[loadPetModel] 默认GLTF模型加载成功');
        return model;

    } catch (error) {
        console.warn('[loadPetModel] GLTF模型加载失败，使用程序化模型:', error);
        // 最终回退到程序化模型
        return createProceduralPetModel(pet);
    }
}

/**
 * 创建程序化宠物模型（回退方案）
 */
function createProceduralPetModel(pet: Pet): THREE.Group {
    const group = new THREE.Group();
    group.name = 'PetModel';

    const bodyColor = getPetColor(pet);
    const material = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.7,
        metalness: 0.1
    });

    if (pet.species === 'cat') {
        createDetailedCatModel(group, material);
    } else {
        createDetailedDogModel(group, material);
    }

    return group;
}

/**
 * 创建详细的猫模型
 */
function createDetailedCatModel(group: THREE.Group, material: THREE.Material): void {
    // 身体
    const bodyGeometry = new THREE.CapsuleGeometry(0.3, 0.6, 16, 32);
    const body = new THREE.Mesh(bodyGeometry, material);
    body.rotation.z = Math.PI / 2;
    body.position.set(0, 0.5, 0);
    body.castShadow = true;
    body.name = 'body';
    group.add(body);

    // 头
    const headGeometry = new THREE.SphereGeometry(0.25, 32, 32);
    const head = new THREE.Mesh(headGeometry, material);
    head.position.set(0, 0.9, 0.3);
    head.scale.set(1, 0.9, 0.9);
    head.castShadow = true;
    head.name = 'head';
    group.add(head);

    // 眼睛
    const eyeGeometry = new THREE.SphereGeometry(0.05, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffee,
        emissive: 0x444444,
        roughness: 0.1,
        metalness: 0.1
    });

    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.1, 0.95, 0.5);
    leftEye.name = 'leftEye';
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.1, 0.95, 0.5);
    rightEye.name = 'rightEye';
    group.add(rightEye);

    // 瞳孔
    const pupilGeometry = new THREE.SphereGeometry(0.02, 16, 16);
    const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });

    const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
    leftPupil.position.set(-0.1, 0.95, 0.52);
    leftPupil.name = 'leftPupil';
    group.add(leftPupil);

    const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
    rightPupil.position.set(0.1, 0.95, 0.52);
    rightPupil.name = 'rightPupil';
    group.add(rightPupil);

    // 耳朵
    const earGeometry = new THREE.ConeGeometry(0.08, 0.2, 4);
    const leftEar = new THREE.Mesh(earGeometry, material);
    leftEar.position.set(-0.15, 1.15, 0.3);
    leftEar.rotation.z = -0.2;
    leftEar.castShadow = true;
    leftEar.name = 'leftEar';
    group.add(leftEar);

    const rightEar = new THREE.Mesh(earGeometry, material);
    rightEar.position.set(0.15, 1.15, 0.3);
    rightEar.rotation.z = 0.2;
    rightEar.castShadow = true;
    rightEar.name = 'rightEar';
    group.add(rightEar);

    // 鼻子
    const noseGeometry = new THREE.SphereGeometry(0.03, 16, 16);
    const noseMaterial = new THREE.MeshStandardMaterial({ color: 0xff69b4 });
    const nose = new THREE.Mesh(noseGeometry, noseMaterial);
    nose.position.set(0, 0.88, 0.52);
    nose.name = 'nose';
    group.add(nose);

    // 胡须
    const whiskerMaterial = new THREE.LineBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 6; i++) {
        const side = i < 3 ? 1 : -1;
        const points = [
            new THREE.Vector3(side * 0.1, 0.9, 0.5),
            new THREE.Vector3(side * 0.4, 0.9, 0.5)
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const whisker = new THREE.Line(geometry, whiskerMaterial);
        whisker.name = `whisker${i}`;
        group.add(whisker);
    }

    // 尾巴
    const tailGeometry = new THREE.CylinderGeometry(0.03, 0.05, 0.8, 16);
    const tail = new THREE.Mesh(tailGeometry, material);
    tail.position.set(0, 0.5, -0.5);
    tail.rotation.x = Math.PI / 4;
    tail.castShadow = true;
    tail.name = 'tail';
    group.add(tail);

    // 腿
    const legGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.4, 16);
    const legPositions = [
        [-0.15, 0.2, 0.2],  // 左前
        [0.15, 0.2, 0.2],   // 右前
        [-0.15, 0.2, -0.2], // 左后
        [0.15, 0.2, -0.2]   // 右后
    ];

    legPositions.forEach((pos, i) => {
        const leg = new THREE.Mesh(legGeometry, material);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        leg.name = i < 2 ? (i === 0 ? 'leftFrontLeg' : 'rightFrontLeg') : (i === 2 ? 'leftBackLeg' : 'rightBackLeg');
        group.add(leg);
    });
}

/**
 * 创建详细的狗模型
 */
function createDetailedDogModel(group: THREE.Group, material: THREE.Material): void {
    // 类似猫模型，但比例不同
    // （为简洁起见，这里省略详细代码，逻辑与猫模型类似）
    createDetailedCatModel(group, material);
    // 可以调整比例、添加不同的特征
}

/**
 * 提取身体部位引用
 */
function extractBodyParts(model: THREE.Group): BodyPartControllers {
    return {
        body: model.getObjectByName('body') as THREE.Object3D,
        head: model.getObjectByName('head') as THREE.Object3D,
        tail: model.getObjectByName('tail') as THREE.Object3D,
        leftEar: model.getObjectByName('leftEar') as THREE.Object3D,
        rightEar: model.getObjectByName('rightEar') as THREE.Object3D,
        leftEye: model.getObjectByName('leftEye') as THREE.Object3D,
        rightEye: model.getObjectByName('rightEye') as THREE.Object3D,
        leftFrontLeg: model.getObjectByName('leftFrontLeg') as THREE.Object3D,
        rightFrontLeg: model.getObjectByName('rightFrontLeg') as THREE.Object3D,
        leftBackLeg: model.getObjectByName('leftBackLeg') as THREE.Object3D,
        rightBackLeg: model.getObjectByName('rightBackLeg') as THREE.Object3D
    };
}

/**
 * 提取面部特征引用
 */
function extractFacialFeatures(model: THREE.Group): FacialFeatures | null {
    const leftEye = model.getObjectByName('leftEye');
    const rightEye = model.getObjectByName('rightEye');
    const leftEar = model.getObjectByName('leftEar');
    const rightEar = model.getObjectByName('rightEar');

    if (!leftEye || !rightEye || !leftEar || !rightEar) {
        return null;
    }

    const whiskers: THREE.Object3D[] = [];
    for (let i = 0; i < 6; i++) {
        const whisker = model.getObjectByName(`whisker${i}`);
        if (whisker) whiskers.push(whisker);
    }

    return {
        leftEye: leftEye as THREE.Object3D,
        rightEye: rightEye as THREE.Object3D,
        leftPupil: model.getObjectByName('leftPupil') as THREE.Object3D,
        rightPupil: model.getObjectByName('rightPupil') as THREE.Object3D,
        leftEar: leftEar as THREE.Object3D,
        rightEar: rightEar as THREE.Object3D,
        nose: model.getObjectByName('nose') as THREE.Object3D,
        whiskers: whiskers.length > 0 ? whiskers : undefined,
        tongue: model.getObjectByName('tongue') as THREE.Object3D
    };
}

/**
 * 根据宠物属性获取颜色
 */
function getPetColor(pet: Pet): number {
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

    if (emotionality > 0.7) {
        return 0xf4a460;
    } else if (openness > 0.7) {
        return 0x9370db;
    } else {
        return pet.species === 'cat' ? 0xa0a0a0 : 0xd2b48c;
    }
}

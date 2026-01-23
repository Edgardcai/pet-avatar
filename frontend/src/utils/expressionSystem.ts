import * as THREE from 'three';

/**
 * 宠物表情系统 - 控制面部表情和细节动画
 */

export interface FacialFeatures {
    leftEye: THREE.Object3D;
    rightEye: THREE.Object3D;
    leftPupil?: THREE.Object3D;
    rightPupil?: THREE.Object3D;
    leftEyelid?: THREE.Object3D;
    rightEyelid?: THREE.Object3D;
    leftEar: THREE.Object3D;
    rightEar: THREE.Object3D;
    mouth?: THREE.Object3D;
    nose?: THREE.Object3D;
    whiskers?: THREE.Object3D[];
    tongue?: THREE.Object3D;
}

export enum Expression {
    NEUTRAL = 'neutral',
    HAPPY = 'happy',
    SAD = 'sad',
    EXCITED = 'excited',
    CURIOUS = 'curious',
    ANGRY = 'angry',
    SCARED = 'scared',
    SLEEPY = 'sleepy',
    PLAYFUL = 'playful',
    LOVING = 'loving'
}

export class PetExpressionSystem {
    private features: FacialFeatures;
    private currentExpression: Expression = Expression.NEUTRAL;
    private transitionProgress: number = 0;
    private targetExpression: Expression | null = null;
    private isTransitioning: boolean = false;

    // 瞳孔大小和位置
    private pupilScale: { left: number; right: number } = { left: 1, right: 1 };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private pupilPosition: { x: number; y: number } = { x: 0, y: 0 };

    // 耳朵状态
    private earRotations: {
        left: { x: number; y: number; z: number };
        right: { x: number; y: number; z: number };
    } = {
            left: { x: 0, y: 0, z: 0 },
            right: { x: 0, y: 0, z: 0 }
        };

    // 眼睑状态（0=完全睁开, 1=完全闭合）
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private eyelidClosure: number = 0;

    // 胡须状态
    private whiskerSpread: number = 1.0;

    constructor(features: FacialFeatures) {
        this.features = features;
    }

    /**
     * 设置表情
     */
    setExpression(expression: Expression, immediate: boolean = false): void {
        if (expression === this.currentExpression) return;

        if (immediate) {
            this.currentExpression = expression;
            this.applyExpression(expression, 1.0);
            this.isTransitioning = false;
        } else {
            this.targetExpression = expression;
            this.isTransitioning = true;
            this.transitionProgress = 0;
        }
    }

    /**
     * 更新表情（每帧调用）
     */
    update(deltaTime: number): void {
        // 处理表情转换
        if (this.isTransitioning && this.targetExpression) {
            this.transitionProgress += deltaTime * 2; // 0.5秒转换时间

            if (this.transitionProgress >= 1.0) {
                this.currentExpression = this.targetExpression;
                this.applyExpression(this.currentExpression, 1.0);
                this.isTransitioning = false;
                this.targetExpression = null;
                this.transitionProgress = 0;
            } else {
                // 过渡中，混合两种表情
                this.applyExpression(this.targetExpression, this.transitionProgress);
            }
        }

        // 应用细节动画
        this.applyMicroExpressions(deltaTime);
    }

    /**
     * 应用具体表情
     */
    private applyExpression(expression: Expression, intensity: number): void {
        switch (expression) {
            case Expression.HAPPY:
                this.applyHappyExpression(intensity);
                break;
            case Expression.SAD:
                this.applySadExpression(intensity);
                break;
            case Expression.EXCITED:
                this.applyExcitedExpression(intensity);
                break;
            case Expression.CURIOUS:
                this.applyCuriousExpression(intensity);
                break;
            case Expression.ANGRY:
                this.applyAngryExpression(intensity);
                break;
            case Expression.SCARED:
                this.applyScaredExpression(intensity);
                break;
            case Expression.SLEEPY:
                this.applySleepyExpression(intensity);
                break;
            case Expression.PLAYFUL:
                this.applyPlayfulExpression(intensity);
                break;
            case Expression.LOVING:
                this.applyLovingExpression(intensity);
                break;
            default:
                this.applyNeutralExpression(intensity);
        }
    }

    /**
     * 开心表情
     */
    private applyHappyExpression(intensity: number): void {
        // 眼睛眯成月牙形
        this.setEyeScale(1.0, 0.6);

        // 瞳孔放大
        this.setPupilScale(1.2 * intensity);

        // 耳朵竖起
        this.setEarRotation('left', { x: 0, y: 0, z: -0.2 * intensity });
        this.setEarRotation('right', { x: 0, y: 0, z: 0.2 * intensity });

        // 胡须向前
        this.setWhiskerSpread(1.2);

        // 嘴巴微微张开（如果有）
        if (this.features.mouth) {
            this.features.mouth.scale.y = 1 + 0.3 * intensity;
        }
    }

    /**
     * 悲伤表情
     */
    private applySadExpression(intensity: number): void {
        // 眼睛半闭
        this.setEyeScale(1.0, 0.7);

        // 瞳孔缩小
        this.setPupilScale(0.8);

        // 耳朵耷拉
        this.setEarRotation('left', { x: 0, y: 0, z: 0.6 * intensity });
        this.setEarRotation('right', { x: 0, y: 0, z: -0.6 * intensity });

        // 胡须下垂
        this.setWhiskerSpread(0.8);

        // 嘴角下垂
        if (this.features.mouth) {
            this.features.mouth.rotation.z = -0.1 * intensity;
        }
    }

    /**
     * 兴奋表情
     */
    private applyExcitedExpression(intensity: number): void {
        // 眼睛睁大
        this.setEyeScale(1.3, 1.3);

        // 瞳孔非常大
        this.setPupilScale(1.4 * intensity);

        // 耳朵高度警觉
        this.setEarRotation('left', { x: -0.1 * intensity, y: 0, z: -0.3 * intensity });
        this.setEarRotation('right', { x: -0.1 * intensity, y: 0, z: 0.3 * intensity });

        // 胡须极度前伸
        this.setWhiskerSpread(1.5);

        // 嘴巴张开
        if (this.features.mouth) {
            this.features.mouth.scale.y = 1 + 0.5 * intensity;
        }

        // 舌头伸出（如果是狗）
        if (this.features.tongue) {
            this.features.tongue.visible = true;
            this.features.tongue.scale.z = 1 + 0.5 * intensity;
        }
    }

    /**
     * 好奇表情
     */
    private applyCuriousExpression(intensity: number): void {
        // 一只眼睛睁大一点
        this.features.leftEye.scale.y = 1.2 * intensity + 1;
        this.features.rightEye.scale.y = 1.0;

        // 瞳孔正常
        this.setPupilScale(1.0);

        // 一只耳朵竖起
        this.setEarRotation('left', { x: 0, y: 0, z: -0.4 * intensity });
        this.setEarRotation('right', { x: 0, y: 0.2 * intensity, z: 0.1 });

        // 胡须一边向前
        this.setWhiskerSpread(1.1);
    }

    /**
     * 生气表情
     */
    private applyAngryExpression(intensity: number): void {
        // 眼睛眯起，看起来很凶
        this.setEyeScale(0.8, 0.6);

        // 瞳孔缩小
        this.setPupilScale(0.7);

        // 耳朵向后贴
        this.setEarRotation('left', { x: 0, y: -0.3 * intensity, z: 0.3 * intensity });
        this.setEarRotation('right', { x: 0, y: 0.3 * intensity, z: -0.3 * intensity });

        // 胡须向后
        this.setWhiskerSpread(0.7);

        // 嘴巴紧闭或露出牙齿
        if (this.features.mouth) {
            this.features.mouth.scale.y = 0.8;
        }
    }

    /**
     * 害怕表情
     */
    private applyScaredExpression(intensity: number): void {
        // 眼睛睁大
        this.setEyeScale(1.4, 1.4);

        // 瞳孔放大（应激反应）
        this.setPupilScale(1.5 * intensity);

        // 耳朵向后平贴
        this.setEarRotation('left', { x: 0, y: -0.4 * intensity, z: 0.5 * intensity });
        this.setEarRotation('right', { x: 0, y: 0.4 * intensity, z: -0.5 * intensity });

        // 胡须紧贴
        this.setWhiskerSpread(0.6);
    }

    /**
     * 困倦表情
     */
    private applySleepyExpression(intensity: number): void {
        // 眼睛半闭
        this.setEyeScale(1.0, 0.3 * (1 - intensity * 0.9));

        // 瞳孔正常
        this.setPupilScale(1.0);

        // 耳朵放松
        this.setEarRotation('left', { x: 0, y: 0, z: 0.2 * intensity });
        this.setEarRotation('right', { x: 0, y: 0, z: -0.2 * intensity });

        // 胡须放松
        this.setWhiskerSpread(0.9);
    }

    /**
     * 顽皮表情
     */
    private applyPlayfulExpression(intensity: number): void {
        // 一只眼睛眨眼（眨眼调皮）
        this.features.leftEye.scale.y = 0.3 + Math.sin(Date.now() * 0.005) * 0.3;
        this.features.rightEye.scale.y = 1.0;

        // 瞳孔略大
        this.setPupilScale(1.1);

        // 耳朵一高一低
        this.setEarRotation('left', { x: 0, y: 0, z: -0.3 * intensity });
        this.setEarRotation('right', { x: 0, y: 0, z: 0.1 * intensity });

        // 胡须向前
        this.setWhiskerSpread(1.2);

        // 嘴角上扬
        if (this.features.mouth) {
            this.features.mouth.rotation.z = 0.1 * intensity;
        }
    }

    /**
     * 温柔表情
     */
    private applyLovingExpression(intensity: number): void {
        // 眼睛柔和地眯起
        this.setEyeScale(1.0, 0.5 + 0.5 * Math.cos(Date.now() * 0.001));

        // 瞳孔正常
        this.setPupilScale(1.0);

        // 耳朵放松向前
        this.setEarRotation('left', { x: 0.1 * intensity, y: 0, z: -0.1 * intensity });
        this.setEarRotation('right', { x: 0.1 * intensity, y: 0, z: 0.1 * intensity });

        // 胡须舒展
        this.setWhiskerSpread(1.1);
    }

    /**
     * 中性表情
     */
    private applyNeutralExpression(_intensity: number): void {
        this.setEyeScale(1.0, 1.0);
        this.setPupilScale(1.0);
        this.setEarRotation('left', { x: 0, y: 0, z: 0 });
        this.setEarRotation('right', { x: 0, y: 0, z: 0 });
        this.setWhiskerSpread(1.0);
    }

    /**
     * 微表情（细微的随机变化）
     */
    private applyMicroExpressions(_deltaTime: number): void {
        const time = Date.now() * 0.001;

        // 瞳孔微微闪动
        if (this.features.leftPupil && this.features.rightPupil) {
            const flicker = 1 + Math.sin(time * 10) * 0.02;
            this.features.leftPupil.scale.setScalar(this.pupilScale.left * flicker);
            this.features.rightPupil.scale.setScalar(this.pupilScale.right * flicker);
        }

        // 耳朵微微抽动
        if (Math.random() < 0.01) {
            const twitch = 0.1;
            this.features.leftEar.rotation.z += (Math.random() - 0.5) * twitch;
            this.features.rightEar.rotation.z += (Math.random() - 0.5) * twitch;
        }

        // 胡须微微颤动
        if (this.features.whiskers) {
            this.features.whiskers.forEach((whisker, i) => {
                whisker.rotation.z = Math.sin(time * 5 + i) * 0.05 * this.whiskerSpread;
            });
        }
    }

    /**
     * 设置眼睛缩放
     */
    private setEyeScale(scaleX: number, scaleY: number): void {
        this.features.leftEye.scale.x = scaleX;
        this.features.leftEye.scale.y = scaleY;
        this.features.rightEye.scale.x = scaleX;
        this.features.rightEye.scale.y = scaleY;
    }

    /**
     * 设置瞳孔大小
     */
    private setPupilScale(scale: number): void {
        this.pupilScale.left = scale;
        this.pupilScale.right = scale;

        if (this.features.leftPupil) {
            this.features.leftPupil.scale.setScalar(scale);
        }
        if (this.features.rightPupil) {
            this.features.rightPupil.scale.setScalar(scale);
        }
    }

    /**
     * 设置耳朵旋转
     */
    private setEarRotation(
        ear: 'left' | 'right',
        rotation: { x: number; y: number; z: number }
    ): void {
        const earObj = ear === 'left' ? this.features.leftEar : this.features.rightEar;
        earObj.rotation.set(rotation.x, rotation.y, rotation.z);

        if (ear === 'left') {
            this.earRotations.left = rotation;
        } else {
            this.earRotations.right = rotation;
        }
    }

    /**
     * 设置胡须扩散度
     */
    private setWhiskerSpread(spread: number): void {
        this.whiskerSpread = spread;

        if (this.features.whiskers) {
            this.features.whiskers.forEach((whisker, i) => {
                const side = i % 2 === 0 ? 1 : -1;
                whisker.rotation.y = side * 0.3 * spread;
            });
        }
    }

    /**
     * 让宠物看向某个位置
     */
    lookAt(target: THREE.Vector3, headObject?: THREE.Object3D): void {
        if (!headObject) return;

        // 计算头部应该转向的角度
        const direction = new THREE.Vector3().subVectors(target, headObject.position);
        direction.normalize();

        // 限制头部旋转范围
        const angleY = Math.atan2(direction.x, direction.z);
        const angleX = Math.asin(direction.y);

        // 平滑转向
        headObject.rotation.y = THREE.MathUtils.lerp(
            headObject.rotation.y,
            angleY,
            0.1
        );
        headObject.rotation.x = THREE.MathUtils.lerp(
            headObject.rotation.x,
            angleX,
            0.1
        );

        // 瞳孔也跟随
        const pupilOffset = {
            x: Math.sin(angleY) * 0.1,
            y: Math.sin(angleX) * 0.1
        };

        if (this.features.leftPupil) {
            this.features.leftPupil.position.x = pupilOffset.x;
            this.features.leftPupil.position.y = pupilOffset.y;
        }
        if (this.features.rightPupil) {
            this.features.rightPupil.position.x = pupilOffset.x;
            this.features.rightPupil.position.y = pupilOffset.y;
        }
    }

    /**
     * 获取当前表情
     */
    getCurrentExpression(): Expression {
        return this.currentExpression;
    }
}

/**
 * 根据情绪文本推荐表情
 */
export function emotionToExpression(emotion: string): Expression {
    const emotionMap: Record<string, Expression> = {
        'happy': Expression.HAPPY,
        'sad': Expression.SAD,
        'excited': Expression.EXCITED,
        'curious': Expression.CURIOUS,
        'angry': Expression.ANGRY,
        'anxious': Expression.SCARED,
        'neutral': Expression.NEUTRAL,
        'playful': Expression.PLAYFUL,
        'lonely': Expression.SAD,
        'sleepy': Expression.SLEEPY,
        'loving': Expression.LOVING
    };

    return emotionMap[emotion.toLowerCase()] || Expression.NEUTRAL;
}

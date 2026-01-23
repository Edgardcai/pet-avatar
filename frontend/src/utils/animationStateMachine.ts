import * as THREE from 'three';

/**
 * 动画状态机 - 管理宠物的所有动画状态和转换
 */

// 动画状态枚举
export enum AnimationState {
    IDLE = 'idle',
    SIT = 'sit',
    LIE = 'lie',
    WALK = 'walk',
    RUN = 'run',
    JUMP = 'jump',
    STRETCH = 'stretch',
    WAG_TAIL = 'wag_tail',
    SHAKE = 'shake',
    ROLL = 'roll',
    SLEEP = 'sleep',
    EAT = 'eat',
    PLAY = 'play',
    BARK = 'bark',
    LOOK_AT = 'look_at',
    EXCITED = 'excited',
    SAD = 'sad',
    ANXIOUS = 'anxious'
}

// 情绪状态
export enum EmotionState {
    HAPPY = 'happy',
    SAD = 'sad',
    EXCITED = 'excited',
    ANXIOUS = 'anxious',
    NEUTRAL = 'neutral',
    PLAYFUL = 'playful',
    SLEEPY = 'sleepy',
    CURIOUS = 'curious'
}

// 身体部位控制器接口
export interface BodyPartControllers {
    head?: THREE.Object3D;
    body?: THREE.Object3D;
    tail?: THREE.Object3D;
    leftEar?: THREE.Object3D;
    rightEar?: THREE.Object3D;
    leftEye?: THREE.Object3D;
    rightEye?: THREE.Object3D;
    leftFrontLeg?: THREE.Object3D;
    rightFrontLeg?: THREE.Object3D;
    leftBackLeg?: THREE.Object3D;
    rightBackLeg?: THREE.Object3D;
}

// 动画参数
export interface AnimationParams {
    duration: number;
    intensity: number;
    loop: boolean;
    blendTime?: number;
}

// 状态转换规则 - 保留供将来使用
// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface StateTransition {
    from: AnimationState;
    to: AnimationState;
    condition?: () => boolean;
    duration: number;
}

/**
 * 宠物动画状态机
 */
export class PetAnimationStateMachine {
    private currentState: AnimationState = AnimationState.IDLE;
    private currentEmotion: EmotionState = EmotionState.NEUTRAL;
    private bodyParts: BodyPartControllers;
    private model: THREE.Group;
    private clock: THREE.Clock;

    // 动画时间轴
    private stateStartTime: number = 0;
    private transitionProgress: number = 0;
    private isTransitioning: boolean = false;
    private targetState: AnimationState | null = null;

    // 性格参数
    private personality: {
        emotionality: number;
        extraversion: number;
        openness: number;
    };

    // 呼吸和待机动画参数
    private breathePhase: number = 0;
    // idlePhase保留供将来使用
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private idlePhase: number = 0;
    private blinkTimer: number = 0;

    constructor(
        model: THREE.Group,
        bodyParts: BodyPartControllers,
        personality: { emotionality: number; extraversion: number; openness: number }
    ) {
        this.model = model;
        this.bodyParts = bodyParts;
        this.personality = personality;
        this.clock = new THREE.Clock();
    }

    /**
     * 更新动画（每帧调用）
     */
    update(deltaTime: number): void {
        // 处理状态转换
        if (this.isTransitioning && this.targetState) {
            this.updateTransition(deltaTime);
        }

        // 执行当前状态的动画
        this.updateCurrentStateAnimation(deltaTime);

        // 更新待机动画（呼吸、眨眼等）
        this.updateIdleAnimations(deltaTime);
    }

    /**
     * 切换到新状态
     * @param newState 目标状态
     * @param _params 保留供将来使用的参数
     */
    transitionTo(newState: AnimationState, _params?: Partial<AnimationParams>): void {
        if (newState === this.currentState) return;

        console.log(`[AnimationStateMachine] 状态转换: ${this.currentState} → ${newState}`);

        this.targetState = newState;
        this.isTransitioning = true;
        this.transitionProgress = 0;
        this.stateStartTime = this.clock.getElapsedTime();
    }

    /**
     * 设置情绪状态
     */
    setEmotion(emotion: EmotionState): void {
        if (emotion === this.currentEmotion) return;

        console.log(`[AnimationStateMachine] 情绪变化: ${this.currentEmotion} → ${emotion}`);
        this.currentEmotion = emotion;

        // 根据情绪自动调整某些行为
        this.applyEmotionalBehavior(emotion);
    }

    /**
     * 应用情绪行为
     */
    private applyEmotionalBehavior(emotion: EmotionState): void {
        switch (emotion) {
            case EmotionState.EXCITED:
                // 尾巴摇得更快
                this.transitionTo(AnimationState.WAG_TAIL);
                break;
            case EmotionState.SAD:
                // 耳朵耷拉
                if (this.bodyParts.leftEar) this.bodyParts.leftEar.rotation.z = 0.5;
                if (this.bodyParts.rightEar) this.bodyParts.rightEar.rotation.z = -0.5;
                break;
            case EmotionState.CURIOUS:
                // 歪头
                if (this.bodyParts.head) {
                    this.bodyParts.head.rotation.z = 0.3;
                }
                break;
            case EmotionState.SLEEPY:
                this.transitionTo(AnimationState.LIE);
                break;
        }
    }

    /**
     * 更新状态转换
     */
    private updateTransition(deltaTime: number): void {
        const transitionDuration = 0.5; // 默认转换时间
        this.transitionProgress += deltaTime / transitionDuration;

        if (this.transitionProgress >= 1.0) {
            // 转换完成
            this.currentState = this.targetState!;
            this.isTransitioning = false;
            this.targetState = null;
            this.transitionProgress = 0;
            this.stateStartTime = this.clock.getElapsedTime();
        }
    }

    /**
     * 更新当前状态动画
     */
    private updateCurrentStateAnimation(deltaTime: number): void {
        const time = this.clock.getElapsedTime() - this.stateStartTime;

        switch (this.currentState) {
            case AnimationState.IDLE:
                this.animateIdle(time, deltaTime);
                break;
            case AnimationState.SIT:
                this.animateSit(time, deltaTime);
                break;
            case AnimationState.LIE:
                this.animateLie(time, deltaTime);
                break;
            case AnimationState.WAG_TAIL:
                this.animateWagTail(time, deltaTime);
                break;
            case AnimationState.STRETCH:
                this.animateStretch(time, deltaTime);
                break;
            case AnimationState.SHAKE:
                this.animateShake(time, deltaTime);
                break;
            case AnimationState.JUMP:
                this.animateJump(time, deltaTime);
                break;
            case AnimationState.EXCITED:
                this.animateExcited(time, deltaTime);
                break;
            case AnimationState.SAD:
                this.animateSad(time, deltaTime);
                break;
        }
    }

    /**
     * 待机动画
     */
    private animateIdle(time: number, _deltaTime: number): void {
        // 保持自然站姿，轻微摆动
        if (this.bodyParts.body) {
            this.bodyParts.body.rotation.x = Math.sin(time * 0.5) * 0.02;
            this.bodyParts.body.rotation.y = Math.sin(time * 0.3) * 0.01;
        }

        // 尾巴自然摆动
        if (this.bodyParts.tail) {
            const tailSpeed = 1 + this.personality.extraversion;
            this.bodyParts.tail.rotation.y = Math.sin(time * tailSpeed) * 0.2;
        }

        // 耳朵轻微转动
        if (this.bodyParts.leftEar) {
            this.bodyParts.leftEar.rotation.z = Math.sin(time * 0.8) * 0.1;
        }
        if (this.bodyParts.rightEar) {
            this.bodyParts.rightEar.rotation.z = -Math.sin(time * 0.8) * 0.1;
        }
    }

    /**
     * 坐下动画
     */
    private animateSit(time: number, _deltaTime: number): void {
        const progress = Math.min(time / 0.5, 1.0);
        const easeProgress = this.easeInOutCubic(progress);

        if (this.bodyParts.body) {
            this.bodyParts.body.rotation.x = THREE.MathUtils.lerp(0, -0.4, easeProgress);
            this.bodyParts.body.position.y = THREE.MathUtils.lerp(0, -0.3, easeProgress);
        }

        // 前腿保持直立
        if (this.bodyParts.leftFrontLeg) {
            this.bodyParts.leftFrontLeg.rotation.x = 0;
        }
        if (this.bodyParts.rightFrontLeg) {
            this.bodyParts.rightFrontLeg.rotation.x = 0;
        }

        // 后腿弯曲
        if (this.bodyParts.leftBackLeg) {
            this.bodyParts.leftBackLeg.rotation.x = THREE.MathUtils.lerp(0, 0.8, easeProgress);
        }
        if (this.bodyParts.rightBackLeg) {
            this.bodyParts.rightBackLeg.rotation.x = THREE.MathUtils.lerp(0, 0.8, easeProgress);
        }
    }

    /**
     * 趴下动画
     */
    private animateLie(time: number, _deltaTime: number): void {
        const progress = Math.min(time / 0.8, 1.0);
        const easeProgress = this.easeInOutCubic(progress);

        if (this.bodyParts.body) {
            this.bodyParts.body.rotation.x = THREE.MathUtils.lerp(0, -1.2, easeProgress);
            this.bodyParts.body.position.y = THREE.MathUtils.lerp(0, -0.5, easeProgress);
        }

        // 所有腿都弯曲
        [this.bodyParts.leftFrontLeg, this.bodyParts.rightFrontLeg,
        this.bodyParts.leftBackLeg, this.bodyParts.rightBackLeg].forEach(leg => {
            if (leg) {
                leg.rotation.x = THREE.MathUtils.lerp(0, 1.2, easeProgress);
            }
        });

        // 头轻微下垂
        if (this.bodyParts.head) {
            this.bodyParts.head.rotation.x = THREE.MathUtils.lerp(0, 0.3, easeProgress);
        }
    }

    /**
     * 摇尾巴动画（强化版）
     */
    private animateWagTail(time: number, _deltaTime: number): void {
        if (!this.bodyParts.tail) return;

        const speed = 5 + this.personality.extraversion * 3;
        const amplitude = 0.5 + this.personality.emotionality * 0.3;

        // 左右摇摆
        this.bodyParts.tail.rotation.y = Math.sin(time * speed) * amplitude;

        // 上下轻微摆动
        this.bodyParts.tail.rotation.x = Math.sin(time * speed * 0.5) * 0.2;

        // 整体身体也随着摇摆
        if (this.bodyParts.body) {
            this.bodyParts.body.rotation.y = Math.sin(time * speed) * 0.05;
        }
    }

    /**
     * 伸懒腰动画
     */
    private animateStretch(time: number, _deltaTime: number): void {
        const duration = 2.0;
        const progress = Math.min(time / duration, 1.0);

        if (progress < 0.5) {
            // 前半段：身体前伸
            const t = progress / 0.5;
            if (this.bodyParts.body) {
                this.bodyParts.body.rotation.x = Math.sin(t * Math.PI) * 0.5;
                this.bodyParts.body.position.z = Math.sin(t * Math.PI) * 0.3;
            }
            // 前腿伸直
            if (this.bodyParts.leftFrontLeg) this.bodyParts.leftFrontLeg.rotation.x = -Math.sin(t * Math.PI) * 0.5;
            if (this.bodyParts.rightFrontLeg) this.bodyParts.rightFrontLeg.rotation.x = -Math.sin(t * Math.PI) * 0.5;
        } else {
            // 后半段：恢复
            const t = (progress - 0.5) / 0.5;
            if (this.bodyParts.body) {
                this.bodyParts.body.rotation.x = Math.sin((1 - t) * Math.PI) * 0.5;
                this.bodyParts.body.position.z = Math.sin((1 - t) * Math.PI) * 0.3;
            }
            if (this.bodyParts.leftFrontLeg) this.bodyParts.leftFrontLeg.rotation.x = -Math.sin((1 - t) * Math.PI) * 0.5;
            if (this.bodyParts.rightFrontLeg) this.bodyParts.rightFrontLeg.rotation.x = -Math.sin((1 - t) * Math.PI) * 0.5;
        }

        // 动画结束后回到待机
        if (progress >= 1.0) {
            this.transitionTo(AnimationState.IDLE);
        }
    }

    /**
     * 抖动身体动画
     */
    private animateShake(time: number, _deltaTime: number): void {
        const duration = 1.0;
        const progress = Math.min(time / duration, 1.0);
        const shakeSpeed = 15;

        if (this.bodyParts.body) {
            this.bodyParts.body.rotation.z = Math.sin(time * shakeSpeed) * 0.3 * (1 - progress);
            this.bodyParts.body.rotation.y = Math.sin(time * shakeSpeed * 0.7) * 0.2 * (1 - progress);
        }

        // 耳朵也抖动
        if (this.bodyParts.leftEar) {
            this.bodyParts.leftEar.rotation.z = Math.sin(time * shakeSpeed) * 0.5;
        }
        if (this.bodyParts.rightEar) {
            this.bodyParts.rightEar.rotation.z = -Math.sin(time * shakeSpeed) * 0.5;
        }

        if (progress >= 1.0) {
            this.transitionTo(AnimationState.IDLE);
        }
    }

    /**
     * 跳跃动画
     */
    private animateJump(time: number, _deltaTime: number): void {
        const duration = 0.6;
        const progress = Math.min(time / duration, 1.0);

        // 抛物线跳跃
        const jumpHeight = 0.8;
        const y = Math.sin(progress * Math.PI) * jumpHeight;

        this.model.position.y = y;

        // 腿部动作
        if (progress < 0.3) {
            // 蓄力
            [this.bodyParts.leftFrontLeg, this.bodyParts.rightFrontLeg,
            this.bodyParts.leftBackLeg, this.bodyParts.rightBackLeg].forEach(leg => {
                if (leg) leg.rotation.x = 0.5;
            });
        } else if (progress < 0.7) {
            // 跳起
            [this.bodyParts.leftFrontLeg, this.bodyParts.rightFrontLeg,
            this.bodyParts.leftBackLeg, this.bodyParts.rightBackLeg].forEach(leg => {
                if (leg) leg.rotation.x = -0.3;
            });
        } else {
            // 落地
            [this.bodyParts.leftFrontLeg, this.bodyParts.rightFrontLeg,
            this.bodyParts.leftBackLeg, this.bodyParts.rightBackLeg].forEach(leg => {
                if (leg) leg.rotation.x = 0;
            });
        }

        if (progress >= 1.0) {
            this.transitionTo(AnimationState.IDLE);
        }
    }

    /**
     * 兴奋动画
     */
    private animateExcited(time: number, _deltaTime: number): void {
        // 组合：快速摇尾巴 + 跳跃 + 转圈
        if (this.bodyParts.tail) {
            this.bodyParts.tail.rotation.y = Math.sin(time * 10) * 0.6;
        }

        if (this.bodyParts.body) {
            this.bodyParts.body.position.y = Math.abs(Math.sin(time * 3)) * 0.2;
            this.bodyParts.body.rotation.y = time * 0.5; // 转圈
        }

        // 耳朵竖起
        if (this.bodyParts.leftEar) this.bodyParts.leftEar.rotation.z = -0.2;
        if (this.bodyParts.rightEar) this.bodyParts.rightEar.rotation.z = 0.2;
    }

    /**
     * 悲伤动画
     */
    private animateSad(_time: number, _deltaTime: number): void {
        // 身体下沉
        if (this.bodyParts.body) {
            this.bodyParts.body.position.y = -0.2;
        }

        // 耳朵耷拉
        if (this.bodyParts.leftEar) this.bodyParts.leftEar.rotation.z = 0.5;
        if (this.bodyParts.rightEar) this.bodyParts.rightEar.rotation.z = -0.5;

        // 头低垂
        if (this.bodyParts.head) {
            this.bodyParts.head.rotation.x = 0.3;
        }

        // 尾巴夹紧
        if (this.bodyParts.tail) {
            this.bodyParts.tail.rotation.x = -0.5;
        }
    }

    /**
     * 待机动画（呼吸、眨眼等）
     */
    private updateIdleAnimations(deltaTime: number): void {
        // 呼吸效果
        this.breathePhase += deltaTime * (1.5 + this.personality.emotionality);
        const breatheAmount = 0.015 + this.personality.emotionality * 0.02;
        this.model.position.y += Math.sin(this.breathePhase) * breatheAmount;

        // 眨眼
        this.blinkTimer += deltaTime;
        if (this.blinkTimer > 3 + Math.random() * 4) {
            this.blink();
            this.blinkTimer = 0;
        }
    }

    /**
     * 眨眼动画
     */
    private blink(): void {
        if (this.bodyParts.leftEye) {
            this.bodyParts.leftEye.scale.y = 0.1;
            setTimeout(() => {
                if (this.bodyParts.leftEye) this.bodyParts.leftEye.scale.y = 1;
            }, 150);
        }

        if (this.bodyParts.rightEye) {
            this.bodyParts.rightEye.scale.y = 0.1;
            setTimeout(() => {
                if (this.bodyParts.rightEye) this.bodyParts.rightEye.scale.y = 1;
            }, 150);
        }
    }

    /**
     * 缓动函数
     */
    private easeInOutCubic(t: number): number {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * 获取当前状态
     */
    getCurrentState(): AnimationState {
        return this.currentState;
    }

    /**
     * 获取当前情绪
     */
    getCurrentEmotion(): EmotionState {
        return this.currentEmotion;
    }
}

/**
 * 动作文本到动画状态的映射
 */
export function parseActionToAnimationState(actionText: string): AnimationState | null {
    const actionMap: Record<string, AnimationState> = {
        '伸懒腰': AnimationState.STRETCH,
        '伸了个懒腰': AnimationState.STRETCH,
        '趴下': AnimationState.LIE,
        '躺下': AnimationState.LIE,
        '坐下': AnimationState.SIT,
        '站起来': AnimationState.IDLE,
        '跳': AnimationState.JUMP,
        '跳跃': AnimationState.JUMP,
        '摇尾巴': AnimationState.WAG_TAIL,
        '摇着尾巴': AnimationState.WAG_TAIL,
        '抖': AnimationState.SHAKE,
        '抖动': AnimationState.SHAKE,
        '睡觉': AnimationState.SLEEP,
        '兴奋': AnimationState.EXCITED,
        '开心': AnimationState.EXCITED,
        '难过': AnimationState.SAD,
        '委屈': AnimationState.SAD
    };

    for (const [keyword, state] of Object.entries(actionMap)) {
        if (actionText.includes(keyword)) {
            return state;
        }
    }

    return null;
}

/**
 * 情绪文本到情绪状态的映射
 */
export function parseEmotionToEmotionState(emotionText: string): EmotionState {
    const emotionMap: Record<string, EmotionState> = {
        'happy': EmotionState.HAPPY,
        'excited': EmotionState.EXCITED,
        'sad': EmotionState.SAD,
        'anxious': EmotionState.ANXIOUS,
        'neutral': EmotionState.NEUTRAL,
        'playful': EmotionState.PLAYFUL,
        'sleepy': EmotionState.SLEEPY,
        'curious': EmotionState.CURIOUS
    };

    return emotionMap[emotionText.toLowerCase()] || EmotionState.NEUTRAL;
}

import * as THREE from 'three';
import { PetCustomization } from '../types/petCustomization';

/**
 * 宠物外观自定义器
 * 负责根据自定义参数动态调整3D模型的外观
 */
export class PetCustomizer {
    private model: THREE.Group;
    private bodyParts: {
        body?: THREE.Object3D;
        head?: THREE.Object3D;
        legs?: THREE.Object3D[];
        tail?: THREE.Object3D;
        ears?: THREE.Object3D[];
        eyes?: THREE.Object3D[];
    } = {};

    constructor(model: THREE.Group) {
        this.model = model;
        this.extractBodyParts();
    }

    // 提取身体部件引用
    private extractBodyParts() {
        this.model.traverse((child) => {
            const name = child.name.toLowerCase();

            if (name.includes('body')) {
                this.bodyParts.body = child;
            } else if (name.includes('head')) {
                this.bodyParts.head = child;
            } else if (name.includes('leg')) {
                if (!this.bodyParts.legs) this.bodyParts.legs = [];
                this.bodyParts.legs.push(child);
            } else if (name.includes('tail')) {
                this.bodyParts.tail = child;
            } else if (name.includes('ear')) {
                if (!this.bodyParts.ears) this.bodyParts.ears = [];
                this.bodyParts.ears.push(child);
            } else if (name.includes('eye')) {
                if (!this.bodyParts.eyes) this.bodyParts.eyes = [];
                this.bodyParts.eyes.push(child);
            }
        });
    }

    // 应用完整自定义配置
    applyCustomization(customization: PetCustomization) {
        console.log('[PetCustomizer] 应用自定义配置:', customization);

        this.applySize(customization.size);
        this.applyFur(customization.fur);
        this.applyFaceFeatures(customization.face);
        this.applyBodyShape(customization.body);

        if (customization.markings) {
            this.applyMarkings(customization.markings);
        }
    }

    // === 体型调整 ===
    private applySize(size: PetCustomization['size']) {
        // 整体缩放
        this.model.scale.setScalar(size.scale);

        // 身体长度
        if (this.bodyParts.body) {
            this.bodyParts.body.scale.x = size.bodyLength;
        }

        // 腿长
        if (this.bodyParts.legs) {
            this.bodyParts.legs.forEach(leg => {
                leg.scale.y = size.legLength;
            });
        }

        // 尾巴长度
        if (this.bodyParts.tail) {
            this.bodyParts.tail.scale.z = size.tailLength;
        }

        // 头部大小
        if (this.bodyParts.head) {
            this.bodyParts.head.scale.setScalar(size.headSize);
        }
    }

    // === 毛发外观 ===
    private applyFur(fur: PetCustomization['fur']) {
        this.model.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material) {
                const material = child.material as THREE.MeshStandardMaterial;

                // 基础颜色
                material.color = new THREE.Color(fur.primaryColor);

                // 根据pattern应用纹理
                switch (fur.pattern) {
                    case 'striped':
                    case 'tabby':
                        this.applyStripedPattern(material, fur);
                        break;
                    case 'spotted':
                        this.applySpottedPattern(material, fur);
                        break;
                    case 'bicolor':
                    case 'tuxedo':
                        this.applyBicolorPattern(material, fur);
                        break;
                    case 'calico':
                    case 'tortoiseshell':
                        this.applyMulticolorPattern(material, fur);
                        break;
                    case 'solid':
                    default:
                        // 纯色：移除纹理，只用颜色
                        material.map = null;
                        break;
                }

                // 根据毛发长度调整材质属性
                this.applyFurTexture(material, fur);

                // 光泽度
                material.roughness = 1 - fur.glossiness;
                material.metalness = 0;

                material.needsUpdate = true;
            }
        });
    }

    // 条纹纹理
    private applyStripedPattern(
        material: THREE.MeshStandardMaterial,
        fur: PetCustomization['fur']
    ) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;

        const stripeWidth = 32;
        const secondaryColor = fur.secondaryColor || this.darkenColor(fur.primaryColor);

        for (let i = 0; i < canvas.width; i += stripeWidth * 2) {
            ctx.fillStyle = fur.primaryColor;
            ctx.fillRect(i, 0, stripeWidth, canvas.height);

            ctx.fillStyle = secondaryColor;
            ctx.fillRect(i + stripeWidth, 0, stripeWidth, canvas.height);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        material.map = texture;
    }

    // 斑点纹理
    private applySpottedPattern(
        material: THREE.MeshStandardMaterial,
        fur: PetCustomization['fur']
    ) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;

        // 背景色
        ctx.fillStyle = fur.primaryColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 斑点
        const spotColor = fur.secondaryColor || '#000000';
        ctx.fillStyle = spotColor;

        for (let i = 0; i < 50; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const radius = 10 + Math.random() * 30;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        material.map = texture;
    }

    // 双色纹理（如哈士奇、燕尾服猫）
    private applyBicolorPattern(
        material: THREE.MeshStandardMaterial,
        fur: PetCustomization['fur']
    ) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;

        const secondaryColor = fur.secondaryColor || '#FFFFFF';

        // 上半部分主色
        ctx.fillStyle = fur.primaryColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height / 2);

        // 下半部分次色
        ctx.fillStyle = secondaryColor;
        ctx.fillRect(0, canvas.height / 2, canvas.width, canvas.height / 2);

        // 添加一些混合区域让过渡自然
        ctx.fillStyle = fur.primaryColor;
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * canvas.width;
            const y = (canvas.height / 2) + (Math.random() * 50 - 25);
            const radius = 10 + Math.random() * 20;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        material.map = texture;
    }

    // 多色纹理（三花、玳瑁）
    private applyMulticolorPattern(
        material: THREE.MeshStandardMaterial,
        fur: PetCustomization['fur']
    ) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d')!;

        // 背景色
        ctx.fillStyle = fur.primaryColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const colors = [
            fur.secondaryColor || '#FFA500',
            '#000000',
            '#FFFFFF'
        ];

        // 随机大色块
        for (let i = 0; i < 30; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            ctx.fillStyle = color;

            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const width = 50 + Math.random() * 100;
            const height = 50 + Math.random() * 100;

            ctx.beginPath();
            ctx.ellipse(x, y, width, height, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        material.map = texture;
    }

    // 根据毛发类型调整材质属性
    private applyFurTexture(
        material: THREE.MeshStandardMaterial,
        fur: PetCustomization['fur']
    ) {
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

        switch (fur.texture) {
            case 'smooth':
                material.roughness *= 0.9;
                break;
            case 'fluffy':
                material.roughness = 1.0;
                break;
            case 'curly':
                material.roughness = 0.95;
                break;
            case 'wiry':
                material.roughness = 0.85;
                break;
        }
    }

    // === 面部特征 ===
    private applyFaceFeatures(face: PetCustomization['face']) {
        // 眼睛颜色和大小
        if (this.bodyParts.eyes) {
            this.bodyParts.eyes.forEach(eye => {
                if (eye instanceof THREE.Mesh) {
                    const material = eye.material as THREE.MeshStandardMaterial;
                    material.color = new THREE.Color(face.eyeColor);
                    material.emissive = new THREE.Color(face.eyeColor);
                    material.emissiveIntensity = 0.3;
                }
                eye.scale.setScalar(face.eyeSize);
            });
        }

        // 耳朵大小
        if (this.bodyParts.ears) {
            this.bodyParts.ears.forEach(ear => {
                ear.scale.setScalar(face.earSize);

                // 根据耳朵形状调整rotation
                switch (face.earShape) {
                    case 'floppy':
                        ear.rotation.x = 0.5;
                        break;
                    case 'rounded':
                        ear.scale.y = 0.9;
                        break;
                    case 'tufted':
                        ear.scale.y = 1.2;
                        break;
                }
            });
        }

        // 嘴部长度（狗）
        const muzzle = this.model.getObjectByName('muzzle');
        if (muzzle) {
            muzzle.scale.z = face.muzzleLength;
        }
    }

    // === 身体形状 ===
    private applyBodyShape(body: PetCustomization['body']) {
        if (!this.bodyParts.body) return;

        const bodyMesh = this.bodyParts.body;

        // 肌肉感 - Y轴（高度）
        bodyMesh.scale.y = 1 + body.muscularity * 0.2;

        // 胖瘦 - XZ轴（宽度和深度）
        const fatScale = 1 + body.fatness * 0.4;
        bodyMesh.scale.x = fatScale;
        bodyMesh.scale.z = fatScale;

        // 脖子粗细
        const neck = this.model.getObjectByName('neck');
        if (neck) {
            neck.scale.x = body.neckThickness;
            neck.scale.z = body.neckThickness;
        }

        // 胸部宽度
        const chest = this.model.getObjectByName('chest');
        if (chest) {
            chest.scale.x = body.chestWidth;
        }
    }

    // === 特殊标记 ===
    private applyMarkings(markings?: PetCustomization['markings']) {
        if (!markings) return;

        // 胸前白斑
        if (markings.hasChestSpot) {
            this.addChestSpot();
        }

        // 四只爪子不同色（白色袜子效果）
        if (markings.hasPaws && this.bodyParts.legs) {
            this.bodyParts.legs.forEach(leg => {
                const paw = leg.getObjectByName('paw');
                if (paw instanceof THREE.Mesh) {
                    (paw.material as THREE.MeshStandardMaterial).color =
                        new THREE.Color('#FFFFFF');
                }
            });
        }
    }

    // 添加胸前白斑
    private addChestSpot() {
        const chestSpotGeometry = new THREE.CircleGeometry(0.1, 32);
        const chestSpotMaterial = new THREE.MeshStandardMaterial({
            color: '#FFFFFF',
            side: THREE.DoubleSide
        });
        const chestSpot = new THREE.Mesh(chestSpotGeometry, chestSpotMaterial);

        if (this.bodyParts.body) {
            chestSpot.position.set(0, -0.2, 0.25);
            chestSpot.rotation.x = -Math.PI / 2;
            this.bodyParts.body.add(chestSpot);
        }
    }

    // === 工具函数 ===

    // 颜色加深
    private darkenColor(hex: string, amount: number = 0.3): string {
        const color = new THREE.Color(hex);
        color.r *= (1 - amount);
        color.g *= (1 - amount);
        color.b *= (1 - amount);
        return '#' + color.getHexString();
    }

    // 颜色变亮 - 保留供将来使用
    // @ts-expect-error - Reserved for future features
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    private lightenColor(hex: string, amount: number = 0.3): string {
        const color = new THREE.Color(hex);
        color.r += (1 - color.r) * amount;
        color.g += (1 - color.g) * amount;
        color.b += (1 - color.b) * amount;
        return '#' + color.getHexString();
    }

    // 重置所有自定义
    reset() {
        this.model.scale.setScalar(1);
        this.model.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material) {
                const material = child.material as THREE.MeshStandardMaterial;
                material.color = new THREE.Color('#FFFFFF');
                material.map = null;
                material.roughness = 0.8;
                material.metalness = 0;
                material.needsUpdate = true;
            }
        });
    }
}

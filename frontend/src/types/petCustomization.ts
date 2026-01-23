// 宠物外观自定义参数类型定义

export interface PetCustomization {
    // 基础品种
    breed: string;

    // 体型参数
    size: {
        scale: number;        // 整体缩放 0.5-1.5
        bodyLength: number;   // 身体长度 0.8-1.2
        legLength: number;    // 腿长 0.8-1.2
        tailLength: number;   // 尾巴长度 0.5-1.5
        headSize: number;     // 头部大小 0.8-1.2
    };

    // 毛发参数
    fur: {
        primaryColor: string;        // 主色调 HEX
        secondaryColor?: string;     // 次要颜色（用于双色或花纹）
        pattern: FurPattern;
        length: 'short' | 'medium' | 'long';
        texture: 'smooth' | 'fluffy' | 'curly' | 'wiry';
        glossiness: number;           // 光泽度 0-1
    };

    // 面部特征
    face: {
        eyeColor: string;         // 眼睛颜色
        eyeSize: number;          // 眼睛大小 0.8-1.2
        earSize: number;          // 耳朵大小 0.8-1.2
        earShape: 'pointed' | 'rounded' | 'floppy' | 'tufted';
        noseColor: string;        // 鼻子颜色
        muzzleLength: number;     // 嘴部长度 0.8-1.2 (狗用)
        whiskerLength: number;    // 胡须长度 0-1.5 (猫用)
    };

    // 身体特征
    body: {
        muscularity: number;      // 肌肉感 0-1
        fatness: number;          // 胖瘦 0-1 (0=瘦,0.5=标准,1=胖)
        neckThickness: number;    // 脖子粗细 0.8-1.2
        chestWidth: number;       // 胸部宽度 0.8-1.2
    };

    // 特殊标记
    markings?: {
        hasChestSpot: boolean;    // 胸前白斑
        hasPaws: boolean;         // 四只爪子不同色
        hasFaceMask: boolean;     // 面部遮罩（如暹罗猫）
        hasStripes: boolean;      // 条纹
        spotCount: number;        // 斑点数量
    };
}

export type FurPattern =
    | 'solid'          // 纯色
    | 'striped'        // 条纹（虎斑）
    | 'spotted'        // 斑点
    | 'bicolor'        // 双色
    | 'tricolor'       // 三色
    | 'calico'         // 花斑
    | 'tuxedo'         // 燕尾服（黑白）
    | 'tabby'          // 标准虎斑
    | 'tortoiseshell'; // 玳瑁色

// 预设的毛色方案
export const COLOR_PRESETS = {
    cat: {
        orange_tabby: {
            primaryColor: '#FFA54F',
            secondaryColor: '#8B4513',
            pattern: 'striped' as FurPattern
        },
        black: {
            primaryColor: '#000000',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        white: {
            primaryColor: '#FFFFFF',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        gray: {
            primaryColor: '#808080',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        siamese: {
            primaryColor: '#F5DEB3',
            secondaryColor: '#8B7355',
            pattern: 'bicolor' as FurPattern
        },
        calico: {
            primaryColor: '#FFFFFF',
            secondaryColor: '#FFA54F',
            pattern: 'calico' as FurPattern
        }
    },
    dog: {
        golden: {
            primaryColor: '#DAA520',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        black: {
            primaryColor: '#000000',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        white: {
            primaryColor: '#FFFFFF',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        brown: {
            primaryColor: '#8B4513',
            secondaryColor: undefined,
            pattern: 'solid' as FurPattern
        },
        husky: {
            primaryColor: '#696969',
            secondaryColor: '#FFFFFF',
            pattern: 'bicolor' as FurPattern
        },
        shepherd: {
            primaryColor: '#8B4513',
            secondaryColor: '#000000',
            pattern: 'bicolor' as FurPattern
        },
        dalmatian: {
            primaryColor: '#FFFFFF',
            secondaryColor: '#000000',
            pattern: 'spotted' as FurPattern
        }
    }
};

// 默认自定义配置（猫）
export const DEFAULT_CAT_CUSTOMIZATION: PetCustomization = {
    breed: 'Tabby',
    size: {
        scale: 1.0,
        bodyLength: 1.0,
        legLength: 1.0,
        tailLength: 1.0,
        headSize: 1.0
    },
    fur: {
        primaryColor: '#FFA54F',
        secondaryColor: '#8B4513',
        pattern: 'striped',
        length: 'short',
        texture: 'smooth',
        glossiness: 0.6
    },
    face: {
        eyeColor: '#32CD32',
        eyeSize: 1.0,
        earSize: 1.0,
        earShape: 'pointed',
        noseColor: '#FF69B4',
        muzzleLength: 1.0,
        whiskerLength: 1.0
    },
    body: {
        muscularity: 0.5,
        fatness: 0.5,
        neckThickness: 1.0,
        chestWidth: 1.0
    },
    markings: {
        hasChestSpot: false,
        hasPaws: false,
        hasFaceMask: false,
        hasStripes: true,
        spotCount: 0
    }
};

// 默认自定义配置（狗）
export const DEFAULT_DOG_CUSTOMIZATION: PetCustomization = {
    breed: 'German Shepherd',
    size: {
        scale: 1.0,
        bodyLength: 1.0,
        legLength: 1.0,
        tailLength: 1.0,
        headSize: 1.0
    },
    fur: {
        primaryColor: '#8B4513',
        secondaryColor: '#000000',
        pattern: 'bicolor',
        length: 'medium',
        texture: 'smooth',
        glossiness: 0.5
    },
    face: {
        eyeColor: '#654321',
        eyeSize: 1.0,
        earSize: 1.0,
        earShape: 'pointed',
        noseColor: '#000000',
        muzzleLength: 1.0,
        whiskerLength: 0
    },
    body: {
        muscularity: 0.7,
        fatness: 0.4,
        neckThickness: 1.0,
        chestWidth: 1.0
    },
    markings: {
        hasChestSpot: false,
        hasPaws: false,
        hasFaceMask: false,
        hasStripes: false,
        spotCount: 0
    }
};

// 根据品种获取推荐配置
export function getRecommendedCustomization(
    species: 'cat' | 'dog',
    breed: string
): PetCustomization {
    const baseConfig = species === 'cat' ? DEFAULT_CAT_CUSTOMIZATION : DEFAULT_DOG_CUSTOMIZATION;
    const recommendations: Record<string, Partial<PetCustomization>> = {
        // 猫咪品种
        'Tabby': {
            fur: {
                primaryColor: '#FFA54F',
                secondaryColor: '#8B4513',
                pattern: 'striped',
                length: 'short',
                texture: 'smooth',
                glossiness: 0.6
            }
        },
        'Persian': {
            fur: {
                primaryColor: '#FFFFFF',
                pattern: 'solid',
                length: 'long',
                texture: 'fluffy',
                glossiness: 0.7
            },
            face: {
                eyeColor: '#FFA500',
                eyeSize: 1.0,
                earSize: 0.9,
                earShape: 'rounded' as const,
                noseColor: '#FF69B4',
                muzzleLength: 0.8,
                whiskerLength: 1.0
            }
        },
        'Siamese': {
            fur: {
                primaryColor: '#F5DEB3',
                secondaryColor: '#8B7355',
                pattern: 'bicolor',
                length: 'short',
                texture: 'smooth',
                glossiness: 0.8
            },
            face: {
                eyeColor: '#0000FF',
                eyeSize: 1.0,
                earSize: 1.1,
                earShape: 'pointed' as const,
                noseColor: '#8B4513',
                muzzleLength: 1.0,
                whiskerLength: 1.0
            }
        },

        // 狗狗品种
        'German Shepherd': {
            fur: {
                primaryColor: '#8B4513',
                secondaryColor: '#000000',
                pattern: 'bicolor',
                length: 'medium',
                texture: 'smooth',
                glossiness: 0.5
            },
            body: {
                muscularity: 0.8,
                fatness: 0.3,
                neckThickness: 1.0,
                chestWidth: 1.1
            }
        },
        'Husky': {
            fur: {
                primaryColor: '#696969',
                secondaryColor: '#FFFFFF',
                pattern: 'bicolor',
                length: 'medium',
                texture: 'fluffy',
                glossiness: 0.6
            },
            face: {
                eyeColor: '#87CEEB',
                eyeSize: 1.0,
                earSize: 1.0,
                earShape: 'pointed' as const,
                noseColor: '#000000',
                muzzleLength: 1.0,
                whiskerLength: 1.0
            }
        },
        'Golden Retriever': {
            fur: {
                primaryColor: '#DAA520',
                pattern: 'solid',
                length: 'long',
                texture: 'fluffy',
                glossiness: 0.7
            },
            face: {
                eyeColor: '#8B4513',
                eyeSize: 1.0,
                earSize: 1.1,
                earShape: 'floppy' as const,
                noseColor: '#000000',
                muzzleLength: 1.1,
                whiskerLength: 0.8
            },
            body: {
                muscularity: 0.6,
                fatness: 0.5,
                neckThickness: 1.0,
                chestWidth: 1.0
            }
        },
        'Corgi': {
            size: {
                scale: 0.8,
                bodyLength: 1.2,
                legLength: 0.6,
                tailLength: 0.9,
                headSize: 1.0
            },
            fur: {
                primaryColor: '#DAA520',
                secondaryColor: '#FFFFFF',
                pattern: 'bicolor',
                length: 'medium',
                texture: 'smooth',
                glossiness: 0.6
            }
        }
    };

    const recommendation = recommendations[breed] || {};

    // 深度合并推荐配置和默认配置
    const defaultMarkings = {
        hasChestSpot: false,
        hasPaws: false,
        hasFaceMask: false,
        hasStripes: false,
        spotCount: 0
    };

    const merged: PetCustomization = {
        ...baseConfig,
        breed: breed || baseConfig.breed,
        size: { ...baseConfig.size, ...recommendation.size },
        fur: { ...baseConfig.fur, ...recommendation.fur },
        face: { ...baseConfig.face, ...recommendation.face },
        body: { ...baseConfig.body, ...recommendation.body },
        markings: {
            hasChestSpot: recommendation.markings?.hasChestSpot ?? baseConfig.markings?.hasChestSpot ?? defaultMarkings.hasChestSpot,
            hasPaws: recommendation.markings?.hasPaws ?? baseConfig.markings?.hasPaws ?? defaultMarkings.hasPaws,
            hasFaceMask: recommendation.markings?.hasFaceMask ?? baseConfig.markings?.hasFaceMask ?? defaultMarkings.hasFaceMask,
            hasStripes: recommendation.markings?.hasStripes ?? baseConfig.markings?.hasStripes ?? defaultMarkings.hasStripes,
            spotCount: recommendation.markings?.spotCount ?? baseConfig.markings?.spotCount ?? defaultMarkings.spotCount
        }
    };

    return merged;
}

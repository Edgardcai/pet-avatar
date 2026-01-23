// 宠物3D模型配置
export interface PetModel {
    id: string;
    name: string;
    species: 'cat' | 'dog';
    breed: string;
    path: string;
    thumbnail: string;
    animations: string[];
    tags: string[];
    size: 'small' | 'medium' | 'large';
}

// 真实3D模型库
export const REALISTIC_PET_MODELS: PetModel[] = [
    // === 猫咪模型 ===
    {
        id: 'cat_tabby_01',
        name: '虎斑猫',
        species: 'cat',
        breed: 'Tabby',
        path: '/models/realistic/cat/cat_tabby.glb',
        thumbnail: '/models/realistic/cat/cat_tabby_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'lie', 'groom', 'stretch'],
        tags: ['short-hair', 'striped', 'common', 'friendly'],
        size: 'medium'
    },
    {
        id: 'cat_persian_01',
        name: '波斯猫',
        species: 'cat',
        breed: 'Persian',
        path: '/models/realistic/cat/cat_persian.glb',
        thumbnail: '/models/realistic/cat/cat_persian_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'lie'],
        tags: ['long-hair', 'fluffy', 'elegant', 'calm'],
        size: 'medium'
    },
    {
        id: 'cat_siamese_01',
        name: '暹罗猫',
        species: 'cat',
        breed: 'Siamese',
        path: '/models/realistic/cat/cat_siamese.glb',
        thumbnail: '/models/realistic/cat/cat_siamese_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'jump', 'play'],
        tags: ['short-hair', 'slender', 'blue-eyes', 'vocal'],
        size: 'medium'
    },
    {
        id: 'cat_british_01',
        name: '英国短毛猫',
        species: 'cat',
        breed: 'British Shorthair',
        path: '/models/realistic/cat/cat_british.glb',
        thumbnail: '/models/realistic/cat/cat_british_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'lie'],
        tags: ['short-hair', 'round-face', 'calm', 'chubby'],
        size: 'large'
    },
    {
        id: 'cat_maine_01',
        name: '缅因猫',
        species: 'cat',
        breed: 'Maine Coon',
        path: '/models/realistic/cat/cat_maine.glb',
        thumbnail: '/models/realistic/cat/cat_maine_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'lie', 'climb'],
        tags: ['long-hair', 'large', 'tufted-ears', 'gentle'],
        size: 'large'
    },

    // === 狗狗模型 ===
    {
        id: 'dog_shepherd_01',
        name: '德国牧羊犬',
        species: 'dog',
        breed: 'German Shepherd',
        path: '/models/realistic/dog/dog_shepherd.glb',
        thumbnail: '/models/realistic/dog/dog_shepherd_thumb.jpg',
        animations: ['idle', 'walk', 'run', 'sit', 'lie', 'bark', 'alert'],
        tags: ['large', 'working-dog', 'loyal', 'intelligent'],
        size: 'large'
    },
    {
        id: 'dog_husky_01',
        name: '西伯利亚哈士奇',
        species: 'dog',
        breed: 'Husky',
        path: '/models/realistic/dog/dog_husky.glb',
        thumbnail: '/models/realistic/dog/dog_husky_thumb.jpg',
        animations: ['idle', 'walk', 'run', 'sit', 'howl', 'play'],
        tags: ['medium', 'energetic', 'blue-eyes', 'vocal'],
        size: 'medium'
    },
    {
        id: 'dog_golden_01',
        name: '金毛寻回犬',
        species: 'dog',
        breed: 'Golden Retriever',
        path: '/models/realistic/dog/dog_golden.glb',
        thumbnail: '/models/realistic/dog/dog_golden_thumb.jpg',
        animations: ['idle', 'walk', 'run', 'sit', 'lie', 'wag-tail', 'fetch', 'swim'],
        tags: ['large', 'friendly', 'family-dog', 'gentle'],
        size: 'large'
    },
    {
        id: 'dog_corgi_01',
        name: '威尔士柯基',
        species: 'dog',
        breed: 'Corgi',
        path: '/models/realistic/dog/dog_corgi.glb',
        thumbnail: '/models/realistic/dog/dog_corgi_thumb.jpg',
        animations: ['idle', 'walk', 'run', 'sit', 'bark'],
        tags: ['small', 'short-legs', 'cute', 'energetic'],
        size: 'small'
    },
    {
        id: 'dog_poodle_01',
        name: '贵宾犬',
        species: 'dog',
        breed: 'Poodle',
        path: '/models/realistic/dog/dog_poodle.glb',
        thumbnail: '/models/realistic/dog/dog_poodle_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'jump', 'dance'],
        tags: ['medium', 'curly-hair', 'intelligent', 'elegant'],
        size: 'medium'
    },
    {
        id: 'dog_bulldog_01',
        name: '英国斗牛犬',
        species: 'dog',
        breed: 'Bulldog',
        path: '/models/realistic/dog/dog_bulldog.glb',
        thumbnail: '/models/realistic/dog/dog_bulldog_thumb.jpg',
        animations: ['idle', 'walk', 'sit', 'lie'],
        tags: ['medium', 'stocky', 'calm', 'wrinkled'],
        size: 'medium'
    }
];

// 根据品种获取模型
export function getModelByBreed(species: 'cat' | 'dog', breed?: string): PetModel | null {
    if (breed) {
        const model = REALISTIC_PET_MODELS.find(
            m => m.species === species && m.breed === breed
        );
        if (model) return model;
    }

    // 如果没有找到具体品种，尝试使用realistic目录中的通用模型
    // 这会尝试加载任何名为 <species>*.glb 的文件
    const genericModel: PetModel = {
        id: `${species}_generic`,
        name: species === 'cat' ? '通用猫咪模型' : '通用狗狗模型',
        species: species,
        breed: 'Generic',
        path: `/models/realistic/${species}/${species === 'cat' ? 'BengalCat' : 'dog'}.glb`,
        thumbnail: '',
        animations: ['idle', 'walk', 'sit'],
        tags: ['generic'],
        size: 'medium'
    };

    return genericModel;
}

// 根据ID获取模型
export function getModelById(id: string): PetModel | undefined {
    return REALISTIC_PET_MODELS.find(m => m.id === id);
}

// 获取所有品种选项
export function getBreedOptions(species: 'cat' | 'dog'): string[] {
    return REALISTIC_PET_MODELS
        .filter(m => m.species === species)
        .map(m => m.breed);
}

// 获取所有某个物种的模型
export function getModelsBySpecies(species: 'cat' | 'dog'): PetModel[] {
    return REALISTIC_PET_MODELS.filter(m => m.species === species);
}

// 根据标签搜索模型
export function searchModelsByTag(tag: string): PetModel[] {
    return REALISTIC_PET_MODELS.filter(m => m.tags.includes(tag));
}

// 根据体型筛选
export function filterBySize(size: 'small' | 'medium' | 'large'): PetModel[] {
    return REALISTIC_PET_MODELS.filter(m => m.size === size);
}

// 品种信息映射（中英文对照）
export const BREED_INFO: Record<string, { name_zh: string; description: string }> = {
    // 猫咪
    'Tabby': {
        name_zh: '虎斑猫',
        description: '最常见的家猫品种，性格友好活泼，适应力强'
    },
    'Persian': {
        name_zh: '波斯猫',
        description: '长毛优雅猫种，性格温顺安静，需要定期梳理'
    },
    'Siamese': {
        name_zh: '暹罗猫',
        description: '蓝眼睛的苗条猫种，非常活跃爱说话，与主人互动性强'
    },
    'British Shorthair': {
        name_zh: '英国短毛猫',
        description: '圆脸圆眼的可爱猫种，性格独立但友好'
    },
    'Maine Coon': {
        name_zh: '缅因猫',
        description: '体型最大的家猫品种，性格温和友善，有"温柔巨人"之称'
    },

    // 狗狗
    'German Shepherd': {
        name_zh: '德国牧羊犬',
        description: '聪明忠诚的工作犬，警觉性高，是优秀的家庭守卫犬'
    },
    'Husky': {
        name_zh: '西伯利亚哈士奇',
        description: '精力旺盛的雪橇犬，蓝眼迷人，性格活泼爱玩但有些倔强'
    },
    'Golden Retriever': {
        name_zh: '金毛寻回犬',
        description: '最受欢迎的家庭犬之一，性格温顺友好，对儿童很有耐心'
    },
    'Corgi': {
        name_zh: '威尔士柯基',
        description: '短腿长身的可爱犬种，聪明活泼，表情丰富'
    },
    'Poodle': {
        name_zh: '贵宾犬',
        description: '智商排名第二的犬种，卷毛优雅，不易掉毛'
    },
    'Bulldog': {
        name_zh: '英国斗牛犬',
        description: '憨厚可爱的犬种，性格温和稳重，适合公寓饲养'
    }
};

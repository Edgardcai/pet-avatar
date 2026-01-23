// backend-node/src/routes/photo3d.ts
// 照片生成3D的API路由

import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { photo3DService } from '../services/photo3DService';
import { prisma } from '../prisma';

const router = express.Router();

// 配置multer用于文件上传
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB限制
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('只支持 JPEG, PNG, WebP 格式的图片'));
        }
    }
});

/**
 * POST /api/photo3d/upload
 * 上传宠物照片并生成3D模型
 */
router.post('/upload', upload.single('photo'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: '请上传照片' });
        }

        const { petId, petName, species } = req.body;

        if (!petName || !species) {
            return res.status(400).json({ error: '请提供宠物名称和物种' });
        }

        console.log('[Photo3D API] 收到照片上传:', req.file.originalname);

        // 生成保存路径
        const timestamp = Date.now();
        const filename = `${species}_${petName}_${timestamp}.glb`;
        const uploadDir = path.join(process.cwd(), '../frontend/public/models/generated');

        // 确保目录存在
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const savePath = path.join(uploadDir, filename);

        // 创建异步任务
        const task = await photo3DService.generateModelFromPhoto(
            req.file.buffer,
            req.file.originalname,
            {
                enablePBR: true,
                topology: 'triangle',
                targetPolycount: 10000,
                aiModel: 'meshy-2'
            }
        );

        // 如果提供了petId，关联到宠物
        if (petId) {
            await prisma.pet.update({
                where: { id: parseInt(petId) },
                data: {
                    appearance: JSON.stringify({
                        generatedModel: true,
                        taskId: task.id,
                        modelPath: `/models/generated/${filename}`
                    })
                }
            });
        }

        res.json({
            success: true,
            taskId: task.id,
            status: task.status,
            message: '照片已上传，正在生成3D模型...',
            estimatedTime: '约2-5分钟'
        });

    } catch (error: any) {
        console.error('[Photo3D API] 上传失败:', error);
        res.status(500).json({
            error: error.message || '照片处理失败',
            details: error.response?.data
        });
    }
});

/**
 * GET /api/photo3d/status/:taskId
 * 查询3D生成任务状态
 */
router.get('/status/:taskId', async (req: Request, res: Response) => {
    try {
        const { taskId } = req.params;

        const status = await photo3DService.getTaskStatus(taskId);

        res.json({
            success: true,
            taskId,
            status: status.status,
            progress: status.progress ? Math.round(status.progress * 100) : 0,
            modelUrl: status.model_url,
            thumbnailUrl: status.thumbnail_url,
            error: status.error_message
        });

    } catch (error: any) {
        console.error('[Photo3D API] 查询状态失败:', error);
        res.status(500).json({
            error: '查询失败',
            details: error.message
        });
    }
});

/**
 * POST /api/photo3d/download/:taskId
 * 下载完成的3D模型
 */
router.post('/download/:taskId', async (req: Request, res: Response) => {
    try {
        const { taskId } = req.params;
        const { petId, filename } = req.body;

        // 查询任务状态
        const status = await photo3DService.getTaskStatus(taskId);

        if (status.status !== 'succeeded') {
            return res.status(400).json({
                error: '模型尚未生成完成',
                status: status.status
            });
        }

        if (!status.model_url) {
            return res.status(500).json({ error: '模型URL不可用' });
        }

        // 下载模型
        const uploadDir = path.join(process.cwd(), '../frontend/public/models/generated');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const savePath = path.join(uploadDir, filename || `model_${taskId}.glb`);
        const modelPath = await photo3DService.downloadModel(status.model_url, savePath);

        // 更新宠物数据
        if (petId) {
            await prisma.pet.update({
                where: { id: parseInt(petId) },
                data: {
                    appearance: JSON.stringify({
                        generatedModel: true,
                        taskId,
                        modelPath: `/models/generated/${path.basename(modelPath)}`,
                        thumbnailUrl: status.thumbnail_url
                    })
                }
            });
        }

        res.json({
            success: true,
            modelPath: `/models/generated/${path.basename(modelPath)}`,
            thumbnailUrl: status.thumbnail_url
        });

    } catch (error: any) {
        console.error('[Photo3D API] 下载失败:', error);
        res.status(500).json({
            error: '下载失败',
            details: error.message
        });
    }
});

/**
 * GET /api/photo3d/check
 * 检查照片生成3D服务是否可用
 */
router.get('/check', async (req: Request, res: Response) => {
    try {
        const available = await photo3DService.checkAvailability();

        res.json({
            available,
            message: available ? '服务可用' : 'Meshy.ai API密钥未配置或服务不可用',
            apiConfigured: !!process.env.MESHY_API_KEY
        });

    } catch (error: any) {
        res.json({
            available: false,
            error: error.message
        });
    }
});

export default router;

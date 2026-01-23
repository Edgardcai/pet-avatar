// backend-node/src/services/photo3DService.ts
// 照片转3D服务 - 集成Meshy.ai API

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const MESHY_API_KEY = process.env.MESHY_API_KEY || '';
const MESHY_API_BASE = 'https://api.meshy.ai/v1';

interface MeshyImageTo3DRequest {
    image_url?: string;
    image_file?: Buffer;
    enable_pbr: boolean;
    topology: 'quad' | 'triangle';
    target_polycount?: number;
    ai_model?: 'meshy-1' | 'meshy-2';
}

interface MeshyTaskResponse {
    id: string;
    status: 'pending' | 'processing' | 'succeeded' | 'failed';
    model_url?: string;
    thumbnail_url?: string;
    progress?: number;
    error_message?: string;
}

export class Photo3DService {
    private apiKey: string;
    private baseUrl: string;

    constructor() {
        this.apiKey = MESHY_API_KEY;
        this.baseUrl = MESHY_API_BASE;

        if (!this.apiKey) {
            console.warn('⚠️ MESHY_API_KEY 未设置，照片生成3D功能将不可用');
        }
    }

    /**
     * 从照片生成3D模型
     * @param imageBuffer 图片Buffer
     * @param filename 文件名
     * @param options 生成选项
     */
    async generateModelFromPhoto(
        imageBuffer: Buffer,
        filename: string,
        options: {
            enablePBR?: boolean;
            topology?: 'quad' | 'triangle';
            targetPolycount?: number;
            aiModel?: 'meshy-1' | 'meshy-2';
        } = {}
    ): Promise<MeshyTaskResponse> {
        if (!this.apiKey) {
            throw new Error('Meshy.ai API密钥未配置');
        }

        try {
            console.log('[Photo3D] 开始生成3D模型:', filename);

            // 创建FormData
            const formData = new FormData();
            formData.append('image_file', imageBuffer, {
                filename: filename,
                contentType: 'image/jpeg'
            });
            formData.append('enable_pbr', String(options.enablePBR ?? true));
            formData.append('topology', options.topology || 'triangle');

            if (options.targetPolycount) {
                formData.append('target_polycount', String(options.targetPolycount));
            }

            if (options.aiModel) {
                formData.append('ai_model', options.aiModel);
            }

            // 发送请求到Meshy.ai
            const response = await axios.post(
                `${this.baseUrl}/image-to-3d`,
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        ...formData.getHeaders()
                    },
                    timeout: 30000
                }
            );

            console.log('[Photo3D] 任务已创建:', response.data.id);
            return response.data;

        } catch (error: any) {
            console.error('[Photo3D] 生成失败:', error.response?.data || error.message);
            throw new Error(`照片生成3D失败: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * 通过URL生成3D模型
     * @param imageUrl 图片URL
     * @param options 生成选项
     */
    async generateModelFromUrl(
        imageUrl: string,
        options: {
            enablePBR?: boolean;
            topology?: 'quad' | 'triangle';
            targetPolycount?: number;
        } = {}
    ): Promise<MeshyTaskResponse> {
        if (!this.apiKey) {
            throw new Error('Meshy.ai API密钥未配置');
        }

        try {
            console.log('[Photo3D] 从URL生成3D模型:', imageUrl);

            const response = await axios.post(
                `${this.baseUrl}/image-to-3d`,
                {
                    image_url: imageUrl,
                    enable_pbr: options.enablePBR ?? true,
                    topology: options.topology || 'triangle',
                    target_polycount: options.targetPolycount || 10000
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 30000
                }
            );

            console.log('[Photo3D] 任务已创建:', response.data.id);
            return response.data;

        } catch (error: any) {
            console.error('[Photo3D] 生成失败:', error.response?.data || error.message);
            throw new Error(`URL生成3D失败: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * 查询任务状态
     * @param taskId 任务ID
     */
    async getTaskStatus(taskId: string): Promise<MeshyTaskResponse> {
        if (!this.apiKey) {
            throw new Error('Meshy.ai API密钥未配置');
        }

        try {
            const response = await axios.get(
                `${this.baseUrl}/image-to-3d/${taskId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`
                    },
                    timeout: 10000
                }
            );

            return response.data;

        } catch (error: any) {
            console.error('[Photo3D] 查询状态失败:', error.response?.data || error.message);
            throw new Error(`查询任务状态失败: ${error.message}`);
        }
    }

    /**
     * 下载生成的3D模型
     * @param modelUrl 模型URL
     * @param savePath 保存路径
     */
    async downloadModel(modelUrl: string, savePath: string): Promise<string> {
        try {
            console.log('[Photo3D] 下载模型:', modelUrl);

            const response = await axios.get(modelUrl, {
                responseType: 'arraybuffer',
                timeout: 60000
            });

            // 确保目录存在
            const dir = path.dirname(savePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            // 保存文件
            fs.writeFileSync(savePath, response.data);
            console.log('[Photo3D] 模型已保存:', savePath);

            return savePath;

        } catch (error: any) {
            console.error('[Photo3D] 下载失败:', error.message);
            throw new Error(`下载模型失败: ${error.message}`);
        }
    }

    /**
     * 轮询任务直到完成
     * @param taskId 任务ID
     * @param maxAttempts 最大尝试次数（默认60次，约5分钟）
     * @param interval 轮询间隔（毫秒，默认5秒）
     */
    async waitForCompletion(
        taskId: string,
        maxAttempts: number = 60,
        interval: number = 5000
    ): Promise<MeshyTaskResponse> {
        console.log('[Photo3D] 开始轮询任务状态:', taskId);

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const status = await this.getTaskStatus(taskId);

            console.log(`[Photo3D] 任务状态 (${attempt}/${maxAttempts}):`, status.status,
                status.progress ? `${Math.round(status.progress * 100)}%` : '');

            if (status.status === 'succeeded') {
                console.log('[Photo3D] 任务完成！模型URL:', status.model_url);
                return status;
            }

            if (status.status === 'failed') {
                throw new Error(`任务失败: ${status.error_message || '未知错误'}`);
            }

            // 等待后继续轮询
            if (attempt < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, interval));
            }
        }

        throw new Error('任务超时：生成时间过长，请稍后查询');
    }

    /**
     * 完整流程：上传照片 → 等待生成 → 下载模型
     * @param imageBuffer 图片Buffer
     * @param filename 文件名
     * @param savePath 模型保存路径
     */
    async processPhotoToModel(
        imageBuffer: Buffer,
        filename: string,
        savePath: string
    ): Promise<{ taskId: string; modelPath: string; thumbnailUrl?: string }> {
        // 1. 创建任务
        const task = await this.generateModelFromPhoto(imageBuffer, filename, {
            enablePBR: true,
            topology: 'triangle',
            targetPolycount: 10000,  // 适合实时渲染的面数
            aiModel: 'meshy-2'        // 使用最新模型
        });

        // 2. 等待完成
        const result = await this.waitForCompletion(task.id);

        if (!result.model_url) {
            throw new Error('模型URL未返回');
        }

        // 3. 下载模型
        const modelPath = await this.downloadModel(result.model_url, savePath);

        return {
            taskId: task.id,
            modelPath,
            thumbnailUrl: result.thumbnail_url
        };
    }

    /**
     * 检查服务可用性
     */
    async checkAvailability(): Promise<boolean> {
        if (!this.apiKey) {
            return false;
        }

        try {
            // 简单的健康检查（Meshy.ai可能没有专门的健康检查端点，这里可以查询一个不存在的任务）
            await axios.get(`${this.baseUrl}/image-to-3d/health-check`, {
                headers: { 'Authorization': `Bearer ${this.apiKey}` },
                timeout: 5000,
                validateStatus: () => true  // 接受任何状态码
            });
            return true;
        } catch {
            return false;
        }
    }
}

export const photo3DService = new Photo3DService();

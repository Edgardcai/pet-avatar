// frontend/src/components/TaskProgressModal.tsx
// 3D生成任务进度显示组件

import { useState, useEffect } from 'react';

interface Props {
    isOpen: boolean;
    taskId: string;
    petName: string;
    species: 'cat' | 'dog';
    onComplete: (modelPath: string) => void;
    onClose: () => void;
}

interface TaskStatus {
    status: 'pending' | 'processing' | 'succeeded' | 'failed';
    progress: number;
    modelUrl?: string;
    thumbnailUrl?: string;
    error?: string;
}

export default function TaskProgressModal({
    isOpen,
    taskId,
    petName,
    species,
    onComplete,
    onClose
}: Props) {
    const [status, setStatus] = useState<TaskStatus>({
        status: 'pending',
        progress: 0
    });
    const [error, setError] = useState('');

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

    useEffect(() => {
        if (!isOpen || !taskId) return;

        let intervalId: ReturnType<typeof setInterval>;

        const checkStatus = async () => {
            try {
                const response = await fetch(`${API_BASE}/photo3d/status/${taskId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || '查询失败');
                }

                setStatus({
                    status: data.status,
                    progress: data.progress || 0,
                    modelUrl: data.modelUrl,
                    thumbnailUrl: data.thumbnailUrl,
                    error: data.error
                });

                // 成功完成
                if (data.status === 'succeeded' && data.modelUrl) {
                    clearInterval(intervalId);
                    await downloadModel();
                }

                // 失败
                if (data.status === 'failed') {
                    clearInterval(intervalId);
                    setError(data.error || '生成失败');
                }

            } catch (err: any) {
                console.error('[TaskProgress] 查询失败:', err);
                setError(err.message);
            }
        };

        // 立即查询一次
        checkStatus();

        // 每5秒轮询一次
        intervalId = setInterval(checkStatus, 5000);

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [isOpen, taskId]);

    const downloadModel = async () => {
        try {
            const filename = `${species}_${petName}_${Date.now()}.glb`;

            const response = await fetch(`${API_BASE}/photo3d/download/${taskId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filename })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || '下载失败');
            }

            onComplete(data.modelPath);

        } catch (err: any) {
            console.error('[TaskProgress] 下载失败:', err);
            setError(err.message);
        }
    };

    if (!isOpen) return null;

    const getStatusText = () => {
        switch (status.status) {
            case 'pending':
                return '正在排队...';
            case 'processing':
                return '正在生成3D模型...';
            case 'succeeded':
                return '生成完成！';
            case 'failed':
                return '生成失败';
            default:
                return '未知状态';
        }
    };

    const getStatusIcon = () => {
        switch (status.status) {
            case 'pending':
                return '⏳';
            case 'processing':
                return '🔄';
            case 'succeeded':
                return '✅';
            case 'failed':
                return '❌';
            default:
                return '❓';
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: 16,
                padding: 32,
                maxWidth: 450,
                width: '90%',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>
                    {getStatusIcon()}
                </div>

                <h2 style={{ margin: '0 0 8px 0', color: '#1f2937', fontSize: 24 }}>
                    {getStatusText()}
                </h2>

                <p style={{ margin: '0 0 24px 0', color: '#6b7280', fontSize: 14 }}>
                    为 <strong>{petName}</strong> 生成专属3D模型
                </p>

                {/* 进度条 */}
                {(status.status === 'pending' || status.status === 'processing') && (
                    <div style={{ marginBottom: 24 }}>
                        <div style={{
                            width: '100%',
                            height: 8,
                            backgroundColor: '#e5e7eb',
                            borderRadius: 4,
                            overflow: 'hidden',
                            marginBottom: 8
                        }}>
                            <div style={{
                                width: `${status.progress}%`,
                                height: '100%',
                                backgroundColor: '#3b82f6',
                                borderRadius: 4,
                                transition: 'width 0.5s ease'
                            }} />
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: '#9ca3af' }}>
                            {status.progress}% 完成
                        </p>
                    </div>
                )}

                {/* 缩略图预览 */}
                {status.thumbnailUrl && (
                    <div style={{ marginBottom: 20 }}>
                        <img
                            src={status.thumbnailUrl}
                            alt="预览"
                            style={{
                                maxWidth: '100%',
                                borderRadius: 8,
                                border: '1px solid #e5e7eb'
                            }}
                        />
                    </div>
                )}

                {/* 错误信息 */}
                {error && (
                    <div style={{
                        padding: 12,
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: 8,
                        color: '#dc2626',
                        fontSize: 14,
                        marginBottom: 20
                    }}>
                        ⚠️ {error}
                    </div>
                )}

                {/* 状态说明 */}
                {status.status === 'processing' && (
                    <div style={{
                        padding: 16,
                        backgroundColor: '#f0f9ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: 8,
                        marginBottom: 20
                    }}>
                        <p style={{ margin: 0, fontSize: 13, color: '#1e40af', lineHeight: 1.6 }}>
                            💡 AI正在处理照片，通常需要2-5分钟
                            <br />
                            请保持页面打开...
                        </p>
                    </div>
                )}

                {status.status === 'succeeded' && (
                    <div style={{
                        padding: 16,
                        backgroundColor: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        borderRadius: 8,
                        marginBottom: 20
                    }}>
                        <p style={{ margin: 0, fontSize: 13, color: '#15803d', lineHeight: 1.6 }}>
                            🎉 3D模型已生成完成！
                            <br />
                            正在下载到本地...
                        </p>
                    </div>
                )}

                {/* 关闭按钮（仅在完成或失败时显示） */}
                {(status.status === 'succeeded' || status.status === 'failed') && (
                    <button
                        onClick={onClose}
                        style={{
                            width: '100%',
                            padding: '12px 24px',
                            border: 'none',
                            borderRadius: 8,
                            backgroundColor: status.status === 'succeeded' ? '#10b981' : '#ef4444',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 600,
                            transition: 'all 0.2s'
                        }}
                    >
                        {status.status === 'succeeded' ? '查看3D模型' : '关闭'}
                    </button>
                )}

                {/* 处理中显示取消按钮 */}
                {(status.status === 'pending' || status.status === 'processing') && (
                    <button
                        onClick={onClose}
                        style={{
                            width: '100%',
                            padding: '12px 24px',
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            backgroundColor: 'white',
                            color: '#6b7280',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 500
                        }}
                    >
                        后台继续
                    </button>
                )}
            </div>
        </div>
    );
}

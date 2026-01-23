// frontend/src/components/PhotoUploadModal.tsx
// 照片上传组件 - 生成3D宠物

import { useState, useRef } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (taskId: string, petName: string, species: 'cat' | 'dog') => void;
    petId?: number;
}

export default function PhotoUploadModal({ isOpen, onClose, onSuccess, petId }: Props) {
    const [petName, setPetName] = useState('');
    const [species, setSpecies] = useState<'cat' | 'dog'>('cat');
    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>('');
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 检查文件类型
        if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
            setError('请上传 JPG、PNG 或 WebP 格式的图片');
            return;
        }

        // 检查文件大小（10MB）
        if (file.size > 10 * 1024 * 1024) {
            setError('图片大小不能超过 10MB');
            return;
        }

        setPhoto(file);
        setError('');

        // 生成预览
        const reader = new FileReader();
        reader.onload = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleUpload = async () => {
        if (!photo || !petName.trim()) {
            setError('请填写宠物名称并选择照片');
            return;
        }

        setUploading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('photo', photo);
            formData.append('petName', petName.trim());
            formData.append('species', species);
            if (petId) {
                formData.append('petId', String(petId));
            }

            const response = await fetch(`${API_BASE}/photo3d/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || '上传失败');
            }

            console.log('[PhotoUpload] 上传成功:', data);
            onSuccess(data.taskId, petName, species);
            onClose();

        } catch (err: any) {
            console.error('[PhotoUpload] 上传失败:', err);
            setError(err.message || '上传失败，请重试');
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        if (!uploading) {
            setPhoto(null);
            setPreview('');
            setPetName('');
            setError('');
            onClose();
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
                maxWidth: 500,
                width: '90%',
                maxHeight: '90vh',
                overflow: 'auto',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
                <h2 style={{ margin: '0 0 24px 0', color: '#1f2937', fontSize: 24 }}>
                    📸 上传宠物照片生成3D模型
                </h2>

                <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', marginBottom: 8, color: '#374151', fontWeight: 500 }}>
                        宠物名称 *
                    </label>
                    <input
                        type="text"
                        value={petName}
                        onChange={(e) => setPetName(e.target.value)}
                        placeholder="例如：小白、旺财"
                        disabled={uploading}
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            fontSize: 14,
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', marginBottom: 8, color: '#374151', fontWeight: 500 }}>
                        宠物种类 *
                    </label>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button
                            onClick={() => setSpecies('cat')}
                            disabled={uploading}
                            style={{
                                flex: 1,
                                padding: '12px',
                                border: species === 'cat' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                                borderRadius: 8,
                                backgroundColor: species === 'cat' ? '#dbeafe' : 'white',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                fontSize: 14,
                                fontWeight: 500,
                                color: species === 'cat' ? '#1e40af' : '#6b7280'
                            }}
                        >
                            🐱 猫咪
                        </button>
                        <button
                            onClick={() => setSpecies('dog')}
                            disabled={uploading}
                            style={{
                                flex: 1,
                                padding: '12px',
                                border: species === 'dog' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                                borderRadius: 8,
                                backgroundColor: species === 'dog' ? '#dbeafe' : 'white',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                fontSize: 14,
                                fontWeight: 500,
                                color: species === 'dog' ? '#1e40af' : '#6b7280'
                            }}
                        >
                            🐶 狗狗
                        </button>
                    </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', marginBottom: 8, color: '#374151', fontWeight: 500 }}>
                        宠物照片 *
                    </label>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleFileChange}
                        disabled={uploading}
                        style={{ display: 'none' }}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        style={{
                            width: '100%',
                            padding: 16,
                            border: '2px dashed #d1d5db',
                            borderRadius: 8,
                            backgroundColor: '#f9fafb',
                            cursor: uploading ? 'not-allowed' : 'pointer',
                            fontSize: 14,
                            color: '#6b7280',
                            transition: 'all 0.2s'
                        }}
                    >
                        {photo ? `✓ ${photo.name}` : '📁 点击选择照片'}
                    </button>
                    <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 8, marginBottom: 0 }}>
                        支持 JPG、PNG、WebP 格式，最大 10MB
                    </p>
                </div>

                {preview && (
                    <div style={{ marginBottom: 20 }}>
                        <img
                            src={preview}
                            alt="预览"
                            style={{
                                width: '100%',
                                borderRadius: 8,
                                border: '1px solid #e5e7eb'
                            }}
                        />
                    </div>
                )}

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

                <div style={{
                    padding: 16,
                    backgroundColor: '#f0f9ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: 8,
                    marginBottom: 20
                }}>
                    <p style={{ margin: 0, fontSize: 13, color: '#1e40af', lineHeight: 1.6 }}>
                        💡 <strong>提示：</strong>
                        <br />• 选择清晰、正面的宠物照片效果最佳
                        <br />• 生成3D模型需要 2-5 分钟
                        <br />• 生成完成后会自动显示
                    </p>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                    <button
                        onClick={handleClose}
                        disabled={uploading}
                        style={{
                            flex: 1,
                            padding: '12px 24px',
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            backgroundColor: 'white',
                            cursor: uploading ? 'not-allowed' : 'pointer',
                            fontSize: 14,
                            fontWeight: 500,
                            color: '#6b7280',
                            opacity: uploading ? 0.5 : 1
                        }}
                    >
                        取消
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={uploading || !photo || !petName.trim()}
                        style={{
                            flex: 1,
                            padding: '12px 24px',
                            border: 'none',
                            borderRadius: 8,
                            backgroundColor: uploading || !photo || !petName.trim() ? '#9ca3af' : '#3b82f6',
                            color: 'white',
                            cursor: uploading || !photo || !petName.trim() ? 'not-allowed' : 'pointer',
                            fontSize: 14,
                            fontWeight: 600,
                            transition: 'all 0.2s'
                        }}
                    >
                        {uploading ? '上传中...' : '开始生成 🚀'}
                    </button>
                </div>
            </div>
        </div>
    );
}

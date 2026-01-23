import { useState, useEffect } from 'react';
import PhotoUploadModal from './PhotoUploadModal';
import TaskProgressModal from './TaskProgressModal';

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

interface PetListProps {
  onSelectPet: (pet: Pet) => void;
  selectedPetId?: number;
}

export default function PetList({ onSelectPet, selectedPetId }: PetListProps) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPhotoUploadModal, setShowPhotoUploadModal] = useState(false);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [taskPetInfo, setTaskPetInfo] = useState<{ name: string; species: 'cat' | 'dog' } | null>(null);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const response = await fetch(`${API_BASE}/pets`);
      if (response.ok) {
        const data = await response.json();
        setPets(data);
      }
    } catch (error) {
      console.error('加载宠物列表失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createPet = async (petData: { name: string; species: 'cat' | 'dog' }) => {
    try {
      const response = await fetch(`${API_BASE}/pets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petData)
      });

      if (response.ok) {
        const newPet = await response.json();
        setPets(prev => [...prev, newPet]);
        setShowCreateModal(false);
        onSelectPet(newPet);
      }
    } catch (error) {
      console.error('创建宠物失败:', error);
    }
  };

  const deletePet = async (petId: number) => {
    if (!confirm('确定要删除这个宠物吗？')) return;

    try {
      const response = await fetch(`${API_BASE}/pets/${petId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setPets(prev => prev.filter(p => p.id !== petId));
      }
    } catch (error) {
      console.error('删除宠物失败:', error);
    }
  };

  const handlePhotoUploadSuccess = (taskId: string, petName: string, species: 'cat' | 'dog') => {
    setShowPhotoUploadModal(false);
    setCurrentTaskId(taskId);
    setTaskPetInfo({ name: petName, species });
  };

  const handleTaskComplete = async (modelPath: string) => {
    // 重新加载宠物列表
    await loadPets();

    // 如果有新创建的宠物，自动选中它
    const newPet = pets.find(p => p.name === taskPetInfo?.name);
    if (newPet) {
      onSelectPet(newPet);
    }

    setCurrentTaskId(null);
    setTaskPetInfo(null);
  };

  const handleTaskClose = () => {
    setCurrentTaskId(null);
    setTaskPetInfo(null);
  };

  if (isLoading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>加载中...</div>;
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 头部 */}
      <div style={{
        padding: 16,
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: '#f9fafb'
      }}>
        <h2 style={{ margin: 0, color: '#1f2937' }}>我的宠物</h2>
        <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#6b7280' }}>
          {pets.length} 只宠物
        </p>
      </div>

      {/* 宠物列表 */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 8
      }}>
        {pets.map(pet => (
          <div
            key={pet.id}
            onClick={() => onSelectPet(pet)}
            style={{
              padding: 12,
              borderRadius: 8,
              backgroundColor: selectedPetId === pet.id ? '#dbeafe' : 'white',
              border: selectedPetId === pet.id ? '2px solid #3b82f6' : '1px solid #e5e7eb',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#1f2937' }}>
                  {pet.name}
                  <span style={{
                    marginLeft: 8,
                    fontSize: 12,
                    padding: '2px 8px',
                    backgroundColor: pet.species === 'cat' ? '#fef3c7' : '#dbeafe',
                    borderRadius: 12,
                    color: pet.species === 'cat' ? '#92400e' : '#1e40af'
                  }}>
                    {pet.species === 'cat' ? '🐱 猫' : '🐶 狗'}
                  </span>
                </div>
                {pet.breed && (
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                    {pet.breed}
                  </div>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deletePet(pet.id);
                }}
                style={{
                  padding: '4px 8px',
                  fontSize: 12,
                  color: '#ef4444',
                  backgroundColor: 'transparent',
                  border: '1px solid #fecaca',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                删除
              </button>
            </div>

            {/* 性格预览 */}
            {pet.persona && (
              <div style={{
                marginTop: 8,
                display: 'flex',
                gap: 4,
                flexWrap: 'wrap'
              }}>
                {pet.persona.emotionality > 0.7 && (
                  <span style={{
                    fontSize: 10,
                    padding: '2px 6px',
                    backgroundColor: '#fce7f3',
                    borderRadius: 4,
                    color: '#9f1239'
                  }}>
                    情感丰富
                  </span>
                )}
                {pet.persona.extraversion > 0.7 && (
                  <span style={{
                    fontSize: 10,
                    padding: '2px 6px',
                    backgroundColor: '#dbeafe',
                    borderRadius: 4,
                    color: '#1e40af'
                  }}>
                    外向
                  </span>
                )}
                {pet.persona.agreeableness > 0.7 && (
                  <span style={{
                    fontSize: 10,
                    padding: '2px 6px',
                    backgroundColor: '#d1fae5',
                    borderRadius: 4,
                    color: '#065f46'
                  }}>
                    温顺
                  </span>
                )}
              </div>
            )}
          </div>
        ))}

        {pets.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: 40,
            color: '#9ca3af'
          }}>
            <p>还没有宠物</p>
            <p style={{ fontSize: 12 }}>点击下方按钮创建第一只宠物吧！</p>
          </div>
        )}
      </div>

      {/* 创建按钮 */}
      <div style={{ padding: 12, borderTop: '1px solid #e5e7eb' }}>
        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            width: '100%',
            padding: 12,
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 8
          }}
        >
          + 创建新宠物
        </button>

        <button
          onClick={() => setShowPhotoUploadModal(true)}
          style={{
            width: '100%',
            padding: 12,
            backgroundColor: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          📸 从照片生成3D模型
        </button>
      </div>

      {/* 创建宠物模态框 */}
      {showCreateModal && (
        <CreatePetModal
          onClose={() => setShowCreateModal(false)}
          onCreate={createPet}
        />
      )}

      {/* 照片上传模态框 */}
      {showPhotoUploadModal && (
        <PhotoUploadModal
          isOpen={showPhotoUploadModal}
          onClose={() => setShowPhotoUploadModal(false)}
          onSuccess={handlePhotoUploadSuccess}
        />
      )}

      {/* 任务进度模态框 */}
      {currentTaskId && taskPetInfo && (
        <TaskProgressModal
          isOpen={!!currentTaskId}
          taskId={currentTaskId}
          petName={taskPetInfo.name}
          species={taskPetInfo.species}
          onComplete={handleTaskComplete}
          onClose={handleTaskClose}
        />
      )}
    </div>
  );
}

function CreatePetModal({
  onClose,
  onCreate
}: {
  onClose: () => void;
  onCreate: (pet: { name: string; species: 'cat' | 'dog' }) => void;
}) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'cat' | 'dog'>('cat');

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: 24,
        borderRadius: 12,
        width: 400,
        maxWidth: '90%'
      }}>
        <h3 style={{ marginTop: 0, color: '#1f2937' }}>创建新宠物</h3>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#374151' }}>
            宠物名字
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：咪咪、旺财"
            style={{
              width: '100%',
              padding: 10,
              border: '1px solid #d1d5db',
              borderRadius: 8,
              fontSize: 14
            }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#374151' }}>
            宠物类型
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => setSpecies('cat')}
              style={{
                flex: 1,
                padding: 12,
                border: species === 'cat' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                borderRadius: 8,
                backgroundColor: species === 'cat' ? '#dbeafe' : 'white',
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              🐱 猫咪
            </button>
            <button
              onClick={() => setSpecies('dog')}
              style={{
                flex: 1,
                padding: 12,
                border: species === 'dog' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                borderRadius: 8,
                backgroundColor: species === 'dog' ? '#dbeafe' : 'white',
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              🐶 狗狗
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: 12,
              backgroundColor: '#f3f4f6',
              color: '#374151',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 14
            }}
          >
            取消
          </button>
          <button
            onClick={() => name && onCreate({ name, species })}
            disabled={!name}
            style={{
              flex: 1,
              padding: 12,
              backgroundColor: name ? '#3b82f6' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: name ? 'pointer' : 'not-allowed',
              fontSize: 14,
              fontWeight: 600
            }}
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
}

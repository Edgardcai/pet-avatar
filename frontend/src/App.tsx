import { useState } from 'react';
import ThreeSceneAdvanced from './components/ThreeSceneAdvanced';
import PetList from './components/PetList';
import PetChat from './components/PetChat';
import PetCustomizationPanel from './components/PetCustomizationPanel';
import { PetCustomization, getRecommendedCustomization } from './types/petCustomization';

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

export default function App() {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [actionText, setActionText] = useState<string>(''); // 动作描述文本
  const [emotion, setEmotion] = useState<string>('neutral'); // 情绪状态
  const [customization, setCustomization] = useState<PetCustomization | undefined>();
  const [showCustomization, setShowCustomization] = useState(false);

  // 当选择新宠物时，重置自定义参数
  const handleSelectPet = (pet: Pet | null) => {
    setSelectedPet(pet);
    if (pet) {
      const recommended = getRecommendedCustomization(pet.species, pet.breed || '');
      setCustomization(recommended);
    } else {
      setCustomization(undefined);
    }
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '280px 1fr 360px',
      height: '100vh',
      backgroundColor: '#f9fafb'
    }}>
      {/* 左侧：宠物列表 */}
      <div style={{
        borderRight: '1px solid #e5e7eb',
        backgroundColor: 'white'
      }}>
        <PetList
          onSelectPet={handleSelectPet}
          selectedPetId={selectedPet?.id}
        />
      </div>

      {/* 中间：3D场景 */}
      <div style={{ position: 'relative' }}>
        {selectedPet ? (
          <>
            <ThreeSceneAdvanced
              pet={selectedPet}
              actionText={actionText}
              emotion={emotion}
              customization={customization}
            />
            <div style={{
              position: 'absolute',
              top: 16,
              left: 16,
              padding: 12,
              backgroundColor: 'white',
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ margin: 0, color: '#1f2937' }}>{selectedPet.name}</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#6b7280' }}>
                {selectedPet.species === 'cat' ? '🐱 猫咪' : '🐶 狗狗'}
                {selectedPet.breed && ` · ${selectedPet.breed}`}
              </p>
            </div>

            {/* 自定义按钮 */}
            <button
              onClick={() => setShowCustomization(!showCustomization)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                padding: '8px 16px',
                backgroundColor: showCustomization ? '#3b82f6' : 'white',
                color: showCustomization ? 'white' : '#1f2937',
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                transition: 'all 0.3s'
              }}
            >
              🎨 {showCustomization ? '关闭自定义' : '自定义外观'}
            </button>

            {/* 自定义面板 */}
            {showCustomization && customization && (
              <div style={{
                position: 'absolute',
                top: 72,
                right: 16,
                width: 340,
                maxHeight: 'calc(100vh - 120px)',
                overflow: 'auto',
                backgroundColor: 'white',
                borderRadius: 12,
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                zIndex: 10
              }}>
                <PetCustomizationPanel
                  species={selectedPet.species}
                  customization={customization}
                  onCustomizationChange={setCustomization}
                  onBreedChange={(newBreed) => {
                    setSelectedPet({ ...selectedPet, breed: newBreed });
                  }}
                />
              </div>
            )}
          </>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            flexDirection: 'column',
            color: '#9ca3af'
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🐾</div>
            <p>请从左侧选择或创建一只宠物</p>
          </div>
        )}
      </div>

      {/* 右侧：聊天界面 */}
      <div style={{
        borderLeft: '1px solid #e5e7eb',
        backgroundColor: 'white'
      }}>
        {selectedPet ? (
          <PetChat
            petId={selectedPet.id}
            petName={selectedPet.name}
            species={selectedPet.species}
            onActionChange={setActionText}
            onEmotionChange={setEmotion}
          />
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: '#9ca3af'
          }}>
            <p>选择一只宠物开始聊天</p>
          </div>
        )}
      </div>
    </div>
  );
}

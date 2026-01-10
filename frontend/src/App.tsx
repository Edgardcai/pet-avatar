import { useState } from 'react';
import ThreeSceneEnhanced from './components/ThreeSceneEnhanced';
import PetList from './components/PetList';
import PetChat from './components/PetChat';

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
  const [actionText, setActionText] = useState<string>(''); // 新增：动作描述文本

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
          onSelectPet={setSelectedPet}
          selectedPetId={selectedPet?.id}
        />
      </div>

      {/* 中间：3D场景 */}
      <div style={{ position: 'relative' }}>
        {selectedPet ? (
          <>
            <ThreeSceneEnhanced pet={selectedPet} actionText={actionText} />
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

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'pet';
  content: string;
  emotion?: string;
  timestamp: Date;
}

interface PetChatProps {
  petId: number;
  petName: string;
  species: 'cat' | 'dog';
  onActionChange?: (action: string) => void; // 回调函数传递动作
  onEmotionChange?: (emotion: string) => void; // 回调函数传递情绪
}

export default function PetChat({ petId, petName, species, onActionChange, onEmotionChange }: PetChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string>('neutral');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 发送消息
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/pets/${petId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputMessage })
      });

      if (!response.ok) {
        throw new Error('对话请求失败');
      }

      const data = await response.json();

      // 如果有动作描述，传递给父组件显示在3D场景中
      if (data.action && onActionChange) {
        onActionChange(data.action);
      }

      // 传递情绪状态给父组件
      if (data.emotion && onEmotionChange) {
        onEmotionChange(data.emotion);
      }

      const petMessage: Message = {
        role: 'pet',
        content: data.response,
        emotion: data.emotion,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, petMessage]);
      setCurrentEmotion(data.emotion || 'neutral');

    } catch (error) {
      console.error('对话失败:', error);
      const errorMessage: Message = {
        role: 'pet',
        content: `${petName}似乎没听懂...（对话失败）`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 快捷消息
  const quickMessages = species === 'cat'
    ? ['喵~', '来玩吧！', '想你啦', '你真可爱']
    : ['汪汪！', '我们去散步吧', '想吃零食吗', '好喜欢你'];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: '#f9fafb',
      borderRadius: 8
    }}>
      {/* 聊天头部 */}
      <div style={{
        padding: 16,
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: 'white',
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8
      }}>
        <h3 style={{ margin: 0, color: '#1f2937' }}>和{petName}聊天</h3>
        <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#6b7280' }}>
          当前情绪：{currentEmotion}
        </p>
      </div>

      {/* 消息列表 */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}>
        {messages.length === 0 && (
          <div style={{
            textAlign: 'center',
            color: '#9ca3af',
            marginTop: 40
          }}>
            <p>开始和{petName}对话吧！</p>
            <p style={{ fontSize: 12 }}>试试说："你好" 或 "想玩吗？"</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 8
            }}
          >
            <div style={{
              maxWidth: '70%',
              padding: '10px 14px',
              borderRadius: 12,
              backgroundColor: msg.role === 'user' ? '#3b82f6' : '#ffffff',
              color: msg.role === 'user' ? 'white' : '#1f2937',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              border: msg.role === 'pet' ? '1px solid #e5e7eb' : 'none'
            }}>
              <div style={{ fontSize: 14, lineHeight: 1.5 }}>
                {msg.content}
              </div>
              {msg.emotion && (
                <div style={{
                  fontSize: 11,
                  color: '#9ca3af',
                  marginTop: 4
                }}>
                  情绪：{msg.emotion}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{
              padding: '10px 14px',
              borderRadius: 12,
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              color: '#6b7280'
            }}>
              {petName}正在思考...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 快捷消息 */}
      <div style={{
        padding: '8px 16px',
        display: 'flex',
        gap: 8,
        overflowX: 'auto',
        backgroundColor: '#f3f4f6'
      }}>
        {quickMessages.map((msg, idx) => (
          <button
            key={idx}
            onClick={() => setInputMessage(msg)}
            style={{
              padding: '6px 12px',
              fontSize: 12,
              border: '1px solid #d1d5db',
              borderRadius: 16,
              backgroundColor: 'white',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {msg}
          </button>
        ))}
      </div>

      {/* 输入框 */}
      <div style={{
        padding: 16,
        borderTop: '1px solid #e5e7eb',
        backgroundColor: 'white',
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        display: 'flex',
        gap: 8
      }}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder={`对${petName}说点什么...`}
          disabled={isLoading}
          style={{
            flex: 1,
            padding: '10px 14px',
            border: '1px solid #d1d5db',
            borderRadius: 20,
            fontSize: 14,
            outline: 'none'
          }}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !inputMessage.trim()}
          style={{
            padding: '10px 20px',
            backgroundColor: isLoading || !inputMessage.trim() ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: 20,
            cursor: isLoading || !inputMessage.trim() ? 'not-allowed' : 'pointer',
            fontSize: 14,
            fontWeight: 500
          }}
        >
          发送
        </button>
      </div>
    </div>
  );
}

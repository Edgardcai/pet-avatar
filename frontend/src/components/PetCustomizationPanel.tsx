import { useState, useEffect } from 'react';
import {
    PetCustomization,
    DEFAULT_CAT_CUSTOMIZATION,
    DEFAULT_DOG_CUSTOMIZATION,
    COLOR_PRESETS
} from '../types/petCustomization';
import { getBreedOptions } from '../config/petModels';

interface Props {
    species: 'cat' | 'dog';
    customization: PetCustomization;
    onCustomizationChange: (customization: PetCustomization) => void;
    onBreedChange?: (breed: string) => void;
}

export default function PetCustomizationPanel({
    species,
    customization: initialCustomization,
    onCustomizationChange,
    onBreedChange
}: Props) {
    const [customization, setCustomization] = useState<PetCustomization>(initialCustomization);
    const [isExpanded, setIsExpanded] = useState(true);

    // 当外部customization变化时同步
    useEffect(() => {
        setCustomization(initialCustomization);
    }, [initialCustomization]);

    const handleChange = (path: string, value: any) => {
        const keys = path.split('.');
        const updated = { ...customization };

        let current: any = updated;
        for (let i = 0; i < keys.length - 1; i++) {
            current[keys[i]] = { ...current[keys[i]] };
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;

        setCustomization(updated);
        onCustomizationChange(updated);
    };

    const applyColorPreset = (presetName: string) => {
        const preset = species === 'cat'
            ? COLOR_PRESETS.cat[presetName as keyof typeof COLOR_PRESETS.cat]
            : COLOR_PRESETS.dog[presetName as keyof typeof COLOR_PRESETS.dog];

        if (preset) {
            handleChange('fur', {
                ...customization.fur,
                ...preset
            });
        }
    };

    const breeds = getBreedOptions(species);

    return (
        <div style={{
            padding: 16,
            backgroundColor: 'white',
            borderRadius: 8,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            maxHeight: '80vh',
            overflowY: 'auto'
        }}>
            {/* 标题 */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
                cursor: 'pointer'
            }} onClick={() => setIsExpanded(!isExpanded)}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                    🎨 外观自定义
                </h3>
                <span style={{ fontSize: 12, color: '#666' }}>
                    {isExpanded ? '▼' : '▶'}
                </span>
            </div>

            {isExpanded && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* 品种选择 */}
                    <Section title="品种">
                        <Select
                            value={customization.breed}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                                const newBreed = e.target.value;
                                handleChange('breed', newBreed);
                                onBreedChange?.(newBreed);
                            }}
                        >
                            {breeds.map(breed => (
                                <option key={breed} value={breed}>{breed}</option>
                            ))}
                        </Select>
                    </Section>

                    {/* 毛色方案快捷选择 */}
                    <Section title="毛色方案">
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {Object.keys(species === 'cat' ? COLOR_PRESETS.cat : COLOR_PRESETS.dog).map(presetName => (
                                <button
                                    key={presetName}
                                    onClick={() => applyColorPreset(presetName)}
                                    style={{
                                        padding: '6px 12px',
                                        fontSize: 12,
                                        border: '1px solid #ddd',
                                        borderRadius: 4,
                                        backgroundColor: 'white',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {presetName}
                                </button>
                            ))}
                        </div>
                    </Section>

                    {/* 基础毛色 */}
                    <Section title="主毛色">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input
                                type="color"
                                value={customization.fur.primaryColor}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fur.primaryColor', e.target.value)}
                                style={{ width: 50, height: 30, border: 'none', cursor: 'pointer' }}
                            />
                            <span style={{ fontSize: 12, color: '#666' }}>
                                {customization.fur.primaryColor}
                            </span>
                        </div>
                    </Section>

                    {/* 次要毛色 */}
                    {(customization.fur.pattern !== 'solid') && (
                        <Section title="次要毛色">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                    type="color"
                                    value={customization.fur.secondaryColor || '#FFFFFF'}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fur.secondaryColor', e.target.value)}
                                    style={{ width: 50, height: 30, border: 'none', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: 12, color: '#666' }}>
                                    {customization.fur.secondaryColor || '#FFFFFF'}
                                </span>
                            </div>
                        </Section>
                    )}

                    {/* 花纹类型 */}
                    <Section title="花纹类型">
                        <Select
                            value={customization.fur.pattern}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('fur.pattern', e.target.value)}
                        >
                            <option value="solid">纯色</option>
                            <option value="striped">条纹</option>
                            <option value="spotted">斑点</option>
                            <option value="bicolor">双色</option>
                            <option value="tricolor">三色</option>
                            <option value="calico">花斑</option>
                            <option value="tuxedo">燕尾服</option>
                            <option value="tabby">虎斑</option>
                            <option value="tortoiseshell">玳瑁</option>
                        </Select>
                    </Section>

                    {/* 毛发长度 */}
                    <Section title="毛发长度">
                        <Select
                            value={customization.fur.length}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleChange('fur.length', e.target.value)}
                        >
                            <option value="short">短毛</option>
                            <option value="medium">中毛</option>
                            <option value="long">长毛</option>
                        </Select>
                    </Section>

                    {/* 光泽度 */}
                    <Section title={`光泽度: ${customization.fur.glossiness.toFixed(2)}`}>
                        <Slider
                            min={0}
                            max={1}
                            step={0.1}
                            value={customization.fur.glossiness}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('fur.glossiness', parseFloat(e.target.value))}
                        />
                    </Section>

                    {/* 体型大小 */}
                    <Section title={`体型大小: ${customization.size.scale.toFixed(2)}`}>
                        <Slider
                            min={0.5}
                            max={1.5}
                            step={0.1}
                            value={customization.size.scale}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('size.scale', parseFloat(e.target.value))}
                        />
                    </Section>

                    {/* 胖瘦 */}
                    <Section title={`胖瘦: ${getFatnessLabel(customization.body.fatness)}`}>
                        <Slider
                            min={0}
                            max={1}
                            step={0.1}
                            value={customization.body.fatness}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('body.fatness', parseFloat(e.target.value))}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#999', marginTop: 4 }}>
                            <span>瘦</span>
                            <span>标准</span>
                            <span>胖</span>
                        </div>
                    </Section>

                    {/* 肌肉感 */}
                    <Section title={`肌肉感: ${customization.body.muscularity.toFixed(2)}`}>
                        <Slider
                            min={0}
                            max={1}
                            step={0.1}
                            value={customization.body.muscularity}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('body.muscularity', parseFloat(e.target.value))}
                        />
                    </Section>

                    {/* 眼睛颜色 */}
                    <Section title="眼睛颜色">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input
                                type="color"
                                value={customization.face.eyeColor}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('face.eyeColor', e.target.value)}
                                style={{ width: 50, height: 30, border: 'none', cursor: 'pointer' }}
                            />
                            <span style={{ fontSize: 12, color: '#666' }}>
                                {customization.face.eyeColor}
                            </span>
                        </div>
                    </Section>

                    {/* 耳朵大小 */}
                    <Section title={`耳朵大小: ${customization.face.earSize.toFixed(2)}`}>
                        <Slider
                            min={0.8}
                            max={1.2}
                            step={0.1}
                            value={customization.face.earSize}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('face.earSize', parseFloat(e.target.value))}
                        />
                    </Section>

                    {/* 特殊标记 */}
                    <Section title="特殊标记">
                        <Checkbox
                            label="胸前白斑"
                            checked={customization.markings?.hasChestSpot || false}
                            onChange={(checked) => handleChange('markings.hasChestSpot', checked)}
                        />
                        <Checkbox
                            label="白色爪子"
                            checked={customization.markings?.hasPaws || false}
                            onChange={(checked) => handleChange('markings.hasPaws', checked)}
                        />
                    </Section>

                    {/* 重置按钮 */}
                    <button
                        onClick={() => {
                            const defaultCustom = species === 'cat'
                                ? DEFAULT_CAT_CUSTOMIZATION
                                : DEFAULT_DOG_CUSTOMIZATION;
                            setCustomization(defaultCustom);
                            onCustomizationChange(defaultCustom);
                        }}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#f3f4f6',
                            border: '1px solid #d1d5db',
                            borderRadius: 6,
                            cursor: 'pointer',
                            fontSize: 14
                        }}
                    >
                        🔄 重置为默认
                    </button>
                </div>
            )}
        </div>
    );
}

// 辅助组件
function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <label style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 500,
                color: '#374151',
                marginBottom: 8
            }}>
                {title}
            </label>
            {children}
        </div>
    );
}

function Select({ value, onChange, children }: any) {
    return (
        <select
            value={value}
            onChange={onChange}
            style={{
                width: '100%',
                padding: '6px 10px',
                border: '1px solid #d1d5db',
                borderRadius: 6,
                fontSize: 13,
                backgroundColor: 'white',
                cursor: 'pointer'
            }}
        >
            {children}
        </select>
    );
}

function Slider({ min, max, step, value, onChange }: any) {
    return (
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={onChange}
            style={{
                width: '100%',
                height: 4,
                borderRadius: 2,
                outline: 'none',
                cursor: 'pointer'
            }}
        />
    );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
    return (
        <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            marginBottom: 8,
            cursor: 'pointer'
        }}>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                style={{ cursor: 'pointer' }}
            />
            {label}
        </label>
    );
}

function getFatnessLabel(value: number): string {
    if (value < 0.3) return '瘦';
    if (value < 0.7) return '标准';
    return '胖';
}

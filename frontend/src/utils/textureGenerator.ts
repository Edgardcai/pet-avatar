/**
 * 纹理生成器 - 使用Canvas API生成真实的程序化纹理
 */
import * as THREE from 'three';

/**
 * 生成毛发纹理
 */
export function generateFurTexture(baseColor: number, furLength: 'short' | 'medium' | 'long' = 'medium'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 基础颜色
  const color = new THREE.Color(baseColor);
  const r = Math.floor(color.r * 255);
  const g = Math.floor(color.g * 255);
  const b = Math.floor(color.b * 255);

  // 填充背景
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, 512, 512);

  // 添加毛发纹理
  const furDensity = furLength === 'short' ? 3000 : furLength === 'medium' ? 5000 : 7000;
  const furOpacity = furLength === 'short' ? 0.3 : furLength === 'medium' ? 0.5 : 0.7;

  for (let i = 0; i < furDensity; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const length = 2 + Math.random() * (furLength === 'short' ? 3 : furLength === 'medium' ? 5 : 8);
    const angle = Math.random() * Math.PI * 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // 创建渐变毛发
    const gradient = ctx.createLinearGradient(0, 0, length, 0);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
    gradient.addColorStop(0.5, `rgba(${r + 20}, ${g + 20}, ${b + 20}, ${furOpacity})`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 0.5 + Math.random() * 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();

    ctx.restore();
  }

  // 添加噪点
  const imageData = ctx.getImageData(0, 0, 512, 512);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 20;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);

  return texture;
}

/**
 * 生成眼睛纹理
 */
export function generateEyeTexture(color: string, species: 'cat' | 'dog'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const centerX = 128;
  const centerY = 128;

  // 巩膜（眼白）
  const scleraGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 120);
  scleraGradient.addColorStop(0, '#ffffff');
  scleraGradient.addColorStop(1, '#e8e8e8');
  ctx.fillStyle = scleraGradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
  ctx.fill();

  if (species === 'cat') {
    // 猫眼 - 椭圆形虹膜
    const irisGradient = ctx.createRadialGradient(centerX, centerY, 40, centerX, centerY, 100);
    irisGradient.addColorStop(0, color);
    irisGradient.addColorStop(0.7, color);
    irisGradient.addColorStop(1, '#1a1a1a');

    ctx.fillStyle = irisGradient;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 100, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    // 猫瞳孔 - 垂直条形
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(centerX - 8, centerY - 70);
    ctx.lineTo(centerX + 8, centerY - 70);
    ctx.lineTo(centerX + 12, centerY + 70);
    ctx.lineTo(centerX - 12, centerY + 70);
    ctx.closePath();
    ctx.fill();

    // 眼神光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(centerX - 25, centerY - 25, 15, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + 30, centerY - 30, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 狗眼 - 圆形虹膜
    const irisGradient = ctx.createRadialGradient(centerX, centerY, 30, centerX, centerY, 95);
    irisGradient.addColorStop(0, color);
    irisGradient.addColorStop(0.8, color);
    irisGradient.addColorStop(1, '#2a2a2a');

    ctx.fillStyle = irisGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 95, 0, Math.PI * 2);
    ctx.fill();

    // 圆形瞳孔
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 45, 0, Math.PI * 2);
    ctx.fill();

    // 眼神光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(centerX - 30, centerY - 30, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + 35, centerY - 25, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * 生成鼻子纹理
 */
export function generateNoseTexture(isCat: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const baseColor = isCat ? '#ffb6c1' : '#3d2314';

  // 渐变背景
  const gradient = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
  gradient.addColorStop(0, baseColor);
  gradient.addColorStop(1, isCat ? '#ff9eb0' : '#2a1a0e');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  if (!isCat) {
    // 狗鼻子纹理 - 添加凹凸感
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * 128;
      const y = Math.random() * 128;
      ctx.fillRect(x, y, 1, 1);
    }

    // 鼻头沟槽
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 20);
    ctx.lineTo(64, 108);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(20, 64);
    ctx.lineTo(108, 64);
    ctx.stroke();
  } else {
    // 猫鼻子 - 光滑质感
    const highlight = ctx.createRadialGradient(50, 50, 0, 50, 50, 30);
    highlight.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = highlight;
    ctx.fillRect(0, 0, 128, 128);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * 生成舌头纹理
 */
export function generateTongueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // 粉红色渐变
  const gradient = ctx.createLinearGradient(0, 0, 128, 128);
  gradient.addColorStop(0, '#ff9999');
  gradient.addColorStop(0.5, '#ff7777');
  gradient.addColorStop(1, '#ff5555');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  // 添加纹理
  ctx.fillStyle = 'rgba(200, 100, 100, 0.3)';
  for (let i = 0; i < 1000; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    ctx.fillRect(x, y, 1, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * 生成地面纹理
 */
export function generateGroundTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 基础颜色
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, 512, 512);

  // 添加纹理
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const size = Math.random() * 2;
    const gray = 200 + Math.random() * 55;
    ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
    ctx.fillRect(x, y, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);

  return texture;
}

/**
 * 根据颜色代码获取眼睛颜色
 */
export function getEyeColorCode(baseColor: number): string {
  const color = new THREE.Color(baseColor);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);

  // 根据基础颜色选择眼睛颜色
  if (hsl.l > 0.7) {
    return '#8B4513'; // 浅色动物用棕色眼睛
  } else if (hsl.l > 0.4) {
    return '#DAA520'; // 中等颜色用金色
  } else {
    return '#2F4F4F'; // 深色动物用深绿色
  }
}

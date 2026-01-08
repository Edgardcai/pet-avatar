// 简易 WebRTC + WebSocket 信令客户端
export async function createClient() {
  const SIGNALING_WS = (import.meta as any).env?.VITE_SIGNALING_WS || 'ws://localhost:8000/ws/signaling'

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }]
  })

  const ws = new WebSocket(SIGNALING_WS)

  ws.onmessage = async (evt) => {
    const msg = JSON.parse(evt.data)
    if (msg.type === 'answer') {
      await pc.setRemoteDescription(msg.sdp)
    } else if (msg.type === 'ice') {
      try { await pc.addIceCandidate(msg.candidate) } catch {}
    }
  }

  pc.onicecandidate = (ev) => {
    if (ev.candidate) ws.send(JSON.stringify({ type: 'ice', candidate: ev.candidate }))
  }

  // 创建 SDP Offer 并通过信令发送到后端
  const offer = await pc.createOffer({ offerToReceiveAudio: true })
  await pc.setLocalDescription(offer)

  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'offer', sdp: offer }))
  }

  // 接收后端返回的音频流（可选：attach 到 <audio>）
  pc.ontrack = (ev) => {
    const audioEl = document.querySelector('audio#remote') as HTMLAudioElement | null
    if (audioEl) {
      audioEl.srcObject = ev.streams[0]
      audioEl.play().catch(() => {})
    }
  }

  return { pc, ws }
}

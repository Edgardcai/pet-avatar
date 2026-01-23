import express from 'express'
import cors from 'cors'
import { WebSocketServer } from 'ws'
import { prisma } from './prisma'
import petsRouter from './routes/pets'
import photo3dRouter from './routes/photo3d'

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' })) // 增加限制以支持图片上传

app.use('/api/pets', petsRouter)
app.use('/api/photo3d', photo3dRouter)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Pet Avatar Node backend running' })
})

const server = app.listen(process.env.PORT || 3000, () => {
  console.log('HTTP listening on', (server.address() as any).port)
})

// 简易信令WS（仅回显 answer/ice）
const wss = new WebSocketServer({ server, path: '/ws' })
wss.on('connection', (ws) => {
  ws.on('message', async (data) => {
    try {
      const msg = JSON.parse(data.toString())
      if (msg.type === 'offer') {
        const answer = { type: 'answer', sdp: msg.sdp }
        ws.send(JSON.stringify(answer))
      } else if (msg.type === 'ice') {
        ws.send(JSON.stringify({ type: 'ice', candidate: msg.candidate }))
      } else {
        ws.send(JSON.stringify({ type: 'error', message: 'unsupported message' }))
      }
    } catch (e: any) {
      ws.send(JSON.stringify({ type: 'error', message: e?.message || 'unknown' }))
    }
  })
})

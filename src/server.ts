
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import morgan from 'morgan'
import { PrismaClient } from '@prisma/client'
import authMiddleware from './middlewares/authMiddleware'
import adminMiddleware from './middlewares/adminMiddleware'
import { speciesController, collectionController, chestController } from './controllers'

const app = express()
const prisma = new PrismaClient()
const PORT = Number(process.env.PORT || 8080)
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change'
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET || 'replace-me'

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(morgan('tiny'))

// Shopify Webhook (raw body)
app.post('/webhooks/orders/create', express.raw({ type: 'application/json' }), async (req: any, res) => {
  try {
    // Implement your HMAC validation and Shopify order processing here
    res.status(200).send('ok')
  } catch (e) {
    res.status(500).send('err')
  }
})

// Auth Link
app.post('/auth/link', async (req, res) => {
  const { shopifyCustomerId, email, displayName } = req.body || {}
  if (!shopifyCustomerId) return res.status(400).json({ error: 'shopifyCustomerId required' })
  const user = await prisma.user.upsert({
    where: { shopifyCustomerId },
    update: { email, displayName },
    create: { shopifyCustomerId, email, displayName }
  })
  const token = jwt.sign({ userId: user.id, shopifyCustomerId }, JWT_SECRET, { expiresIn: '30d' })
  res.json({ token, user: { id: user.id, email: user.email, displayName: user.displayName } })
})

// Routes
app.use('/species', speciesController)
app.use('/collection', authMiddleware, collectionController)
app.use('/daily-chest', authMiddleware, chestController)

app.use(express.static(path.join(__dirname, 'public')))

app.get('/health', (_req, res) => res.json({ ok: true }))

app.listen(PORT, () => console.log(`API running on port ${PORT}`))

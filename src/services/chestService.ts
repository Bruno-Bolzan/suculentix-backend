
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const openDailyChest = async (req, res) => {
  const userId = req.user.userId
  try {
    const chest = await prisma.dailyChest.upsert({ where: { userId }, update: {}, create: { userId } })
    const last = chest.lastOpenedAt ? new Date(chest.lastOpenedAt) : null
    const now = new Date()
    const canOpen = !last || now.toDateString() !== last.toDateString()
    if (!canOpen) return res.status(429).json({ error: 'Already opened today' })
    const all = await prisma.species.findMany({ where: { available: true } })
    const owned = await prisma.userSpecies.findMany({ where: { userId }, select: { speciesId: true } })
    const ownedIds = new Set(owned.map(o => o.speciesId))
    const candidates = all.filter(s => !ownedIds.has(s.id))
    if (candidates.length === 0) return res.json({ ok: true, message: 'All species unlocked' })
    const weightMap: Record<string, number> = { common: 6, uncommon: 3, rare: 1, epic: 1 }
    const pool: typeof candidates = [] as any
    candidates.forEach(s => { const w = weightMap[s.rarity] ?? 2; for (let i=0;i<w;i++) (pool as any).push(s) })
    const prize = pool[Math.floor(Math.random() * pool.length)]
    await prisma.$transaction(async (trx) => {
      await trx.dailyChest.update({ where: { userId }, data: { lastOpenedAt: now } })
      await trx.userSpecies.create({ data: { userId, speciesId: prize.id, source: 'DAILY_CHEST' } })
      await trx.pointLedger.create({ data: { userId, delta: 15, reason: 'daily_chest', meta: { speciesSlug: prize.slug } } })
      await trx.user.update({ where: { id: userId }, data: { points: { increment: 15 } } })
    })
    res.json({ ok: true, unlocked: { slug: prize.slug, name: prize.name } })
  } catch (e) {
    res.status(500).json({ error: 'Failed to open chest' })
  }
}

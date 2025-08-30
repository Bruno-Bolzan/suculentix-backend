
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getCollection = async (req, res) => {
  const userId = req.user.userId
  try {
    const [allSpecies, unlocked] = await Promise.all([
      prisma.species.findMany({ where: { available: true }, orderBy: { id: 'asc' } }),
      prisma.userSpecies.findMany({ where: { userId }, include: { species: true } })
    ])
    const unlockedIds = new Set(unlocked.map(u => u.speciesId))
    const progress = { total: allSpecies.length, unlocked: unlockedIds.size, percent: allSpecies.length ? Math.round((unlockedIds.size / allSpecies.length) * 100) : 0 }
    res.json({ progress, unlocked: unlocked.map(u => ({ id: u.speciesId, slug: u.species.slug, name: u.species.name, source: u.source, unlockedAt: u.unlockedAt })) })
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch collection' })
  }
}

export const unlockSpecies = async (req, res) => {
  const { speciesSlug, source } = req.body || {}
  if (!speciesSlug) return res.status(400).json({ error: 'speciesSlug required' })
  const species = await prisma.species.findUnique({ where: { slug: speciesSlug } })
  if (!species) return res.status(404).json({ error: 'Species not found' })
  const userId = req.user.userId
  const existing = await prisma.userSpecies.findFirst({ where: { userId, speciesId: species.id } })
  if (existing) return res.json({ ok: true, already: true })
  await prisma.$transaction(async (trx) => {
    await trx.userSpecies.create({ data: { userId, speciesId: species.id, source } })
    await trx.pointLedger.create({ data: { userId, delta: 25, reason: 'unlock', meta: { speciesSlug } } })
    await trx.user.update({ where: { id: userId }, data: { points: { increment: 25 } } })
  })
  res.json({ ok: true })
}


import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getSpecies = async (_req, res) => {
  try {
    const species = await prisma.species.findMany({ where: { available: true }, orderBy: { id: 'asc' } })
    res.json(species)
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch species' })
  }
}

export const getSpeciesBySlug = async (req, res) => {
  const { slug } = req.params
  try {
    const species = await prisma.species.findUnique({ where: { slug } })
    if (!species) return res.status(404).json({ error: 'Species not found' })
    res.json(species)
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch species' })
  }
}


import express from 'express'
import { getSpecies, getSpeciesBySlug } from '../services/speciesService'

const router = express.Router()

router.get('/', getSpecies)
router.get('/:slug', getSpeciesBySlug)

export default router

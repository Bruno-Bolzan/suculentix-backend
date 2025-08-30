
import express from 'express'
import { getCollection, unlockSpecies } from '../services/collectionService'

const router = express.Router()

router.get('/', getCollection)
router.post('/unlock', unlockSpecies)

export default router

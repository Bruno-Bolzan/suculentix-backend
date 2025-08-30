
import express from 'express'
import { openDailyChest } from '../services/chestService'

const router = express.Router()

router.post('/open', openDailyChest)

export default router

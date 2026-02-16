import { Router } from 'express'
import { getRecentLeaves, getEmployees, fixLeavesManager } from '../controllers/debugController'

const router = Router()

// No auth for quick dev inspection
router.get('/leaves', getRecentLeaves)
router.get('/employees', getEmployees)
router.post('/fix-leaves', fixLeavesManager)

export default router

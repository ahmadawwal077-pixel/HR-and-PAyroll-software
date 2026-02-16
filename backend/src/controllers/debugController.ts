import { Response } from 'express'
import LeaveRequest from '../models/LeaveRequest'
import Employee from '../models/Employee'
import { AuthRequest } from '../middleware/auth'

// Temporary debug endpoint: GET /api/debug/leaves?limit=20
export const getRecentLeaves = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt((req.query.limit as string) || '20')
    const leaves = await LeaveRequest.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()

    // Fetch employee documents for mapping
    const employeeIds = Array.from(new Set(leaves.map((l: any) => l.employee).filter(Boolean)))
    const employees = await Employee.find({ _id: { $in: employeeIds } }).select('firstName lastName email manager').lean()
    const empMap: any = {}
    employees.forEach((e: any) => { empMap[e._id] = e })

    // Attach employee info to leaves for inspection
    const enriched = leaves.map((l: any) => ({
      ...l,
      employeeInfo: empMap[l.employee] || null
    }))

    return res.status(200).json({ success: true, data: enriched })
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

// GET /api/debug/employees?limit=50
export const getEmployees = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt((req.query.limit as string) || '50')
    const employees = await (await import('../models/Employee')).default.find({}).limit(limit).lean()
    return res.status(200).json({ success: true, data: employees })
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

// POST /api/debug/fix-leaves?employeeId=...&managerId=...
export const fixLeavesManager = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, managerId } = req.query
    if (!employeeId || !managerId) return res.status(400).json({ success: false, message: 'employeeId and managerId are required' })
    const result = await LeaveRequest.updateMany({ employee: employeeId as string }, { $set: { manager: managerId as string } })
    return res.status(200).json({ success: true, result })
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

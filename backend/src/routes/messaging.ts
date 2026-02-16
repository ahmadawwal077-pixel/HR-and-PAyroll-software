import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { attachTenantContext } from '../middleware/multiTenancy'
import {
  sendMessage,
  getInbox,
  getUnreadCount,
  getRecentUnread,
  markAsRead,
  markMultipleAsRead,
  sendBulkMessage,
  getSent
} from '../controllers/messagingController'

const router = Router()

// All messaging routes require authentication and tenant context
router.use(authenticate)
router.use(attachTenantContext)

/**
 * Send a message to a single recipient
 * POST /api/messages/send
 * Body: { recipientId, subject, body }
 */
router.post('/send', sendMessage)

/**
 * Send a message to multiple recipients (bulk)
 * POST /api/messages/send-bulk
 * Body: { recipientIds: string[], subject, body }
 */
router.post('/send-bulk', sendBulkMessage)

/**
 * Get user's inbox (received messages)
 * GET /api/messages/inbox?page=1&limit=20&isRead=false
 */
router.get('/inbox', getInbox)

/**
 * Get sent messages
 * GET /api/messages/sent?page=1&limit=20
 */
router.get('/sent', getSent)

/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
router.get('/unread-count', getUnreadCount)

/**
 * Get recent unread messages (for notification dropdown)
 * GET /api/messages/recent-unread?limit=5
 */
router.get('/recent-unread', getRecentUnread)

/**
 * Mark a single message as read
 * PUT /api/messages/:messageId/read
 */
router.put('/:messageId/read', markAsRead)

/**
 * Mark multiple messages as read
 * PUT /api/messages/mark-read-batch
 * Body: { messageIds: string[] }
 */
router.put('/mark-read-batch', markMultipleAsRead)

export default router

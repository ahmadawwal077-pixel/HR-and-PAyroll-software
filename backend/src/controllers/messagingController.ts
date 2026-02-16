import { Response } from 'express'
import Message from '../models/Message'
import Employee from '../models/Employee'
import { AuthRequest } from '../middleware/auth'
import { logger } from '../utils/logger'

/**
 * Send a message from manager to employee
 * POST /api/messages/send
 */
const resolveEmployeeId = async (req: AuthRequest) => {
  // Prefer employeeId included in JWT (attached by auth middleware)
  const fromJwt = (req as any).employeeIdFromJWT
  if (fromJwt) return fromJwt

  // If req.user is an Employee-like object with employeeId property
  if (req.user && (req.user as any).employeeId) return (req.user as any).employeeId

  // As a fallback, try to find Employee by user's email and company
  try {
    if (req.user && (req.user as any).email) {
      const company = (req.user as any).company ? (req.user as any).company._id || (req.user as any).company : undefined
      const query: any = { email: (req.user as any).email }
      if (company) query.company = company
      const emp = await Employee.findOne(query).select('_id')
      return emp?._id?.toString() || null
    }
  } catch (err) {
    logger.warn('Failed to resolve employee id from user: ' + (err as any).message)
  }

  return null
}

export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { recipientId, subject, body } = req.body
    const senderId = await resolveEmployeeId(req)

    if (!senderId || !recipientId || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: 'senderId, recipientId, subject, and body are required'
      })
    }

    // Verify sender exists
    const sender = await Employee.findById(senderId)
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found'
      })
    }

    // Verify recipient exists
    const recipient = await Employee.findById(recipientId)
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      })
    }

    // Both should be in the same company
    if (sender.company.toString() !== recipient.company.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Cannot send messages across companies'
      })
    }

    const message = new Message({
      sender: senderId,
      recipient: recipientId,
      company: sender.company,
      subject: subject.trim(),
      body: body.trim(),
      isRead: false
    })

    await message.save()

    // Populate sender and recipient details for response
    await message.populate([
      { path: 'sender', select: 'firstName lastName email position' },
      { path: 'recipient', select: 'firstName lastName email position' }
    ])

    logger.info(`Message sent from ${senderId} to ${recipientId}`)

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message
    })
  } catch (err: any) {
    logger.error('Error sending message:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error sending message'
    })
  }
}

/**
 * Get all messages for the current user (received)
 * GET /api/messages/inbox
 * Query: page, limit, isRead (optional)
 */
export const getInbox = async (req: AuthRequest, res: Response) => {
  try {
    const recipientId = await resolveEmployeeId(req)
    const page = parseInt((req.query.page as string) || '1')
    const limit = parseInt((req.query.limit as string) || '20')
    const isRead = req.query.isRead as string | undefined

    if (!recipientId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    const skip = (page - 1) * limit
    const query: any = { recipient: recipientId }

    // Filter by read status if provided
    if (isRead === 'true' || isRead === 'false') {
      query.isRead = isRead === 'true'
    }

    const messages = await Message.find(query)
      .populate('sender', 'firstName lastName email position')
      .populate('recipient', 'firstName lastName email position')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Message.countDocuments(query)
    const pages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        limit,
        pages
      }
    })
  } catch (err: any) {
    logger.error('Error fetching inbox:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error fetching inbox'
    })
  }
}

/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const recipientId = await resolveEmployeeId(req)

    if (!recipientId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    const unreadCount = await Message.countDocuments({
      recipient: recipientId,
      isRead: false
    })

    return res.status(200).json({
      success: true,
      data: { unreadCount }
    })
  } catch (err: any) {
    logger.error('Error getting unread count:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error getting unread count'
    })
  }
}

/**
 * Get recent unread messages (for notification dropdown)
 * GET /api/messages/recent-unread
 * Query: limit (default: 5)
 */
export const getRecentUnread = async (req: AuthRequest, res: Response) => {
  try {
    const recipientId = await resolveEmployeeId(req)
    const limit = parseInt((req.query.limit as string) || '5')

    if (!recipientId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    const messages = await Message.find({
      recipient: recipientId,
      isRead: false
    })
      .populate('sender', 'firstName lastName email position')
      .sort({ createdAt: -1 })
      .limit(limit)

    return res.status(200).json({
      success: true,
      data: messages
    })
  } catch (err: any) {
    logger.error('Error fetching recent unread messages:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error fetching recent unread messages'
    })
  }
}

/**
 * Mark a message as read
 * PUT /api/messages/:messageId/read
 */
export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { messageId } = req.params
    const recipientId = await resolveEmployeeId(req)

    if (!recipientId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    const message = await Message.findById(messageId)
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      })
    }

    // Verify the user is the recipient
    if (message.recipient.toString() !== recipientId) {
      return res.status(403).json({
        success: false,
        message: 'Cannot mark message as read: you are not the recipient'
      })
    }

    message.isRead = true
    message.readAt = new Date()
    await message.save()

    return res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: message
    })
  } catch (err: any) {
    logger.error('Error marking message as read:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error marking message as read'
    })
  }
}

/**
 * Mark multiple messages as read
 * PUT /api/messages/mark-read-batch
 */
export const markMultipleAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { messageIds } = req.body
    const recipientId = await resolveEmployeeId(req)

    if (!recipientId || !Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'recipientId and messageIds array are required'
      })
    }

    // Verify all messages belong to the recipient
    const messages = await Message.find({ _id: { $in: messageIds }, recipient: recipientId })

    if (messages.length !== messageIds.length) {
      return res.status(403).json({
        success: false,
        message: 'Some messages do not belong to you'
      })
    }

    const result = await Message.updateMany(
      { _id: { $in: messageIds } },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    )

    return res.status(200).json({
      success: true,
      message: 'Messages marked as read',
      data: result
    })
  } catch (err: any) {
    logger.error('Error marking multiple messages as read:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error marking messages as read'
    })
  }
}

/**
 * Send message to multiple recipients (for manager bulk messaging)
 * POST /api/messages/send-bulk
 */
export const sendBulkMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { recipientIds, subject, body } = req.body
    const senderId = await resolveEmployeeId(req)

    if (!senderId || !Array.isArray(recipientIds) || !subject || !body) {
      return res.status(400).json({
        success: false,
        message: 'senderId, recipientIds array, subject, and body are required'
      })
    }

    // Verify sender
    const sender = await Employee.findById(senderId)
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found'
      })
    }

    // Verify all recipients exist and belong to the same company
    const recipients = await Employee.find({ _id: { $in: recipientIds }, company: sender.company })

    if (recipients.length !== recipientIds.length) {
      return res.status(400).json({
        success: false,
        message: 'Some recipients do not exist or are in a different company'
      })
    }

    // Create messages for each recipient
    const messages = recipientIds.map((recipientId) => ({
      sender: senderId,
      recipient: recipientId,
      company: sender.company,
      subject: subject.trim(),
      body: body.trim(),
      isRead: false
    }))

    const savedMessages = await Message.insertMany(messages)

    logger.info(`Bulk message sent from ${senderId} to ${recipientIds.length} recipients`)

    return res.status(201).json({
      success: true,
      message: `Message sent to ${savedMessages.length} recipient(s)`,
      data: savedMessages
    })
  } catch (err: any) {
    logger.error('Error sending bulk message:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error sending bulk message'
    })
  }
}

/**
 * Get sent messages (for manager to view what they sent)
 * GET /api/messages/sent
 * Query: page, limit
 */
export const getSent = async (req: AuthRequest, res: Response) => {
  try {
    const senderId = await resolveEmployeeId(req)
    const page = parseInt((req.query.page as string) || '1')
    const limit = parseInt((req.query.limit as string) || '20')

    if (!senderId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    const skip = (page - 1) * limit

    const messages = await Message.find({ sender: senderId })
      .populate('recipient', 'firstName lastName email position')
      .populate('sender', 'firstName lastName email position')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Message.countDocuments({ sender: senderId })
    const pages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        total,
        page,
        limit,
        pages
      }
    })
  } catch (err: any) {
    logger.error('Error fetching sent messages:', err)
    return res.status(500).json({
      success: false,
      message: err.message || 'Error fetching sent messages'
    })
  }
}

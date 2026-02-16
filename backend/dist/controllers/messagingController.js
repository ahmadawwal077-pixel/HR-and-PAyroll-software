"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSent = exports.sendBulkMessage = exports.markMultipleAsRead = exports.markAsRead = exports.getRecentUnread = exports.getUnreadCount = exports.getInbox = exports.sendMessage = void 0;
const Message_1 = __importDefault(require("../models/Message"));
const Employee_1 = __importDefault(require("../models/Employee"));
const logger_1 = require("../utils/logger");
/**
 * Send a message from manager to employee
 * POST /api/messages/send
 */
const resolveEmployeeId = async (req) => {
    // Prefer employeeId included in JWT (attached by auth middleware)
    const fromJwt = req.employeeIdFromJWT;
    if (fromJwt)
        return fromJwt;
    // If req.user is an Employee-like object with employeeId property
    if (req.user && req.user.employeeId)
        return req.user.employeeId;
    // As a fallback, try to find Employee by user's email and company
    try {
        if (req.user && req.user.email) {
            const company = req.user.company ? req.user.company._id || req.user.company : undefined;
            const query = { email: req.user.email };
            if (company)
                query.company = company;
            const emp = await Employee_1.default.findOne(query).select('_id');
            return emp?._id?.toString() || null;
        }
    }
    catch (err) {
        logger_1.logger.warn('Failed to resolve employee id from user: ' + err.message);
    }
    return null;
};
const sendMessage = async (req, res) => {
    try {
        const { recipientId, subject, body } = req.body;
        const senderId = await resolveEmployeeId(req);
        if (!senderId || !recipientId || !subject || !body) {
            return res.status(400).json({
                success: false,
                message: 'senderId, recipientId, subject, and body are required'
            });
        }
        // Verify sender exists
        const sender = await Employee_1.default.findById(senderId);
        if (!sender) {
            return res.status(404).json({
                success: false,
                message: 'Sender not found'
            });
        }
        // Verify recipient exists
        const recipient = await Employee_1.default.findById(recipientId);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: 'Recipient not found'
            });
        }
        // Both should be in the same company
        if (sender.company.toString() !== recipient.company.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Cannot send messages across companies'
            });
        }
        const message = new Message_1.default({
            sender: senderId,
            recipient: recipientId,
            company: sender.company,
            subject: subject.trim(),
            body: body.trim(),
            isRead: false
        });
        await message.save();
        // Populate sender and recipient details for response
        await message.populate([
            { path: 'sender', select: 'firstName lastName email position' },
            { path: 'recipient', select: 'firstName lastName email position' }
        ]);
        logger_1.logger.info(`Message sent from ${senderId} to ${recipientId}`);
        return res.status(201).json({
            success: true,
            message: 'Message sent successfully',
            data: message
        });
    }
    catch (err) {
        logger_1.logger.error('Error sending message:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error sending message'
        });
    }
};
exports.sendMessage = sendMessage;
/**
 * Get all messages for the current user (received)
 * GET /api/messages/inbox
 * Query: page, limit, isRead (optional)
 */
const getInbox = async (req, res) => {
    try {
        const recipientId = await resolveEmployeeId(req);
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const isRead = req.query.isRead;
        if (!recipientId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const skip = (page - 1) * limit;
        const query = { recipient: recipientId };
        // Filter by read status if provided
        if (isRead === 'true' || isRead === 'false') {
            query.isRead = isRead === 'true';
        }
        const messages = await Message_1.default.find(query)
            .populate('sender', 'firstName lastName email position')
            .populate('recipient', 'firstName lastName email position')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Message_1.default.countDocuments(query);
        const pages = Math.ceil(total / limit);
        return res.status(200).json({
            success: true,
            data: messages,
            pagination: {
                total,
                page,
                limit,
                pages
            }
        });
    }
    catch (err) {
        logger_1.logger.error('Error fetching inbox:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error fetching inbox'
        });
    }
};
exports.getInbox = getInbox;
/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
const getUnreadCount = async (req, res) => {
    try {
        const recipientId = await resolveEmployeeId(req);
        if (!recipientId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const unreadCount = await Message_1.default.countDocuments({
            recipient: recipientId,
            isRead: false
        });
        return res.status(200).json({
            success: true,
            data: { unreadCount }
        });
    }
    catch (err) {
        logger_1.logger.error('Error getting unread count:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error getting unread count'
        });
    }
};
exports.getUnreadCount = getUnreadCount;
/**
 * Get recent unread messages (for notification dropdown)
 * GET /api/messages/recent-unread
 * Query: limit (default: 5)
 */
const getRecentUnread = async (req, res) => {
    try {
        const recipientId = await resolveEmployeeId(req);
        const limit = parseInt(req.query.limit || '5');
        if (!recipientId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const messages = await Message_1.default.find({
            recipient: recipientId,
            isRead: false
        })
            .populate('sender', 'firstName lastName email position')
            .sort({ createdAt: -1 })
            .limit(limit);
        return res.status(200).json({
            success: true,
            data: messages
        });
    }
    catch (err) {
        logger_1.logger.error('Error fetching recent unread messages:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error fetching recent unread messages'
        });
    }
};
exports.getRecentUnread = getRecentUnread;
/**
 * Mark a message as read
 * PUT /api/messages/:messageId/read
 */
const markAsRead = async (req, res) => {
    try {
        const { messageId } = req.params;
        const recipientId = await resolveEmployeeId(req);
        if (!recipientId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const message = await Message_1.default.findById(messageId);
        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }
        // Verify the user is the recipient
        if (message.recipient.toString() !== recipientId) {
            return res.status(403).json({
                success: false,
                message: 'Cannot mark message as read: you are not the recipient'
            });
        }
        message.isRead = true;
        message.readAt = new Date();
        await message.save();
        return res.status(200).json({
            success: true,
            message: 'Message marked as read',
            data: message
        });
    }
    catch (err) {
        logger_1.logger.error('Error marking message as read:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error marking message as read'
        });
    }
};
exports.markAsRead = markAsRead;
/**
 * Mark multiple messages as read
 * PUT /api/messages/mark-read-batch
 */
const markMultipleAsRead = async (req, res) => {
    try {
        const { messageIds } = req.body;
        const recipientId = await resolveEmployeeId(req);
        if (!recipientId || !Array.isArray(messageIds) || messageIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'recipientId and messageIds array are required'
            });
        }
        // Verify all messages belong to the recipient
        const messages = await Message_1.default.find({ _id: { $in: messageIds }, recipient: recipientId });
        if (messages.length !== messageIds.length) {
            return res.status(403).json({
                success: false,
                message: 'Some messages do not belong to you'
            });
        }
        const result = await Message_1.default.updateMany({ _id: { $in: messageIds } }, {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        });
        return res.status(200).json({
            success: true,
            message: 'Messages marked as read',
            data: result
        });
    }
    catch (err) {
        logger_1.logger.error('Error marking multiple messages as read:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error marking messages as read'
        });
    }
};
exports.markMultipleAsRead = markMultipleAsRead;
/**
 * Send message to multiple recipients (for manager bulk messaging)
 * POST /api/messages/send-bulk
 */
const sendBulkMessage = async (req, res) => {
    try {
        const { recipientIds, subject, body } = req.body;
        const senderId = await resolveEmployeeId(req);
        if (!senderId || !Array.isArray(recipientIds) || !subject || !body) {
            return res.status(400).json({
                success: false,
                message: 'senderId, recipientIds array, subject, and body are required'
            });
        }
        // Verify sender
        const sender = await Employee_1.default.findById(senderId);
        if (!sender) {
            return res.status(404).json({
                success: false,
                message: 'Sender not found'
            });
        }
        // Verify all recipients exist and belong to the same company
        const recipients = await Employee_1.default.find({ _id: { $in: recipientIds }, company: sender.company });
        if (recipients.length !== recipientIds.length) {
            return res.status(400).json({
                success: false,
                message: 'Some recipients do not exist or are in a different company'
            });
        }
        // Create messages for each recipient
        const messages = recipientIds.map((recipientId) => ({
            sender: senderId,
            recipient: recipientId,
            company: sender.company,
            subject: subject.trim(),
            body: body.trim(),
            isRead: false
        }));
        const savedMessages = await Message_1.default.insertMany(messages);
        logger_1.logger.info(`Bulk message sent from ${senderId} to ${recipientIds.length} recipients`);
        return res.status(201).json({
            success: true,
            message: `Message sent to ${savedMessages.length} recipient(s)`,
            data: savedMessages
        });
    }
    catch (err) {
        logger_1.logger.error('Error sending bulk message:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error sending bulk message'
        });
    }
};
exports.sendBulkMessage = sendBulkMessage;
/**
 * Get sent messages (for manager to view what they sent)
 * GET /api/messages/sent
 * Query: page, limit
 */
const getSent = async (req, res) => {
    try {
        const senderId = await resolveEmployeeId(req);
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        if (!senderId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        const skip = (page - 1) * limit;
        const messages = await Message_1.default.find({ sender: senderId })
            .populate('recipient', 'firstName lastName email position')
            .populate('sender', 'firstName lastName email position')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Message_1.default.countDocuments({ sender: senderId });
        const pages = Math.ceil(total / limit);
        return res.status(200).json({
            success: true,
            data: messages,
            pagination: {
                total,
                page,
                limit,
                pages
            }
        });
    }
    catch (err) {
        logger_1.logger.error('Error fetching sent messages:', err);
        return res.status(500).json({
            success: false,
            message: err.message || 'Error fetching sent messages'
        });
    }
};
exports.getSent = getSent;

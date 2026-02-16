"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const multiTenancy_1 = require("../middleware/multiTenancy");
const messagingController_1 = require("../controllers/messagingController");
const router = (0, express_1.Router)();
// All messaging routes require authentication and tenant context
router.use(auth_1.authenticate);
router.use(multiTenancy_1.attachTenantContext);
/**
 * Send a message to a single recipient
 * POST /api/messages/send
 * Body: { recipientId, subject, body }
 */
router.post('/send', messagingController_1.sendMessage);
/**
 * Send a message to multiple recipients (bulk)
 * POST /api/messages/send-bulk
 * Body: { recipientIds: string[], subject, body }
 */
router.post('/send-bulk', messagingController_1.sendBulkMessage);
/**
 * Get user's inbox (received messages)
 * GET /api/messages/inbox?page=1&limit=20&isRead=false
 */
router.get('/inbox', messagingController_1.getInbox);
/**
 * Get sent messages
 * GET /api/messages/sent?page=1&limit=20
 */
router.get('/sent', messagingController_1.getSent);
/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
router.get('/unread-count', messagingController_1.getUnreadCount);
/**
 * Get recent unread messages (for notification dropdown)
 * GET /api/messages/recent-unread?limit=5
 */
router.get('/recent-unread', messagingController_1.getRecentUnread);
/**
 * Mark a single message as read
 * PUT /api/messages/:messageId/read
 */
router.put('/:messageId/read', messagingController_1.markAsRead);
/**
 * Mark multiple messages as read
 * PUT /api/messages/mark-read-batch
 * Body: { messageIds: string[] }
 */
router.put('/mark-read-batch', messagingController_1.markMultipleAsRead);
exports.default = router;

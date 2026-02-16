import React, { useState, useEffect } from 'react'
import { Bell, X, ArrowUpRight } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

interface Message {
  _id: string
  subject: string
  body: string
  sender: {
    _id: string
    firstName: string
    lastName: string
    position?: string
  }
  createdAt: string
  isRead: boolean
}

interface NotificationDropdownProps {
  onMessageCount?: (count: number) => void
}

export default function NotificationDropdown({ onMessageCount }: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadNotifications()
    // Poll for new messages every 30 seconds
    const interval = setInterval(loadNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    onMessageCount?.(unreadCount)
  }, [unreadCount, onMessageCount])

  const loadNotifications = async () => {
    try {
      const [unreadRes, messagesRes] = await Promise.all([
        client.get('/api/messages/unread-count'),
        client.get('/api/messages/recent-unread?limit=5')
      ])

      setUnreadCount(unreadRes.data.data.unreadCount)
      setMessages(messagesRes.data.data || [])
      setLoading(false)
    } catch (err) {
      console.error('Error loading notifications:', err)
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await client.put(`/api/messages/${messageId}/read`)
      await loadNotifications()
    } catch (err) {
      console.error('Error marking message as read:', err)
    }
  }

  const handleOpenMessage = async (messageId: string) => {
    try {
      await client.put(`/api/messages/${messageId}/read`)
    } catch (err) {
      console.error('Error marking message as read:', err)
    }
    // Refresh notifications and navigate to the full messages page with the message open
    await loadNotifications()
    setIsOpen(false)
    navigate(`/employee/messages?open=${messageId}`)
  }

  const handleViewAll = () => {
    setIsOpen(false)
    navigate('/employee/messages')
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="relative">
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
        title="Notifications"
      >
        <Bell size={24} className="text-gray-700" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl z-50 max-h-96 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Notifications</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-blue-400 rounded-lg transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-500">Loading...</div>
            ) : messages.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No new messages</div>
            ) : (
              <div className="divide-y divide-gray-200">
                {messages.map((message) => (
                  <div
                    key={message._id}
                    className={`p-3 hover:bg-gray-50 cursor-pointer transition ${
                      !message.isRead ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => handleOpenMessage(message._id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-gray-900">
                            {message.sender.firstName} {message.sender.lastName}
                          </p>
                          {!message.isRead && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mb-1">
                          {message.sender.position}
                        </p>
                        <p className="text-sm text-gray-700 font-medium truncate">
                          {message.subject}
                        </p>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {message.body}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {formatTime(message.createdAt)}
                        </p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleOpenMessage(message._id) }}
                        className="p-1 hover:bg-gray-200 rounded transition flex-shrink-0"
                        title={message.isRead ? 'Mark as unread' : 'Mark as read'}
                      >
                        {!message.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
            <button
              onClick={handleViewAll}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium text-sm"
            >
              View all messages
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

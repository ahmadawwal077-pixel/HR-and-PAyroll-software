import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, TrashSimple, EnvelopeOpen, MagnifyingGlass, ArrowClockwise, List, X, SignOut, ChartBar, FileText, CurrencyDollar, Calendar, Users, Chat, Gear } from 'phosphor-react'
import { useAuth } from '../context/AuthContext'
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
    email: string
  }
  createdAt: string
  isRead: boolean
}

interface PaginationData {
  total: number
  page: number
  limit: number
  pages: number
}

export default function Messages() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationData | null>(null)
  const [selectedMessages, setSelectedMessages] = useState<string[]>([])
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const sidebarItems = [
    { label: 'Dashboard', href: '/employee/dashboard', icon: <ChartBar size={18} /> },
    { label: 'My Profile', href: '/employee/profile', icon: <FileText size={18} /> },
    { label: 'Payslips', href: '/employee/payslips', icon: <CurrencyDollar size={18} /> },
    { label: 'Leave', href: '/employee/leave', icon: <Calendar size={18} /> },
    { label: 'Documents', href: '/employee/documents', icon: <FileText size={18} /> },
    { label: 'Colleagues', href: '/employee/colleagues', icon: <Users size={18} /> },
    { label: 'Messages', href: '/employee/messages', icon: <Chat size={18} /> },
    { label: 'Settings', href: '/employee/settings', icon: <Gear size={18} /> }
  ]

  useEffect(() => {
    loadMessages()
  }, [page, filter])

  // If navigated with ?open=<messageId> expand and mark as read
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const open = params.get('open')
    if (open) {
      setExpandedMessage(open)
      handleMarkAsRead(open)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const params: any = { page, limit: 20 }
      
      if (filter === 'unread') params.isRead = 'false'
      if (filter === 'read') params.isRead = 'true'

      const response = await client.get('/api/messages/inbox', { params })
      setMessages(response.data.data || [])
      setPagination(response.data.pagination)
      setLoading(false)
    } catch (err) {
      console.error('Error loading messages:', err)
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadMessages()
    setRefreshing(false)
  }

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await client.put(`/api/messages/${messageId}/read`)
      loadMessages()
    } catch (err) {
      console.error('Error marking message as read:', err)
    }
  }

  const handleMarkMultipleAsRead = async () => {
    if (selectedMessages.length === 0) return
    try {
      await client.put('/api/messages/mark-read-batch', { messageIds: selectedMessages })
      setSelectedMessages([])
      loadMessages()
    } catch (err) {
      console.error('Error marking messages as read:', err)
    }
  }

  const toggleSelectMessage = (messageId: string) => {
    setSelectedMessages((prev) =>
      prev.includes(messageId) ? prev.filter((id) => id !== messageId) : [...prev, messageId]
    )
  }

  const toggleSelectAll = () => {
    if (selectedMessages.length === messages.length) {
      setSelectedMessages([])
    } else {
      setSelectedMessages(messages.map((m) => m._id))
    }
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
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition"
            >
              {sidebarOpen ? <X size={20} /> : <List size={20} />}
            </button>
            <h1 className="text-xl font-bold text-slate-900">Messages</h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition"
            >
              <SignOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 bg-white border-r border-slate-200 h-[calc(100vh-73px)] sticky top-[73px] overflow-y-auto">
            <nav className="p-4 space-y-2">
              {sidebarItems.map(item => {
                const isActive = location.pathname === item.href
                return (
                  <button
                    key={item.href}
                    onClick={() => navigate(item.href)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition text-left ${
                      isActive
                        ? 'bg-green-50 text-green-700 font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.icon}
                    <span className="text-sm">{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {/* Header */}
          <div className="bg-white shadow-sm border-b border-slate-200">
            <div className="px-6 py-6">
              <div className="flex items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Your Messages</h2>
              </div>

              {/* Toolbar */}
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                {/* Search and Filter */}
                <div className="flex gap-4 items-center w-full md:w-auto">
                  <div className="relative flex-1 md:flex-none">
                    <MagnifyingGlass size={20} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search messages..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                    />
                  </div>

                  <div className="flex gap-2">
                    {(['all', 'unread', 'read'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => {
                          setFilter(f)
                          setPage(1)
                        }}
                        className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                          filter === f
                            ? 'bg-blue-500 text-white'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="p-2 hover:bg-slate-100 rounded-lg transition disabled:opacity-50"
                  >
                    <ArrowClockwise size={20} className={`text-slate-600 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {/* Actions */}
                {selectedMessages.length > 0 && (
                  <button
                    onClick={handleMarkMultipleAsRead}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium flex items-center gap-2"
                  >
                    <EnvelopeOpen size={18} />
                    Mark {selectedMessages.length} as read
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-8 pb-12">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-500">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500 text-lg">No messages</p>
              </div>
            ) : (
              <>
                {/* Selection Toolbar */}
                {messages.length > 0 && (
                  <div className="mb-4 flex items-center gap-4 bg-white p-4 rounded-lg">
                    <input
                      type="checkbox"
                      checked={selectedMessages.length === messages.length && messages.length > 0}
                      onChange={toggleSelectAll}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <span className="text-sm text-slate-600">
                      {selectedMessages.length > 0 ? `${selectedMessages.length} selected` : 'Select all'}
                    </span>
                  </div>
                )}

                {/* Messages List */}
                <div className="space-y-2">
                  {messages.map((message) => (
                    <div
                      key={message._id}
                      className={`bg-white rounded-lg border transition ${
                        !message.isRead ? 'border-blue-200 bg-blue-50' : 'border-slate-200'
                      }`}
                    >
                      {/* Message Preview */}
                      <div className="p-4 flex items-start gap-4 cursor-pointer hover:bg-slate-50 transition">
                        <input
                          type="checkbox"
                          checked={selectedMessages.includes(message._id)}
                          onChange={() => toggleSelectMessage(message._id)}
                          className="w-5 h-5 cursor-pointer mt-1 flex-shrink-0"
                        />

                        <div
                          className="flex-1 min-w-0"
                          onClick={() =>
                            setExpandedMessage(expandedMessage === message._id ? null : message._id)
                          }
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-semibold text-slate-900">
                              {message.sender.firstName} {message.sender.lastName}
                            </p>
                            {!message.isRead && (
                              <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full font-medium">
                                New
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-slate-600 mb-1">{message.sender.position}</p>
                          <p className="text-sm font-medium text-slate-900 truncate">{message.subject}</p>
                          <p className="text-sm text-slate-600 line-clamp-2 mt-1">{message.body}</p>
                          <p className="text-xs text-slate-500 mt-2">{formatTime(message.createdAt)}</p>
                        </div>

                        {!message.isRead && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMarkAsRead(message._id)
                            }}
                            className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition flex-shrink-0"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>

                      {/* Expanded View */}
                      {expandedMessage === message._id && (
                        <div className="border-t border-slate-200 bg-white p-4">
                          <div className="mb-4">
                            <p className="text-sm text-slate-600">From:</p>
                            <p className="font-semibold">{`${message.sender.firstName} ${message.sender.lastName}`}</p>
                            <p className="text-sm text-slate-600">{message.sender.email}</p>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm text-slate-600">Subject:</p>
                            <p className="font-semibold">{message.subject}</p>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm text-slate-600 mb-2">Message:</p>
                            <div className="bg-slate-50 p-4 rounded-lg text-slate-800 whitespace-pre-wrap">
                              {message.body}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {!message.isRead && (
                              <button
                                onClick={() => handleMarkAsRead(message._id)}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium flex items-center gap-2"
                              >
                                <EnvelopeOpen size={18} />
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>

                    {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                      .filter((p) => Math.abs(p - page) <= 1 || p === 1 || p === pagination.pages)
                      .map((p, idx, arr) => (
                        <React.Fragment key={p}>
                          {idx > 0 && arr[idx - 1] !== p - 1 && (
                            <span className="px-2 py-2 text-gray-500">...</span>
                          )}
                          <button
                            onClick={() => setPage(p)}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                              p === page
                                ? 'bg-blue-500 text-white'
                                : 'bg-white border border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {p}
                          </button>
                        </React.Fragment>
                      ))}

                    <button
                      onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                      disabled={page === pagination.pages}
                      className="px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}


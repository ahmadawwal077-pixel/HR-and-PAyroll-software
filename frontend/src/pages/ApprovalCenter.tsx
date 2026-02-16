import React, { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle, XCircle } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

interface LeaveRequest {
  _id: string
  employee?: {
    firstName: string
    lastName: string
    position: string
  }
  leaveType: string
  startDate: Date
  endDate: Date
  numberOfDays: number
  reason: string
  status: string
  managerComment?: string
}

export default function ApprovalCenter() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null)
  const [comment, setComment] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadApprovals()
  }, [filter])

  const loadApprovals = async () => {
    try {
      setLoading(true)
      const response = await client.get('/api/manager/pending-approvals', {
        params: { type: 'leave', status: filter }
      })
      setLeaves(response.data.data || [])
    } catch (err) {
      console.error('Error loading approvals:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (leaveId: string) => {
    try {
      setActionLoading(true)
      await client.post(`/api/manager/approve-leave/${leaveId}`, {
        comment: comment || ''
      })
      setComment('')
      setSelectedLeave(null)
      loadApprovals()
    } catch (err) {
      console.error('Error approving leave:', err)
      alert('Failed to approve leave')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (leaveId: string) => {
    try {
      setActionLoading(true)
      await client.post(`/api/manager/reject-leave/${leaveId}`, {
        comment: comment || ''
      })
      setComment('')
      setSelectedLeave(null)
      loadApprovals()
    } catch (err) {
      console.error('Error rejecting leave:', err)
      alert('Failed to reject leave')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => navigate('/manager/dashboard')}
              className="p-2 hover:bg-white rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-slate-900">Approval Center</h1>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 mb-6">
            <div className="flex border-b border-slate-200">
              {(['pending', 'approved', 'rejected'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setFilter(tab)
                    setSelectedLeave(null)
                  }}
                  className={`flex-1 px-6 py-4 font-medium transition text-center ${
                    filter === tab
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)} ({leaves.length})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Leave Requests List */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-slate-200">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full animate-spin mb-3">
                      <div className="w-8 h-8 bg-white rounded-full"></div>
                    </div>
                    <p className="text-slate-600">Loading approvals...</p>
                  </div>
                </div>
              ) : leaves.length === 0 ? (
                <div className="flex items-center justify-center py-16">
                  <p className="text-slate-600">
                    No {filter} leave requests
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {leaves.map((leave) => (
                    <div
                      key={leave._id}
                      onClick={() => setSelectedLeave(leave)}
                      className={`p-6 cursor-pointer hover:bg-slate-50 transition ${
                        selectedLeave?._id === leave._id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900">
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </h4>
                          <p className="text-sm text-slate-600 mt-1">
                            {leave.employee?.position}
                          </p>
                          <div className="flex gap-4 mt-3 text-sm text-slate-600">
                            <div>
                              <p className="text-xs font-medium text-slate-500 mb-1">Leave Type</p>
                              <p className="font-medium">{leave.leaveType}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500 mb-1">Duration</p>
                              <p className="font-medium">{leave.numberOfDays} days</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500 mb-1">Dates</p>
                              <p className="font-medium">
                                {new Date(leave.startDate).toLocaleDateString()} -{' '}
                                {new Date(leave.endDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          {leave.reason && (
                            <div className="mt-3 p-3 bg-slate-100 rounded text-sm">
                              <p className="font-medium text-slate-900 mb-1">Reason</p>
                              <p className="text-slate-600">{leave.reason}</p>
                            </div>
                          )}
                        </div>
                        <div>
                          {leave.status === 'pending' ? (
                            <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                              Pending
                            </span>
                          ) : leave.status === 'approved' ? (
                            <div className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              <CheckCircle className="w-3 h-3" />
                              Approved
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                              <XCircle className="w-3 h-3" />
                              Rejected
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Details & Actions Panel */}
            {selectedLeave && (
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 h-fit">
                <h3 className="font-bold text-slate-900 mb-4">Request Details</h3>

                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">Employee</p>
                    <p className="font-medium text-slate-900">
                      {selectedLeave.employee?.firstName} {selectedLeave.employee?.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">Leave Type</p>
                    <p className="font-medium text-slate-900">{selectedLeave.leaveType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">Duration</p>
                    <p className="font-medium text-slate-900">{selectedLeave.numberOfDays} days</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">From</p>
                    <p className="font-medium text-slate-900">
                      {new Date(selectedLeave.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">To</p>
                    <p className="font-medium text-slate-900">
                      {new Date(selectedLeave.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {selectedLeave.status === 'pending' && (
                  <>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Comments
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Optional comments..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(selectedLeave._id)}
                        disabled={actionLoading}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                      >
                        {actionLoading ? 'Processing...' : 'Approve'}
                      </button>
                      <button
                        onClick={() => handleReject(selectedLeave._id)}
                        disabled={actionLoading}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                      >
                        {actionLoading ? 'Processing...' : 'Reject'}
                      </button>
                    </div>
                  </>
                )}

                {selectedLeave.managerComment && (
                  <div className="mt-4 p-3 bg-slate-100 rounded">
                    <p className="text-xs font-medium text-slate-500 uppercase mb-1">Comment</p>
                    <p className="text-sm text-slate-700">{selectedLeave.managerComment}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'

interface LeaveRequest {
  _id: string
  leaveType: string
  startDate: string
  endDate: string
  numberOfDays: number
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

export default function LeaveApplication() {
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    numberOfDays: 0,
    reason: ''
  })
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  useEffect(() => {
    fetchLeaveRequests()
  }, [filterStatus])

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true)
      const res = await client.get(`/api/employee/leave?status=${filterStatus}`)
      setLeaves(res.data.data)
      setError('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load leave requests')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const updated = { ...prev, [name]: value }

      // Calculate number of days if both dates are available
      if (name === 'startDate' || name === 'endDate') {
        const start = new Date((name === 'startDate' ? value : updated.startDate))
        const end = new Date((name === 'endDate' ? value : updated.endDate))

        if (start && end && end >= start) {
          const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
          updated.numberOfDays = days
        }
      }

      return updated
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason) {
      setError('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      await client.post('/api/employee/leave', formData)
      setSuccess('Leave request submitted successfully')
      setFormData({ leaveType: '', startDate: '', endDate: '', numberOfDays: 0, reason: '' })
      setTimeout(() => {
        setSuccess('')
        fetchLeaveRequests()
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit leave request')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="Leave Management"
          description="Apply for leave and track your requests"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mx-6 mb-6 p-4 bg-green-100 text-green-700 rounded">
          {success}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6">
        {/* Application Form */}
        <div className="bg-white rounded shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Apply for Leave</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Leave Type *
                </label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  required
                  className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">Select Leave Type</option>
                  <option value="CASUAL">Casual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="MATERNITY">Maternity Leave</option>
                  <option value="PATERNITY">Paternity Leave</option>
                  <option value="UNPAID">Unpaid Leave</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Days
                </label>
                <input
                  type="text"
                  value={formData.numberOfDays || ''}
                  readOnly
                  disabled
                  className="w-full p-3 border rounded bg-gray-100 cursor-not-allowed"
                  placeholder="Auto-calculated"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason *
                </label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
                  placeholder="Please provide reason for leave"
                />
              </div>
            </div>

            <div className="flex gap-4 justify-end pt-4 border-t">
              <button
                type="reset"
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>

        {/* Leave Requests List */}
        <div className="bg-white rounded shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Your Leave Requests</h2>
            <div className="flex gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1 rounded text-sm ${
                    filterStatus === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading && leaves.length === 0 ? (
            <LoadingSpinner message="Loading leave requests..." />
          ) : leaves.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No leave requests found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-800">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-800">Duration</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-800">Days</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-800">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-800">Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map(leave => (
                    <tr key={leave._id} className="border-b hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-800">{leave.leaveType}</span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {new Date(leave.startDate).toLocaleDateString()} -{' '}
                        {new Date(leave.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {leave.numberOfDays}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded ${getStatusColor(leave.status)}`}>
                          {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {new Date(leave.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

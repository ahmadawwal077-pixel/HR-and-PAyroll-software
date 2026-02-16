import React, { useEffect, useState } from 'react'
import { MagnifyingGlass, EnvelopeOpen, Phone, MapPin, ArrowLeft, ArrowClockwise } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import MessageTeamModal from '../components/MessageTeamModal'

interface TeamMember {
  _id: string
  firstName: string
  lastName: string
  position: string
  department?: {
    name: string
  }
  email: string
  phone?: string
  employmentType: string
  startDate: string
}

interface PaginationData {
  total: number
  page: number
  limit: number
  pages: number
}

export default function TeamDirectory() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationData | null>(null)
  const [departments, setDepartments] = useState<string[]>([])
  const [messageModalOpen, setMessageModalOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    loadTeam()
    
    // Auto-refresh team every 20 seconds
    const interval = setInterval(() => {
      loadTeam(search)
    }, 20000)
    
    return () => clearInterval(interval)
  }, [page, department])

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (search) {
        setPage(1)
        loadTeam(search)
      } else if (search === '') {
        loadTeam()
      }
    }, 300)

    return () => clearTimeout(debounceTimer)
  }, [search])

  const loadTeam = async (searchQuery = '') => {
    try {
      setLoading(true)
      const params: any = {
        page,
        limit: 20
      }
      if (searchQuery) params.search = searchQuery
      if (department) params.department = department

      const response = await client.get('/api/manager/my-team', { params })
      setTeamMembers(response.data.data || [])
      setPagination(response.data.pagination)

      // Extract unique departments
      const uniqueDepts = [...new Set((response.data.data || []).map((m: TeamMember) => m.department?.name).filter(Boolean))]
      setDepartments(uniqueDepts as string[])
    } catch (err) {
      console.error('Error loading team:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadTeam(search)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/manager/dashboard')}
                className="p-2 hover:bg-white rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-bold text-slate-900">Team Directory</h1>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <ArrowClockwise size={16} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
                <div className="relative">
                  <MagnifyingGlass className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Name, email, or phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Department</label>
                <select
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value)
                    setPage(1)
                  }}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearch('')
                    setDepartment('')
                    setPage(1)
                  }}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition text-sm font-medium"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Team Members Table */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full animate-spin mb-3">
                    <div className="w-8 h-8 bg-white rounded-full"></div>
                  </div>
                  <p className="text-slate-600">Loading team members...</p>
                </div>
              </div>
            ) : teamMembers.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <p className="text-slate-600">No team members found</p>
              </div>
            ) : (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Name</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Position</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Department</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Employment Type</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Contact</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Start Date</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamMembers.map((member) => (
                        <tr key={member._id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">
                              {member.firstName} {member.lastName}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {member.position || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {member.department?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                              {member.employmentType}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2 text-slate-600">
                                <EnvelopeOpen className="w-4 h-4" />
                                <span className="text-xs">{member.email}</span>
                              </div>
                              {member.phone && (
                                <div className="flex items-center gap-2 text-slate-600">
                                  <Phone className="w-4 h-4" />
                                  <span className="text-xs">{member.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {member.startDate ? new Date(member.startDate).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => navigate(`/manager/employees/${member._id}`, { state: { from: 'manager' } })}
                                className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                              >
                                View Profile
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedMember(member)
                                  setMessageModalOpen(true)
                                }}
                                className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded hover:bg-green-200 transition"
                              >
                                Message
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
                    <p className="text-sm text-slate-600">
                      Showing {(page - 1) * pagination.limit + 1} to{' '}
                      {Math.min(page * pagination.limit, pagination.total)} of {pagination.total} members
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
                      >
                        Previous
                      </button>
                      <div className="flex items-center gap-2">
                        {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                          .slice(Math.max(0, page - 2), Math.min(pagination.pages, page + 1))
                          .map((p) => (
                            <button
                              key={p}
                              onClick={() => setPage(p)}
                              className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                                page === p
                                  ? 'bg-blue-600 text-white'
                                  : 'border border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                      </div>
                      <button
                        onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                        disabled={page === pagination.pages}
                        className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Message Modal */}
      {selectedMember && (
        <MessageTeamModal
          isOpen={messageModalOpen}
          onClose={() => {
            setMessageModalOpen(false)
            setSelectedMember(null)
          }}
          recipientId={selectedMember._id}
          recipientName={`${selectedMember.firstName} ${selectedMember.lastName}`}
          onSendSuccess={() => {
            loadTeam(search)
          }}
        />
      )}
    </div>
  )
}

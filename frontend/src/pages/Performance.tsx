import React, { useEffect, useState } from 'react'
import { ArrowLeft } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

interface TeamMember {
  _id: string
  firstName: string
  lastName: string
  position: string
  department?: {
    name: string
  }
}

export default function Performance() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadTeam()
  }, [])

  const loadTeam = async () => {
    try {
      setLoading(true)
      const response = await client.get('/api/manager/my-team', {
        params: { limit: 100 }
      })
      setTeamMembers(response.data.data || [])
    } catch (err) {
      console.error('Error loading team:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => navigate('/manager/dashboard')}
              className="p-2 hover:bg-white rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-slate-900">Performance Tracking</h1>
          </div>

          {/* Performance Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <p className="text-sm text-slate-600 mb-2">Team Members</p>
              <p className="text-3xl font-bold text-slate-900">{teamMembers.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border border-green-200">
              <p className="text-sm text-slate-600 mb-2">High Performers</p>
              <p className="text-3xl font-bold text-green-600">{Math.ceil(teamMembers.length * 0.3)}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border border-yellow-200">
              <p className="text-sm text-slate-600 mb-2">Need Improvement</p>
              <p className="text-3xl font-bold text-yellow-600">{Math.ceil(teamMembers.length * 0.1)}</p>
            </div>
          </div>

          {/* Team Performance Grid */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Team Performance Cards</h2>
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teamMembers.map((member) => {
                  // Mock performance rating
                  const rating = Math.floor(Math.random() * 5) + 1
                  const status =
                    rating >= 4 ? 'High Performer' : rating >= 3 ? 'Good' : 'Needs Improvement'
                  const statusColor =
                    rating >= 4 ? 'green' : rating >= 3 ? 'blue' : 'yellow'

                  return (
                    <div
                      key={member._id}
                      className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {member.firstName} {member.lastName}
                          </h3>
                          <p className="text-sm text-slate-600">{member.position}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {member.department?.name}
                          </p>
                        </div>
                        <div className={`bg-${statusColor}-100 text-${statusColor}-800 px-3 py-1 rounded-full text-xs font-medium`}>
                          {rating}/5
                        </div>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-slate-700">Overall Performance</p>
                            <p className="text-sm font-semibold text-slate-900">{(rating * 20).toFixed(0)}%</p>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-${statusColor}-600`}
                              style={{ width: `${rating * 20}%` }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-slate-600 mb-2">Key Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {['Communication', 'Teamwork', 'Productivity'].map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-1 text-xs bg-slate-100 text-slate-700 rounded"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-200">
                        <p className={`text-sm font-medium text-${statusColor}-700`}>{status}</p>
                        <p className="text-xs text-slate-600 mt-1">
                          Last review: {new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                        </p>
                      </div>

                      <button className="w-full mt-4 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition text-sm font-medium">
                        Write Review
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

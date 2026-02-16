import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { Users, Buildings, Briefcase, Warning } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'
import DashboardLayout from '../components/DashboardLayout'

interface CompanyInfo {
  _id: string
  name: string
}

interface DepartmentInfo {
  _id: string
  name: string
}

interface DepartmentHeadEmployee {
  _id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  position?: string
  department?: DepartmentInfo
  company?: CompanyInfo | string
  employmentType?: string
}

export default function DepartmentHeads() {
  const [heads, setHeads] = useState<DepartmentHeadEmployee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterCompany, setFilterCompany] = useState<string>('')

  useEffect(() => {
    loadDepartmentHeads()
  }, [])

  const loadDepartmentHeads = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await client.get('/api/employees/department-heads')
      setHeads(res.data.data || [])
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load department heads')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Get unique companies for filter
  const companies = Array.from(
    new Map(
      heads
        .filter((h) => h.company && typeof h.company === 'object')
        .map((h) => [(h.company as any)._id, (h.company as any)])
    ).values()
  )

  // Filter heads by company
  const filteredHeads = filterCompany
    ? heads.filter(
        (h) =>
          h.company &&
          typeof h.company === 'object' &&
          (h.company as any)._id === filterCompany
      )
    : heads

  if (loading) {
    return (
      <DashboardLayout title="Department Heads" subtitle="All department heads across the organization" onRefresh={loadDepartmentHeads}>
        <div className="px-6 pt-6">
          <LoadingSpinner message="Loading department heads..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Department Heads" subtitle="All department heads across the organization" onRefresh={loadDepartmentHeads}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">Department Heads</h1>
          <p className="text-gray-600">All department heads across the organization</p>
        </div>

        {/* Statistics */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Heads</p>
                  <p className="text-3xl font-bold text-gray-900">{heads.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Buildings className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Companies</p>
                  <p className="text-3xl font-bold text-gray-900">{companies.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Briefcase className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Departments</p>
                  <p className="text-3xl font-bold text-gray-900">{new Set(heads.map((h) => (h.department as any)?._id)).size}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Company Filter */}
        {companies.length > 1 && (
          <div className="mb-6">
            <select value={filterCompany} onChange={(e) => setFilterCompany(e.target.value)} className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 bg-white">
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <Warning className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Error Loading Department Heads</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Department Heads Grid */}
        {filteredHeads.length > 0 ? (
          <div className="space-y-6">
            {companies.map((company) => {
              const companyHeads = filteredHeads.filter((h) => h.company && typeof h.company === 'object' && (h.company as any)._id === company._id)
              if (companyHeads.length === 0) return null

              return (
                <div key={company._id}>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{company.name}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {companyHeads.map((head) => {
                      const initials = `${head.firstName?.[0]}${head.lastName?.[0]}`.toUpperCase()
                      const colors = ['bg-blue-500','bg-purple-500','bg-pink-500','bg-indigo-500','bg-cyan-500','bg-emerald-500','bg-orange-500','bg-rose-500']
                      const colorIndex = companyHeads.indexOf(head) % colors.length
                      const deptName = typeof head.department === 'object' && head.department ? (head.department as any).name : 'Department'

                      return (
                        <Link key={head._id} to={`/employees/${head._id}`} className="bg-white rounded-xl shadow-lg p-6 border-2 border-yellow-200 hover:border-yellow-400 hover:shadow-xl transition-all duration-200 group">
                          <div className="flex justify-between items-start mb-4">
                            <div className={`${colors[colorIndex]} w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md`}>{initials}</div>
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">👔 Head</span>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{head.firstName} {head.lastName}</h3>
                              <p className="text-sm text-gray-600 mt-1">{head.position || 'Position Not Set'}</p>
                            </div>

                            <div className="pt-3 border-t border-gray-200 space-y-2">
                              <div className="flex items-center gap-2">
                                <Buildings className="w-4 h-4 text-purple-600" />
                                <span className="text-sm font-medium text-gray-700">{deptName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-blue-600" />
                                <span className="text-sm text-gray-600">{head.employmentType || 'Not Specified'}</span>
                              </div>
                              {head.email && (<div className="text-xs text-gray-500 truncate" title={head.email}>{head.email}</div>)}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 font-medium text-lg">No department heads found</p>
            <p className="text-gray-500 text-sm mt-2">{filterCompany ? 'No heads in the selected company' : 'No heads have been assigned yet'}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

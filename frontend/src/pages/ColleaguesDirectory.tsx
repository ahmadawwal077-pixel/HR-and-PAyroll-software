import React, { useState, useEffect } from 'react'
import { MapPin, User as UserIcon } from 'phosphor-react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'

interface Colleague {
  _id: string
  firstName: string
  lastName: string
  email: string
  position: string
  department: any
  profilePhoto?: string
  workLocation?: string
}

export default function ColleaguesDirectory() {
  const [colleagues, setColleagues] = useState<Colleague[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedDept, setSelectedDept] = useState('')
  const [departments, setDepartments] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const limit = 20

  useEffect(() => {
    fetchColleagues()
    fetchDepartments()
  }, [page, search, selectedDept])

  const fetchColleagues = async () => {
    try {
      setLoading(true)
      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search && { search }),
        ...(selectedDept && { department: selectedDept })
      })

      const res = await client.get(`/api/employee/colleagues?${query}`)
      setColleagues(res.data.data)
      setTotalPages(res.data.pagination.pages)
      setError('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load colleagues')
    } finally {
      setLoading(false)
    }
  }

  const fetchDepartments = async () => {
    try {
      const res = await client.get('/api/departments')
      setDepartments(res.data.data || [])
    } catch (err) {
      // Silently fail for departments
    }
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleDeptChange = (value: string) => {
    setSelectedDept(value)
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="Colleagues Directory"
          description="Find and connect with your colleagues"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6">
        {/* Search and Filter */}
        <div className="bg-white rounded shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Name or Email
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search colleagues..."
                className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => handleDeptChange(e.target.value)}
                className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Colleagues Grid */}
        <div>
          {loading ? (
            <LoadingSpinner message="Loading colleagues..." />
          ) : colleagues.length === 0 ? (
            <div className="bg-white rounded shadow p-12 text-center">
              <p className="text-gray-500">No colleagues match your search</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {colleagues.map(colleague => (
                  <div key={colleague._id} className="bg-white rounded shadow hover:shadow-lg transition overflow-hidden">
                    <div className="h-24 bg-gradient-to-r from-blue-600 to-blue-400"></div>

                    <div className="p-6 text-center">
                      <div className="w-20 h-20 mx-auto -mt-12 mb-4 rounded-full bg-gray-300 border-4 border-white flex items-center justify-center">
                        <UserIcon size={48} className="text-gray-600" />
                      </div>

                      <h3 className="text-lg font-semibold text-gray-800">
                        {colleague.firstName} {colleague.lastName}
                      </h3>

                      <p className="text-sm text-blue-600 font-medium mt-1">
                        {colleague.position || 'Employee'}
                      </p>

                      <p className="text-xs text-gray-600 mt-1">
                        {colleague.department?.name || 'Unknown Department'}
                      </p>

                      {colleague.workLocation && (
                        <p className="text-xs text-gray-500 mt-2 flex items-center justify-center gap-1">
                          <MapPin size={14} /> {colleague.workLocation}
                        </p>
                      )}

                      <div className="mt-4 pt-4 border-t space-y-2">
                        <a
                          href={`mailto:${colleague.email}`}
                          className="block text-sm text-blue-600 hover:underline"
                        >
                          {colleague.email}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mb-8">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let p = i + 1
                      if (totalPages > 5 && page > 3) {
                        p = page - 2 + i
                      }
                      if (p > totalPages) return null
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`px-3 py-2 rounded ${
                            page === p
                              ? 'bg-blue-600 text-white'
                              : 'border hover:bg-gray-100'
                          }`}
                        >
                          {p}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * DepartmentTree.tsx - Visual Department Hierarchy
 * Displays organization structure with expandable departments
 */

import React, { useEffect, useState } from 'react'
import client from '../api/client'
import { Department, Employee } from '../types'
import { CaretDown, CaretRight, Buildings, Users, Warning } from 'phosphor-react'
import LoadingSpinner from './LoadingSpinner'

interface ExpandedState {
  [key: string]: boolean
}

interface DepartmentNodeProps {
  department: Department
  employees: Employee[]
  isExpanded: boolean
  onToggle: () => void
  level: number
}

function DepartmentNode({ department, employees, isExpanded, onToggle, level }: DepartmentNodeProps) {
  const deptEmployees = employees.filter((emp) => {
    const empDept = emp.department
    if (typeof empDept === 'object' && empDept !== null) {
      return (empDept as any)._id === department._id
    }
    return empDept === department._id
  })

  return (
    <div style={{ marginLeft: `${level * 20}px` }} className="mb-2">
      {/* Department Node */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 p-3 rounded-lg hover:bg-blue-50 transition text-left group"
      >
        <div className="flex items-center gap-2 flex-1">
          {deptEmployees.length > 0 ? (
            isExpanded ? (
              <CaretDown className="w-5 h-5 text-blue-600" />
            ) : (
              <CaretRight className="w-5 h-5 text-blue-600" />
            )
          ) : (
            <div className="w-5" />
          )}
          <Buildings className="w-5 h-5 text-purple-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-gray-900">{department.name}</p>
            <p className="text-xs text-gray-500">
              {deptEmployees.length} employee{deptEmployees.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </button>

      {/* Expanded Employees List */}
      {isExpanded && deptEmployees.length > 0 && (
        <div className="ml-6 space-y-1 mt-1">
          {deptEmployees.map((emp) => (
            <div
              key={emp._id}
              className="p-2 rounded hover:bg-gray-50 flex items-center gap-2 text-sm"
            >
              <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">
                  {emp.firstName} {emp.lastName}
                </p>
              </div>
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded flex-shrink-0">
                {emp.position}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function DepartmentTree() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [deptRes, empRes] = await Promise.all([
        client.get('/api/departments'),
        client.get('/api/employees?limit=100'),
      ])

      setDepartments(deptRes.data.data || [])
      setEmployees(empRes.data.data || [])

      // Expand all by default
      const initialExpanded: ExpandedState = {}
      ;(deptRes.data.data || []).forEach((dept: Department) => {
        initialExpanded[dept._id || ''] = true
      })
      setExpanded(initialExpanded)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load organizational data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleDepartment = (deptId: string | undefined) => {
    if (!deptId) return
    setExpanded((prev) => ({
      ...prev,
      [deptId]: !prev[deptId],
    }))
  }

  const toggleAll = (expandAll: boolean) => {
    const newExpanded: ExpandedState = {}
    departments.forEach((dept) => {
      newExpanded[dept._id || ''] = expandAll
    })
    setExpanded(newExpanded)
  }

  // Filter departments and employees by search term
  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredEmployees = employees.filter(
    (emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner message="Loading organization..." />
      </div>
    )
  }

  const showResults = searchTerm.length > 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold">Department Hierarchy</h1>
        {!showResults && (
          <div className="flex gap-2">
            <button
              onClick={() => toggleAll(true)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
            >
              Expand All
            </button>
            <button
              onClick={() => toggleAll(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
            >
              Collapse All
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search departments or employees..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <Warning className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-red-700">{error}</p>
            <button
              onClick={loadData}
              className="mt-2 text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {!error && (
        <>
          {showResults ? (
            // Search Results
            <div className="space-y-4">
              {/* Matching Departments */}
              {filteredDepartments.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-bold mb-4">Departments</h2>
                  <div className="space-y-2">
                    {filteredDepartments.map((dept) => (
                      <div
                        key={dept._id}
                        className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50"
                      >
                        <p className="font-semibold">{dept.name}</p>
                        <p className="text-sm text-gray-600">
                          {employees.filter((e) => {
                            const empDept = e.department
                            if (typeof empDept === 'object' && empDept !== null) {
                              return (empDept as any)._id === dept._id
                            }
                            return empDept === dept._id
                          }).length}{' '}
                          employees
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matching Employees */}
              {filteredEmployees.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-bold mb-4">Employees</h2>
                  <div className="space-y-3">
                    {filteredEmployees.map((emp) => {
                      const deptName =
                        typeof emp.department === 'object' && emp.department !== null
                          ? (emp.department as any).name
                          : emp.department
                      return (
                        <div
                          key={emp._id}
                          className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50"
                        >
                          <p className="font-semibold">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{emp.position}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {deptName || 'Unassigned'}
                            </span>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              {emp.employmentType}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {filteredDepartments.length === 0 && filteredEmployees.length === 0 && (
                <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
                  <p>No results found for "{searchTerm}"</p>
                </div>
              )}
            </div>
          ) : (
            // Normal Tree View
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Tree */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">Organizational Structure</h2>
                {departments.length > 0 ? (
                  <div className="space-y-2">
                    {departments.map((dept) => (
                      <DepartmentNode
                        key={dept._id}
                        department={dept}
                        employees={employees}
                        isExpanded={!!expanded[dept._id || '']}
                        onToggle={() => toggleDepartment(dept._id)}
                        level={0}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No departments found</p>
                )}
              </div>

              {/* Statistics Sidebar */}
              <div className="space-y-4">
                {/* Summary Stats */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4">Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <span className="text-sm font-medium">Total Departments</span>
                      <span className="text-lg font-bold text-blue-600">{departments.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                      <span className="text-sm font-medium">Total Employees</span>
                      <span className="text-lg font-bold text-green-600">{employees.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                      <span className="text-sm font-medium">Avg per Dept</span>
                      <span className="text-lg font-bold text-purple-600">
                        {departments.length > 0
                          ? Math.round(employees.length / departments.length)
                          : 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Top Departments by Size */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4">Largest Departments</h3>
                  <div className="space-y-2">
                    {departments
                      .map((dept) => ({
                        dept,
                        count: employees.filter((e) => {
                          const empDept = e.department
                          if (typeof empDept === 'object' && empDept !== null) {
                            return (empDept as any)._id === dept._id
                          }
                          return empDept === dept._id
                        }).length,
                      }))
                      .sort((a, b) => b.count - a.count)
                      .slice(0, 5)
                      .map((item) => (
                        <div key={item.dept._id} className="flex justify-between items-center">
                          <p className="text-sm font-medium text-gray-700">{item.dept.name}</p>
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm font-semibold">
                            {item.count}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

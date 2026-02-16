import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Warning, PencilSimple, TrashSimple, Buildings, X, Crown, User, Bell } from 'phosphor-react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import DashboardLayout from '../components/DashboardLayout'
import LoadingSpinner from '../components/LoadingSpinner'

export default function DepartmentList(){
  const [depts, setDepts] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [selectedDept, setSelectedDept] = useState<string | null>(null)
  const [updatingHeadId, setUpdatingHeadId] = useState<string | null>(null)
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
  const navigate = useNavigate()

  const loadDepartments = async () => {
    try {
      setLoading(true)
      setError(null)
      const [deptRes, empRes] = await Promise.all([
        client.get('/api/departments'),
        client.get('/api/employees', { params: { limit: 100 } })
      ])
      setDepts(deptRes.data.data || [])
      setEmployees(empRes.data.data || [])
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to load departments'
      setError(errorMsg)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Calculate department employee counts
  const deptCount = employees.reduce((acc: any, e: any) => {
    const dept = e.department?.name || 'No Dept'
    acc[dept] = (acc[dept] || 0) + 1
    return acc
  }, {})

  useEffect(() => {
    loadDepartments()
  }, [])

  const handleDeptSelect = (dept: string) => {
    setSelectedDept(selectedDept === dept ? null : dept)
  }

  const toggleDepartmentHead = async (empId: string, isCurrentHead: boolean) => {
    try {
      setUpdatingHeadId(empId)
      await client.put(`/api/employees/${empId}`, {
        isDepartmentHead: !isCurrentHead
      })
      // Refresh employees to show updated status
      const empRes = await client.get('/api/employees', { params: { limit: 100 } })
      setEmployees(empRes.data.data || [])
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to update department head'
      setError(errorMsg)
      console.error(err)
    } finally {
      setUpdatingHeadId(null)
    }
  }

  const deleteDept = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return
    
    try {
      setDeletingId(id)
      const res = await client.delete(`/api/departments/${id}`)
      if (res.data.success) {
        setDepts(depts.filter(d => d._id !== id))
      } else {
        setError(res.data.message || 'Failed to delete department')
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to delete department'
      setError(errorMsg)
      console.error(err)
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner fullPage message="Loading departments..." />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout >
      <div className="px-6 pt-8">
        <PageHeader
          title="Departments"
          description="Manage your organizational departments"
          icon={<Buildings size={32} />}
          variant="white"
          action={{
            label: '+ Add Department',
            onClick: () => navigate('/departments/new'),
            variant: 'success'
          }}
        />
      </div>

      <div className="px-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-start gap-3">
            <Warning className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-red-700 font-medium">Error</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Department Overview */}
        {employees.length > 0 && Object.keys(deptCount).length > 0 && (
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl shadow-sm border border-slate-200 p-8 mb-8">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Department Overview</h3>
              <p className="text-slate-600 text-sm">Summary of employees across all departments</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(deptCount).map(([dept, count], index) => {
                const isSelected = selectedDept === dept
                const deptColors = ['from-blue-50 to-blue-100 border-blue-200', 'from-purple-50 to-purple-100 border-purple-200', 'from-green-50 to-green-100 border-green-200', 'from-orange-50 to-orange-100 border-orange-200', 'from-pink-50 to-pink-100 border-pink-200', 'from-indigo-50 to-indigo-100 border-indigo-200', 'from-cyan-50 to-cyan-100 border-cyan-200', 'from-amber-50 to-amber-100 border-amber-200', 'from-emerald-50 to-emerald-100 border-emerald-200', 'from-rose-50 to-rose-100 border-rose-200']
                const colorClass = deptColors[index % deptColors.length]
                return (
                  <div 
                    key={dept}
                    onClick={() => handleDeptSelect(dept)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleDeptSelect(dept)
                      }
                    }}
                    className={`p-6 rounded-xl border-2 cursor-pointer transition duration-300 group select-none bg-gradient-to-br ${colorClass} ${
                      isSelected
                        ? 'border-blue-400 shadow-xl scale-105'
                        : 'hover:shadow-lg hover:scale-102'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-blue-500 group-hover:scale-110 transition duration-300"><Bell size={40} weight="fill" /></div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">{count as number}</p>
                        <p className="text-xs text-slate-600 mt-1 font-medium">Employees</p>
                      </div>
                    </div>
                    <h4 className={`font-bold text-lg mb-1 transition ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{dept}</h4>
                    <p className="text-xs text-slate-600 mb-3">Department</p>
                    {isSelected && (
                      <div className="pt-3 border-t border-slate-300">
                        <p className="text-xs text-blue-700 font-medium">✓ Selected</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Modal for Selected Department Employees */}
        {selectedDept && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-96 overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Buildings size={24} className="text-blue-600" />
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedDept} Employees
                  </h3>
                  <span className="px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-sm font-medium text-blue-700">
                    {employees.filter(e => e.department?.name === selectedDept).length}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedDept(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-600"
                  title="Close"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body - Employee List */}
              <div className="overflow-y-auto flex-1 p-6">
                {employees.filter(e => e.department?.name === selectedDept).length > 0 ? (
                  <div className="space-y-3">
                    {employees.filter(e => e.department?.name === selectedDept).map((emp) => (
                      <div key={emp._id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 hover:shadow-md transition flex items-center justify-between cursor-pointer group" onClick={() => setSelectedEmployee(emp)}>
                        <div className="flex-1 group-hover:text-blue-600 transition">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-semibold text-slate-900 group-hover:text-blue-600">{emp.firstName} {emp.lastName}</p>
                            {emp.isDepartmentHead && (
                              <div className="relative group">
                                <Crown size={16} className="text-amber-500" />
                                <span className="absolute left-0 bottom-full mb-1 px-2 py-1 text-xs font-medium text-white bg-slate-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none">
                                  Department Head
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-xs text-slate-600">
                            <div>
                              <span className="font-medium text-slate-500">Job Title:</span>
                              <p>{emp.jobTitle || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-slate-500">Employee ID:</span>
                              <p>{emp.employeeId || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-slate-500">Email:</span>
                              <p className="truncate">{emp.email || 'N/A'}</p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleDepartmentHead(emp._id, emp.isDepartmentHead)}
                          disabled={updatingHeadId === emp._id}
                          className={`ml-4 px-4 py-2 rounded-lg font-medium text-sm transition ${
                            emp.isDepartmentHead
                              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          } disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap`}
                        >
                          {updatingHeadId === emp._id ? (
                            <span className="flex items-center gap-2">
                              <div className="inline-block w-3.5 h-3.5 border-2 border-transparent border-t-blue-600 rounded-full animate-spin"></div>
                              Updating...
                            </span>
                          ) : emp.isDepartmentHead ? (
                            'Remove Head'
                          ) : (
                            'Make Head'
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Buildings size={32} className="mx-auto text-slate-300 mb-2" />
                    <p>No employees found in this department</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Employee Profile Modal */}
        {selectedEmployee && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                    </h3>
                    <p className="text-sm text-slate-600">{selectedEmployee.jobTitle || 'Employee'}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition text-slate-600"
                  title="Close"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body - Profile Details */}
              <div className="overflow-y-auto flex-1 p-6">
                <div className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3">Personal Information</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Full Name</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.firstName} {selectedEmployee.lastName}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Email</p>
                        <p className="font-semibold text-slate-900 break-all">{selectedEmployee.email || 'N/A'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Phone</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.phone || 'N/A'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Alternate Phone</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.alternatePhone || 'N/A'}</p>
                      </div>
                      {selectedEmployee.dob && (
                        <div className="bg-slate-50 rounded-lg p-4">
                          <p className="text-xs font-medium text-slate-500 mb-1">Date of Birth</p>
                          <p className="font-semibold text-slate-900">{new Date(selectedEmployee.dob).toLocaleDateString()}</p>
                        </div>
                      )}
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Marital Status</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.maritalStatus || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Employment Information */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3">Employment Information</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Employee ID</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.employeeId || 'N/A'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Job Title</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.jobTitle || 'N/A'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Department</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.department?.name || 'N/A'}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Employment Type</p>
                        <p className="font-semibold text-slate-900">{selectedEmployee.employmentType || 'N/A'}</p>
                      </div>
                      {selectedEmployee.startDate && (
                        <div className="bg-slate-50 rounded-lg p-4">
                          <p className="text-xs font-medium text-slate-500 mb-1">Start Date</p>
                          <p className="font-semibold text-slate-900">{new Date(selectedEmployee.startDate).toLocaleDateString()}</p>
                        </div>
                      )}
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-xs font-medium text-slate-500 mb-1">Status</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                          selectedEmployee.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {selectedEmployee.status || 'Active'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  {(selectedEmployee.address || selectedEmployee.city || selectedEmployee.state) && (
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-3">Address</h4>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <p className="font-semibold text-slate-900">{selectedEmployee.address || 'N/A'}</p>
                        <p className="text-slate-600 text-sm">
                          {[selectedEmployee.city, selectedEmployee.state, selectedEmployee.zipCode, selectedEmployee.country]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {depts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Buildings size={32} className="text-blue-600" />
            </div>
            <p className="text-slate-500 text-lg font-medium">No departments found</p>
            <p className="text-slate-400 text-sm mt-1">Create your first department to get started</p>
            <button 
              onClick={() => navigate('/departments/new')}
              className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Create First Department
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {depts.map((d) => (
              <div key={d._id} className="group bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-blue-200 transition-all duration-300 cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center group-hover:from-blue-100 group-hover:to-blue-200 transition-all">
                    <Buildings size={24} className="text-blue-600" />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => navigate(`/departments/${d._id}/edit`)} 
                      className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                      title="Edit department"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button 
                      onClick={() => deleteDept(d._id)} 
                      disabled={deletingId === d._id}
                      className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete department"
                    >
                      {deletingId === d._id ? (
                        <div className="inline-block w-4 h-4 border-2 border-transparent border-t-blue-600 rounded-full animate-spin"></div>
                      ) : (
                        <TrashSimple size={16} />
                      )}
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition">{d.name}</h3>
                <p className="text-sm text-slate-500">Department</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

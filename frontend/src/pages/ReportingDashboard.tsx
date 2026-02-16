import React, { useEffect, useState } from 'react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import DashboardLayout from '../components/DashboardLayout'
import StatCard from '../components/StatCard'
import ChartCard from '../components/ChartCard'
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ChartBar, Users, CurrencyDollar, TrendDown, Crown, CheckCircle } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'

export default function ReportingDashboard(){
  const [report, setReport] = useState<any>({})
  const [emps, setEmps] = useState<any[]>([])
  const [heads, setHeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDept, setSelectedDept] = useState<string | null>(null)
  const [assigningHead, setAssigningHead] = useState<string | null>(null)

  useEffect(()=>{
    loadReport()
  },[])

  const loadReport = async () => {
    try{
      setLoading(true)
      const [eres, sres, hres] = await Promise.all([
        client.get('/api/employees', { params: { limit: 100 } }),
        client.get('/api/salaries/report/payroll'),
        client.get('/api/employees/department-heads')
      ])
      setEmps(eres.data.data || [])
      setReport(sres.data || {})
      setHeads(hres.data.data || [])
    }catch(err){ console.error(err) }
    finally{ setLoading(false) }
  }

  const toggleDepartmentHead = async (empId: string, isCurrentHead: boolean) => {
    try {
      setAssigningHead(empId)
      await client.put(`/api/employees/${empId}`, {
        isDepartmentHead: !isCurrentHead
      })
      // Refresh the data
      loadReport()
    } catch (err) {
      console.error('Error updating department head:', err)
    } finally {
      setAssigningHead(null)
    }
  }

  // Employee distribution by employment type
  const empTypeCount = emps.reduce((acc: any, e: any) => {
    const type = e.employmentType || 'NOT_SET'
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {})

  // Department distribution
  const deptCount = emps.reduce((acc: any, e: any) => {
    const dept = e.department?.name || 'No Dept'
    acc[dept] = (acc[dept] || 0) + 1
    return acc
  }, {})

  // Chart data for employment types
  const empTypeData = Object.entries(empTypeCount).map(([name, value], idx) => {
    const colors = ['#2563eb', '#059669', '#f59e0b', '#8b5cf6', '#ef4444']
    return {
      name,
      value: value as number,
      color: colors[idx % colors.length]
    }
  })

  // Chart data for departments
  const deptData = Object.entries(deptCount).map(([name, value]) => ({
    name,
    employees: value as number
  }))

  // Map department names to department heads
  const headByDept = heads.reduce((acc: any, head: any) => {
    const deptName = head.department?.name || 'No Dept'
    acc[deptName] = head
    return acc
  }, {})

  // Top salaries
  const topSalaries = report.salaries?.sort((a: any, b: any) => b.baseSalary - a.baseSalary).slice(0, 10) || []

  if (loading) {
    return (
      <DashboardLayout title="Reports & Analytics" subtitle="Comprehensive workforce and payroll analytics" onRefresh={loadReport}>
        <LoadingSpinner message="Loading reports..." />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Reports & Analytics" subtitle="Comprehensive workforce and payroll analytics" onRefresh={loadReport}>
      <div className="px-6 pt-8">
        <PageHeader
          title="Reports & Analytics"
          icon={<ChartBar size={32} />}
          variant="white"
        />
      </div>

      <div className="px-6 space-y-8">
        {/* Key Metrics */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Key Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Employees"
              value={emps.length}
              icon={<Users size={24} />}
              iconColor="blue"
              subtitle="Total workforce"
            />
            <StatCard
              title="Total Payroll"
              value={`$${(report.totalPayroll || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<CurrencyDollar size={24} />}
              iconColor="green"
              subtitle="Monthly spend"
            />
            <StatCard
              title="Avg Salary"
              value={`$${(report.avgSalary || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<TrendDown size={24} />}
              iconColor="amber"
              subtitle="Per employee"
            />
            <StatCard
              title="Cost per Employee"
              value={`$${(report.totalPayroll / emps.length || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<CurrencyDollar size={24} />}
              iconColor="purple"
              subtitle="Monthly average"
            />
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Employment Type */}
          {empTypeData.length > 0 && (
            <ChartCard
              title="Employment Type Distribution"
              subtitle="Breakdown of your workforce"
            >
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={empTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {empTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {/* Department Distribution */}
          {deptData.length > 0 && (
            <ChartCard
              title="Department Distribution"
              subtitle="Employees by department"
            >
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={deptData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', backgroundColor: '#fff' }} />
                  <Bar dataKey="employees" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>

        {/* Top Salaries */}
        {topSalaries.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Top 10 Highest Salaries</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Employee</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Position</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {topSalaries.map((s: any, idx: number) => (
                    <tr key={s._id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs mr-3">#{idx + 1}</span>
                        {s.employee?.firstName} {s.employee?.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{s.employee?.position || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">${s.baseSalary.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Department Drill-down */}
        {selectedDept && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Employees in {selectedDept}</h3>
                <p className="text-sm text-slate-600 mt-1">
                  {emps.filter((emp: any) => (emp.department?.name || 'No Dept') === selectedDept).length} employees
                </p>
              </div>
              <button 
                onClick={() => setSelectedDept(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition"
              >
                Clear Filter
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Employee</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Position</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Employment Type</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Salary</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Status</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {emps
                    .filter((emp: any) => (emp.department?.name || 'No Dept') === selectedDept)
                    .map((emp: any) => {
                      const salary = report.salaries?.find((s: any) => s.employee?._id === emp._id)
                      const isHead = emp.isDepartmentHead
                      return (
                        <tr key={emp._id} className={`border-b border-slate-100 hover:bg-slate-50 ${isHead ? 'bg-yellow-50' : ''}`}>
                          <td className="px-6 py-4 text-sm font-medium text-slate-900 flex items-center gap-2">
                            {isHead && (
                              <Crown className="w-4 h-4 text-yellow-500" />
                            )}
                            {emp.firstName} {emp.lastName}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{emp.position || 'N/A'}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">{emp.employmentType || 'N/A'}</span>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900 text-right">
                            ${salary?.baseSalary?.toLocaleString() || '0'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {isHead ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                                <Crown className="w-3 h-3" /> Department Head
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">Employee</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button 
                              onClick={() => toggleDepartmentHead(emp._id, isHead)}
                              disabled={assigningHead === emp._id}
                              className={`px-3 py-1 rounded text-xs font-medium transition ${
                                isHead
                                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              } ${assigningHead === emp._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                              {assigningHead === emp._id ? 'Updating...' : isHead ? 'Remove Head' : 'Make Head'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
              {emps.filter((emp: any) => (emp.department?.name || 'No Dept') === selectedDept).length === 0 && (
                <div className="text-center py-8 text-slate-500">No employees in this department</div>
              )}
            </div>
            
            {/* Cumulative Payroll */}
            {emps.filter((emp: any) => (emp.department?.name || 'No Dept') === selectedDept).length > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-slate-50 rounded-lg border border-blue-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CurrencyDollar size={20} className="text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">Total Department Payroll</p>
                      <p className="text-xs text-slate-600 mt-1">{selectedDept} Total Monthly Cost</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      ${(report.salaries
                        ?.filter((s: any) => {
                          const emp = emps.find((e: any) => e._id === s.employee?._id)
                          return emp && (emp.department?.name || 'No Dept') === selectedDept
                        })
                        .reduce((sum: number, s: any) => sum + (s.baseSalary || 0), 0) || 0)
                        .toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

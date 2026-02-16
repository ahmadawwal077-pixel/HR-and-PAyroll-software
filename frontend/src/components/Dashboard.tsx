/**
 * Dashboard.tsx - Admin Dashboard with Statistics
 * Displays company-wide statistics, recent employees, and quick actions
 */

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { Employee, Department, DashboardStats } from '../types'
import {
  Users,
  Buildings,
  TrendUp,
  UserPlus,
  ChartBar,
  Warning,
  CaretRight,
  EnvelopeOpen,
  Phone,
  Calendar,
  CheckCircle,
  Clock,
} from 'phosphor-react'
import LoadingSpinner from './LoadingSpinner'

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  bgColor: string
  textColor: string
  trend?: { value: number; isPositive: boolean }
  onClick?: () => void
}

function StatCard({ label, value, icon, bgColor, textColor, trend, onClick }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 p-6 flex items-start gap-4 border border-gray-100 cursor-pointer group"
    >
      <div className={`${bgColor} p-4 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">{label}</p>
        <div className="flex items-end gap-3 mt-2">
          <p className={`text-3xl font-bold ${textColor}`}>{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              <TrendUp className="w-3 h-3" style={{ transform: trend.isPositive ? 'none' : 'rotateZ(180deg)' }} />
              {trend.value}%
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface RecentEmployeeProps {
  employee: Employee
  index: number
}

function RecentEmployee({ employee, index }: RecentEmployeeProps) {
  const badgeColor =
    employee.employmentType === 'FULL_TIME'
      ? 'bg-green-100 text-green-700'
      : employee.employmentType === 'PART_TIME'
        ? 'bg-blue-100 text-blue-700'
        : 'bg-yellow-100 text-yellow-700'

  const initials = `${employee.firstName?.[0]}${employee.lastName?.[0]}`.toUpperCase()
  const avatarBg = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-500'][index % 5]

  return (
    <Link
      to={`/employees/${employee._id}`}
      className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
    >
      <div className="flex items-center gap-3">
        <div className={`${avatarBg} w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm`}>
          {initials}
        </div>
        <div>
          <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {employee.firstName} {employee.lastName}
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>{employee.position || 'No Position'}</span>
            {employee.department && <span className="text-gray-300">•</span>}
            {employee.department && (
              <span>{typeof employee.department === 'object' ? (employee.department as any).name : 'Department'}</span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>{employee.employmentType}</span>
        <CaretRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
      </div>
    </Link>
  )
}

interface DepartmentChartProps {
  data: Array<{ department: string; count: number }>
}

function DepartmentChart({ data }: DepartmentChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1)

  if (data.length === 0) {
    return (
      <div className="text-center py-12">
        <Buildings className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">No departments yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.department} className="group">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{item.department}</p>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold text-xs">
              <Users className="w-3.5 h-3.5" />
              {item.count}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-sm">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${(item.count / maxCount) * 100}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load employees with error handling
      let employees: Employee[] = []
      try {
        const empRes = await client.get('/api/employees', { params: { limit: 100 } })
        employees = empRes.data.data || []
      } catch (empErr) {
        console.warn('Failed to load employees, continuing with empty list:', empErr)
        employees = []
      }

      // Load departments
      const deptRes = await client.get('/api/departments')
      const depts = deptRes.data.data || []
      setDepartments(depts)

      // Get recent employees (last 5 sorted by creation date)
      const sorted = [...employees].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      setRecentEmployees(sorted.slice(0, 5))

      // Calculate statistics
      const activeEmployees = employees.filter((e: Employee) => !e.isArchived).length
      const thisMonth = new Date()
      const lastMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1)

      const newEmployeesThisMonth = employees.filter((e: Employee) => {
        const startDate = new Date(e.startDate || 0)
        return startDate >= lastMonth
      }).length

      // Group by department
      const employeesByDept = employees.reduce(
        (acc: Record<string, number>, emp: Employee) => {
          const deptName =
            typeof emp.department === 'object' && emp.department !== null
              ? (emp.department as any).name
              : emp.department
                ? 'Unassigned'
                : 'Unassigned'
          acc[deptName || 'Unassigned'] = (acc[deptName || 'Unassigned'] || 0) + 1
          return acc
        },
        {}
      )

      // Group by employment type
      const employeesByType = employees.reduce(
        (acc: Record<string, number>, emp: Employee) => {
          acc[emp.employmentType || 'Not Set'] = (acc[emp.employmentType || 'Not Set'] || 0) + 1
          return acc
        },
        {}
      )

      setStats({
        totalEmployees: employees.length,
        activeEmployees,
        totalDepartments: depts.length,
        newEmployeesThisMonth,
        employeesByDepartment: Object.entries(employeesByDept)
          .map(([department, count]) => ({ department, count: count as number }))
          .sort((a, b) => b.count - a.count),
        employeesByType: Object.entries(employeesByType).map(([type, count]) => ({
          type,
          count: count as number,
        })),
      })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <LoadingSpinner fullPage message="Loading dashboard..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full border-l-4 border-red-600">
          <div className="flex items-start gap-4">
            <Warning className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Error Loading Dashboard</h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={loadDashboardData}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const totalEmployeesTrend = stats ? Math.round((stats.activeEmployees / Math.max(stats.totalEmployees, 1)) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
              Dashboard
            </h1>
            <p className="text-gray-600">Welcome back! Here's your company overview.</p>
          </div>
          <button
            onClick={loadDashboardData}
            className="px-6 py-2.5 bg-white border-2 border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 font-semibold transition-all duration-200 flex items-center gap-2 shadow-sm"
          >
            <Clock className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Statistics Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              label="Total Employees"
              value={stats.totalEmployees}
              icon={<Users className="w-7 h-7 text-blue-600" />}
              bgColor="bg-blue-100"
              textColor="text-blue-600"
              trend={{ value: totalEmployeesTrend, isPositive: true }}
            />
            <StatCard
              label="Active Employees"
              value={stats.activeEmployees}
              icon={<CheckCircle className="w-7 h-7 text-green-600" />}
              bgColor="bg-green-100"
              textColor="text-green-600"
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              label="Departments"
              value={stats.totalDepartments}
              icon={<Buildings className="w-7 h-7 text-purple-600" />}
              bgColor="bg-purple-100"
              textColor="text-purple-600"
            />
            <StatCard
              label="New This Month"
              value={stats.newEmployeesThisMonth}
              icon={<UserPlus className="w-7 h-7 text-orange-600" />}
              bgColor="bg-orange-100"
              textColor="text-orange-600"
              trend={{ value: 25, isPositive: true }}
            />
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Recent Employees - Col Span 2 */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Recent Employees</h2>
                <p className="text-sm text-gray-500 mt-1">Latest team members joined</p>
              </div>
              <Link to="/employees" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-all">
                View All
                <CaretRight className="w-4 h-4" />
              </Link>
            </div>

            {recentEmployees.length > 0 ? (
              <div className="space-y-3">
                {recentEmployees.map((emp, idx) => (
                  <RecentEmployee key={emp._id} employee={emp} index={idx} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No employees yet</p>
                <p className="text-gray-400 text-sm mt-1">Add your first employee to get started</p>
              </div>
            )}
          </div>

          {/* Quick Actions Sidebar */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-fit">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to="/employees/new"
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-400 transition-all duration-200 group"
              >
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="font-semibold">Add Employee</span>
              </Link>
              <Link
                to="/departments"
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-400 transition-all duration-200 group"
              >
                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                  <Buildings className="w-5 h-5" />
                </div>
                <span className="font-semibold">Departments</span>
              </Link>
              <Link
                to="/org-chart"
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 transition-all duration-200 group"
              >
                <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                  <Users className="w-5 h-5" />
                </div>
                <span className="font-semibold">Org Chart</span>
              </Link>
              <Link
                to="/salary"
                className="flex items-center gap-3 p-4 rounded-lg border-2 border-green-200 text-green-600 hover:bg-green-50 hover:border-green-400 transition-all duration-200 group"
              >
                <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                  <ChartBar className="w-5 h-5" />
                </div>
                <span className="font-semibold">Payroll</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {stats && (stats.employeesByDepartment.length > 0 || stats.employeesByType.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Employees by Department */}
            {stats.employeesByDepartment.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="mb-6 pb-4 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">Employees by Department</h2>
                  <p className="text-sm text-gray-500 mt-1">Distribution across departments</p>
                </div>
                <DepartmentChart data={stats.employeesByDepartment} />
              </div>
            )}

            {/* Employees by Type */}
            {stats.employeesByType.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="mb-6 pb-4 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">Employment Types</h2>
                  <p className="text-sm text-gray-500 mt-1">Breakdown by employment status</p>
                </div>
                <div className="space-y-4">
                  {stats.employeesByType.map((item) => {
                    const colors: Record<string, { bg: string; border: string; text: string }> = {
                      'FULL_TIME': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
                      'PART_TIME': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
                      'CONTRACT': { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
                      'TEMPORARY': { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700' },
                    }
                    const style = colors[item.type] || { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700' }
                    return (
                      <div key={item.type} className={`p-4 rounded-lg border-2 ${style.border} ${style.bg}`}>
                        <div className="flex justify-between items-center">
                          <span className={`font-semibold ${style.text}`}>{item.type}</span>
                          <span className={`text-xl font-bold ${style.text}`}>{item.count}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

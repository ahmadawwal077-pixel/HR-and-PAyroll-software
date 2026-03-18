import React, { useEffect, useState } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/StatCard'
import ChartCard from '../components/ChartCard'
import EmployeeDistributionChart from '../components/EmployeeDistributionChart'
import DepartmentChart from '../components/DepartmentChart'
import HiringTrendChart from '../components/HiringTrendChart'
import RecentActivity from '../components/RecentActivity'
import QuickActions from '../components/QuickActions'
import LoadingSpinner from '../components/LoadingSpinner'
import { Users, Buildings, TrendUp, Briefcase, List, X, Bell, User, ArrowClockwise, ChartBar, FileText, Calendar, Clipboard, CurrencyDollar } from 'phosphor-react'
import { useLocation, useNavigate } from 'react-router-dom'

interface Employee {
  _id: string
  firstName: string
  lastName: string
  position: string
  department: string | { name: string }
  startDate: string
  createdAt: string
  employmentType: string
}

interface Department {
  _id: string
  name: string
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [labelVisible, setLabelVisible] = useState(true)
  const [profileMenu, setProfileMenu] = useState(false)

  const handleSidebarToggle = () => {
    if (sidebarOpen) {
      setLabelVisible(false)
      setTimeout(() => setSidebarOpen(false), 200)
    } else {
      setSidebarOpen(true)
      setTimeout(() => setLabelVisible(true), 50)
    }
  }
  const [refreshing, setRefreshing] = useState(false)
  const [stats, setStats] = useState({ 
    headcount: 0, 
    departments: 0,
    activeEmployees: 0,
    newThisMonth: 0
  })
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departmentData, setDepartmentData] = useState<Array<{ name: string; employees: number }>>([])
  const [hiringTrend, setHiringTrend] = useState<Array<{ month: string; hires: number }>>([])
  const [loading, setLoading] = useState(true)

  const sidebarItems = [
    { label: 'Dashboard', href: '/', icon: <ChartBar size={18} /> },
    { label: 'Employees', href: '/employees', icon: <Users size={18} /> },
    { label: 'Departments', href: '/departments', icon: <Buildings size={18} /> },
    { label: 'Payroll', href: '/salary', icon: <CurrencyDollar size={18} /> },
    // Org Chart and Department Heads removed
    { label: 'Reports', href: '/reports', icon: <FileText size={18} /> },
    { label: 'Deduction Rules', href: '/deductions', icon: <Briefcase size={18} /> },
    { label: 'Recruitment', href: '/recruitment/dashboard', icon: <ChartBar size={18} /> }
  ]

  const handleLogout = async () => {
    try {
      await client.post('/api/auth/logout')
      localStorage.removeItem('token')
      navigate('/login')
    } catch (err) {
      console.error('Logout error:', err)
      navigate('/login')
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [empRes, deptRes] = await Promise.all([
        client.get('/api/employees', { params: { limit: 100 } }),
        client.get('/api/departments')
      ])

      const allEmployees = empRes.data.data || []
      const allDepartments = deptRes.data.data || []

      setEmployees(allEmployees)
      setStats({
        headcount: empRes.data.pagination?.total || 0,
        departments: allDepartments.length,
        activeEmployees: allEmployees.filter((e: Employee) => !e.employmentType || e.employmentType === 'Full-Time').length,
        newThisMonth: allEmployees.filter((e: Employee) => {
          const createdDate = new Date(e.createdAt)
          const now = new Date()
          return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear()
        }).length
      })

      // Calculate employees per department
      const deptMap: { [key: string]: number } = {}
      allEmployees.forEach((emp: Employee) => {
        const deptName = (typeof emp.department === 'object' ? emp.department?.name : emp.department) || 'Unassigned'
        deptMap[deptName] = (deptMap[deptName] || 0) + 1
      })

      setDepartmentData(
        allDepartments.map((dept: Department) => ({
          name: dept.name,
          employees: deptMap[dept.name] || 0
        }))
      )

      // Calculate hiring trend (last 6 months)
      const monthMap: { [key: string]: number } = {}
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const now = new Date()
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthKey = `${months[date.getMonth()]} ${date.getFullYear().toString().slice(-2)}`
        monthMap[monthKey] = 0
      }

      allEmployees.forEach((emp: Employee) => {
        const createdDate = new Date(emp.createdAt)
        const monthKey = `${months[createdDate.getMonth()]} ${createdDate.getFullYear().toString().slice(-2)}`
        if (monthKey in monthMap) {
          monthMap[monthKey]++
        }
      })

      setHiringTrend(Object.entries(monthMap).map(([month, hires]) => ({ month, hires: hires as number })))
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadDashboardData()
    } finally {
      setRefreshing(false)
    }
  }

  // Employment type distribution
  const employmentTypes = employees.reduce((acc: { [key: string]: number }, emp) => {
    const type = emp.employmentType || 'Not Specified'
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {})

  const employmentTypeData = Object.entries(employmentTypes).map(([name, value], idx) => {
    const colors = ['#2563eb', '#059669', '#f59e0b', '#8b5cf6', '#ef4444']
    return {
      name,
      value: value as number,
      color: colors[idx % colors.length]
    }
  })

  const recentEmployees = employees.slice(0, 5).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  useEffect(() => {
    loadDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <LoadingSpinner fullPage message="Loading dashboard..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleSidebarToggle}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all duration-300"
              title="Toggle sidebar"
            >
              <div className="transition-transform duration-300" style={{
                transform: sidebarOpen ? 'rotate(0deg)' : 'rotate(180deg)'
              }}>
                {sidebarOpen ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
              </div>
            </button>
            <h1 className="text-xl font-bold text-slate-900">HR Dashboard</h1>
          </div>

          <div className="flex items-center gap-6">
            {/* Welcome Message */}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">
                Welcome, {user?.name || 'HR Admin'}
              </p>
              <p className="text-xs text-slate-600">HR Administrator</p>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button className="relative p-2 hover:bg-slate-100 rounded-lg transition">
                <Bell className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <User className="w-5 h-5 text-slate-600" />
              </button>
              {profileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200">
                  <button className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    My Profile
                  </button>
                  <button className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    Settings
                  </button>
                  <hr className="my-2" />
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white border-r border-slate-200 h-[calc(100vh-73px)] sticky top-[73px] overflow-y-auto transition-all duration-300 ease-in-out`}>
          <nav className="p-4 space-y-2">
            {sidebarItems.map(item => {
              const isActive = location.pathname === item.href
              return (
                <button
                  key={item.href}
                  onClick={() => navigate(item.href)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-slate-700 hover:bg-slate-50'
                  }${sidebarOpen ? '' : ' justify-center'}`}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {sidebarOpen && <span className={`text-sm transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>{item.label}</span>}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header with Refresh Button */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">
                  Welcome back, {user?.name || 'HR Administrator'}
                </h1>
                <p className="text-slate-600 text-sm">Here's what's happening with your organization today</p>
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

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Employees"
                value={stats.headcount}
                icon={<Users size={24} />}
                iconColor="blue"
                trend={{ direction: 'up', percentage: 12 }}
                subtitle="Active workforce"
              />
              <StatCard
                title="Departments"
                value={stats.departments}
                icon={<Buildings size={24} />}
                iconColor="green"
                trend={{ direction: 'up', percentage: 5 }}
                subtitle="Organizational units"
              />
              <StatCard
                title="Active Employees"
                value={stats.activeEmployees}
                icon={<TrendUp size={24} />}
                iconColor="amber"
                trend={{ direction: 'up', percentage: 8 }}
                subtitle="Full-time staff"
              />
              <StatCard
                title="New This Month"
                value={stats.newThisMonth}
                icon={<Briefcase size={24} />}
                iconColor="purple"
                trend={{ direction: 'up', percentage: 3 }}
                subtitle="Recent hires"
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Hiring Trend */}
              {hiringTrend.length > 0 && (
                <ChartCard 
                  title="Hiring Trend"
                  subtitle="Employee additions over the last 6 months"
                >
                  <HiringTrendChart data={hiringTrend} />
                </ChartCard>
              )}

              {/* Employment Type Distribution */}
              {employmentTypeData.length > 0 && (
                <ChartCard 
                  title="Employment Type Distribution"
                  subtitle="Breakdown of your workforce by employment type"
                >
                  <EmployeeDistributionChart data={employmentTypeData} />
                </ChartCard>
              )}
            </div>

            {/* Additional Charts */}
            <div className="grid grid-cols-1 gap-6">
              {/* Department Distribution */}
              {departmentData.length > 0 && (
                <ChartCard
                  title="Employees by Department"
                  subtitle="Distribution of staff across all departments"
                >
                  <DepartmentChart data={departmentData} />
                </ChartCard>
              )}
            </div>

            {/* Recent Employees Section */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Additions</h3>
              <RecentActivity employees={recentEmployees} />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => navigate('/employees')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Users size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Manage Employees</p>
                </button>
                <button
                  onClick={() => navigate('/departments')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Buildings size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Departments</p>
                </button>
                <button
                  onClick={() => navigate('/salary')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <CurrencyDollar size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Payroll</p>
                </button>
                <button
                  onClick={() => navigate('/reports')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <ChartBar size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Reports</p>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}



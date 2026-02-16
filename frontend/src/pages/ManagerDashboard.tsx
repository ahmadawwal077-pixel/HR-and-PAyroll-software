import React, { useEffect, useState } from 'react'
import { SignOut, Bell, User, List, X, ArrowClockwise, House, Users, Calendar, CheckCircle, ChartBar, Star, Gear, XCircle, Clock } from 'phosphor-react'
import client from '../api/client'
import { useNavigate, useLocation } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'

interface DashboardStats {
  manager: {
    id: string
    name: string
    position: string
    department: string
  }
  teamStats: {
    totalMembers: number
    presentToday: number
    absentToday: number
    lateToday: number
    remoteToday: number
  }
  pendingApprovals: {
    leaves: number
    overtime: number
    expenses: number
  }
  recentActivity: {
    pendingLeaves: any[]
  }
}

interface TeamMember {
  _id: string
  firstName: string
  lastName: string
  email: string
  position?: string
  department?: { name: string }
}

interface SidebarItem {
  icon: React.ReactNode
  label: string
  path: string
  id: string
}

export default function ManagerDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingTeam, setLoadingTeam] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [labelVisible, setLabelVisible] = useState(true)
  const [profileMenu, setProfileMenu] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSidebarToggle = () => {
    if (sidebarOpen) {
      setLabelVisible(false)
      setTimeout(() => setSidebarOpen(false), 200)
    } else {
      setSidebarOpen(true)
      setTimeout(() => setLabelVisible(true), 50)
    }
  }

  useEffect(() => {
    loadDashboardStats()
    loadTeamMembers()
    
    // Auto-refresh team members every 30 seconds
    const interval = setInterval(() => {
      loadTeamMembers()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const loadDashboardStats = async () => {
    try {
      setLoading(true)
      const response = await client.get('/api/manager/dashboard-stats')
      setStats(response.data.data)
    } catch (err) {
      console.error('Error loading dashboard stats:', err)
      if (err instanceof Error && err.message.includes('403')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const loadTeamMembers = async () => {
    try {
      setLoadingTeam(true)
      const response = await client.get('/api/manager/my-team?limit=10')
      setTeamMembers(response.data.data || [])
    } catch (err) {
      console.error('Error loading team members:', err)
    } finally {
      setLoadingTeam(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadDashboardStats()
      await loadTeamMembers()
    } finally {
      setRefreshing(false)
    }
  }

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

  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', icon: <House size={18} />, label: 'Dashboard', path: '/manager/dashboard' },
    { id: 'team', icon: <Users size={18} />, label: 'My Team', path: '/manager/team' },
    { id: 'calendar', icon: <Calendar size={18} />, label: 'Team Calendar', path: '/manager/calendar' },
    { id: 'approvals', icon: <CheckCircle size={18} />, label: 'Approvals', path: '/manager/approvals' },
    { id: 'reports', icon: <ChartBar size={18} />, label: 'Team Reports', path: '/manager/reports' },
    { id: 'performance', icon: <Star size={18} />, label: 'Performance', path: '/manager/performance' },
    { id: 'settings', icon: <Gear size={18} />, label: 'Settings', path: '/manager/settings' }
  ]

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
            <h1 className="text-xl font-bold text-slate-900">Manager Dashboard</h1>
          </div>

          <div className="flex items-center gap-6">
            {/* Welcome Message */}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">
                Welcome, {stats?.manager.name}
              </p>
              <p className="text-xs text-slate-600">{stats?.manager.position}</p>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button className="relative p-2 hover:bg-slate-100 rounded-lg transition">
                <Bell className="w-5 h-5 text-slate-600" />
                {stats && stats.pendingApprovals.leaves > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {stats.pendingApprovals.leaves}
                  </span>
                )}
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
                    Employee View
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
              const isActive = location.pathname === item.path
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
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
              <h1 className="text-3xl font-bold text-slate-900">
                {stats?.manager.name ? `Welcome, ${stats.manager.name}` : 'Manager Dashboard'}
              </h1>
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
              {/* Total Team Members */}
              <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Team Members</p>
                    <p className="text-3xl font-bold text-slate-900">
                      {stats?.teamStats.totalMembers || 0}
                    </p>
                  </div>
                  <div className="text-3xl"><Users size={36} className="text-slate-400" /></div>
                </div>
              </div>

              {/* Present Today */}
              <div className="bg-white rounded-lg shadow p-6 border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Present Today</p>
                    <p className="text-3xl font-bold text-green-600">
                      {stats?.teamStats.presentToday || 0}
                    </p>
                  </div>
                  <div className="text-3xl"><CheckCircle size={36} className="text-green-500" /></div>
                </div>
              </div>

              {/* Absent Today */}
              <div className="bg-white rounded-lg shadow p-6 border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Absent Today</p>
                    <p className="text-3xl font-bold text-red-600">
                      {stats?.teamStats.absentToday || 0}
                    </p>
                  </div>
                  <div className="text-3xl"><XCircle size={36} className="text-red-500" /></div>
                </div>
              </div>

              {/* Late Today */}
              <div className="bg-white rounded-lg shadow p-6 border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Late Today</p>
                    <p className="text-3xl font-bold text-yellow-600">
                      {stats?.teamStats.lateToday || 0}
                    </p>
                  </div>
                  <div className="text-3xl"><Clock size={36} className="text-yellow-500" /></div>
                </div>
              </div>
            </div>

            {/* Department Team Members */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">Team Members from {stats?.manager.department}</h3>
                <button
                  onClick={() => navigate('/manager/team')}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </button>
              </div>
              {loadingTeam ? (
                <div className="text-center py-8 text-slate-500">
                  <p className="text-sm">Loading team members...</p>
                </div>
              ) : teamMembers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teamMembers.slice(0, 6).map((member: TeamMember) => (
                    <div key={member._id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition">
                      <p className="font-medium text-slate-900">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{member.position || 'Position not set'}</p>
                      <p className="text-xs text-slate-500 mt-1">{member.email}</p>
                      <button
                        onClick={() => navigate(`/manager/employees/${member._id}`, { state: { from: 'manager' } })}
                        className="mt-3 text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        View Profile →
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <p className="text-sm">No team members yet</p>
                </div>
              )}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pending Approvals */}
              <div className="lg:col-span-1 bg-white rounded-lg shadow p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Pending Approvals</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Leave Requests</p>
                      <p className="text-xs text-slate-600">Awaiting your decision</p>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">
                      {stats?.pendingApprovals.leaves || 0}
                    </p>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Overtime Requests</p>
                      <p className="text-xs text-slate-600">Pending review</p>
                    </div>
                    <p className="text-2xl font-bold text-amber-600">
                      {stats?.pendingApprovals.overtime || 0}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/manager/approvals')}
                    className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                  >
                    View All Approvals
                  </button>
                </div>
              </div>

              {/* Recent Leave Requests */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Leave Requests</h3>
                {stats?.recentActivity.pendingLeaves && stats.recentActivity.pendingLeaves.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentActivity.pendingLeaves.map((leave: any) => (
                      <div key={leave.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">{leave.employee}</p>
                          <p className="text-xs text-slate-600">
                            {leave.type} • {leave.daysRequested} days
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded hover:bg-green-200 transition">
                            Approve
                          </button>
                          <button className="px-3 py-1 text-xs font-medium bg-red-100 text-red-700 rounded hover:bg-red-200 transition">
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <p className="text-sm">No pending leave requests</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => navigate('/manager/team')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Users size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">View Team</p>
                </button>
                <button
                  onClick={() => navigate('/manager/approvals')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <CheckCircle size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Approvals</p>
                </button>
                <button
                  onClick={() => navigate('/manager/calendar')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Calendar size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Calendar</p>
                </button>
                <button
                  onClick={() => navigate('/manager/reports')}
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

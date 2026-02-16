import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { FileText, Clock, MapPin, Phone, List, X, SignOut, Bell, User, ArrowClockwise, ChartBar, CurrencyDollar, Calendar, Users, Chat, Gear } from 'phosphor-react'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'

interface EmployeeStats {
  profile: any
  payslipsCount: number
  leaveRequestsCount: number
  documentsCount: number
}

export default function EmployeeDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [labelVisible, setLabelVisible] = useState(true)
  const [stats, setStats] = useState<EmployeeStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [profileMenu, setProfileMenu] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const handleSidebarToggle = () => {
    if (sidebarOpen) {
      setLabelVisible(false)
      setTimeout(() => setSidebarOpen(false), 200)
    } else {
      setSidebarOpen(true)
      setTimeout(() => setLabelVisible(true), 50)
    }
  }

  const sidebarItems = [
    { label: 'Dashboard', href: '/employee/dashboard', icon: <ChartBar size={18} /> },
    { label: 'My Profile', href: '/employee/profile', icon: <User size={18} /> },
    { label: 'Payslips', href: '/employee/payslips', icon: <CurrencyDollar size={18} /> },
    { label: 'Leave', href: '/employee/leave', icon: <Calendar size={18} /> },
    { label: 'Documents', href: '/employee/documents', icon: <FileText size={18} /> },
    { label: 'Colleagues', href: '/employee/colleagues', icon: <Users size={18} /> },
    { label: 'Messages', href: '/employee/messages', icon: <Chat size={18} /> },
    { label: 'Settings', href: '/employee/settings', icon: <Gear size={18} /> }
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

  const fetchStats = async () => {
    try {
      const [profileRes, payslipsRes, leaveRes, docsRes] = await Promise.all([
        client.get('/api/employee/profile'),
        client.get('/api/employee/payslips?limit=1'),
        client.get('/api/employee/leave?limit=1'),
        client.get('/api/employee/documents?limit=1')
      ])

      setStats({
        profile: profileRes.data.data,
        payslipsCount: payslipsRes.data.pagination?.total || 0,
        leaveRequestsCount: leaveRes.data.pagination?.total || 0,
        documentsCount: docsRes.data.pagination?.total || 0
      })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load stats')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await fetchStats()
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchStats()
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
            <h1 className="text-xl font-bold text-slate-900">Employee Dashboard</h1>
          </div>

          <div className="flex items-center gap-6">
            {/* Welcome Message */}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">
                Welcome, {stats?.profile?.firstName || user?.name || 'Employee'}
              </p>
              <p className="text-xs text-slate-600">{stats?.profile?.position || 'Employee'}</p>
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
                      ? 'bg-green-50 text-green-700 font-medium'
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
                  Welcome, {stats?.profile?.firstName || user?.name || 'Employee'}
                </h1>
                <p className="text-slate-600 text-sm">{stats?.profile?.position || 'Employee'} • {stats?.profile?.department?.name || 'Department'}</p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
              >
                <ArrowClockwise size={16} className={refreshing ? 'animate-spin' : ''} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
            
            {error && (
              <div className="mx-0 p-4 bg-red-100 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {/* Profile Card */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-slate-200 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                  {stats?.profile?.profilePhoto ? (
                    <img
                      src={`/${stats.profile.profilePhoto}`}
                      alt={`${stats.profile.firstName} ${stats.profile.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-slate-400 text-center flex items-center justify-center w-full h-full"><User size={48} /></div>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-900 mb-1">
                    {stats?.profile?.firstName} {stats?.profile?.lastName}
                  </h2>
                  <p className="text-slate-600 mb-1">{stats?.profile?.position || 'Employee'}</p>
                  <p className="text-slate-500 text-sm mb-3">{stats?.profile?.department?.name || 'Department'}</p>
                  <Link
                    to="/employee/profile"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Edit Profile →
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Payslips"
                value={stats?.payslipsCount || 0}
                icon={<FileText size={24} />}
                iconColor="blue"
                subtitle="Available records"
              />
              <StatCard
                title="Leave Requests"
                value={stats?.leaveRequestsCount || 0}
                icon={<Clock size={24} />}
                iconColor="green"
                subtitle="Submitted requests"
              />
              <StatCard
                title="Documents"
                value={stats?.documentsCount || 0}
                icon={<MapPin size={24} />}
                iconColor="purple"
                subtitle="Stored documents"
              />
              <StatCard
                title="Contact"
                value={stats?.profile?.phone || 'N/A'}
                icon={<Phone size={24} />}
                iconColor="amber"
                subtitle="Phone number"
              />
            </div>

            {/* Personal Information */}
            {stats?.profile && (
              <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs text-slate-600 uppercase tracking-wide mb-1">Email</p>
                    <p className="text-slate-900 font-medium">{stats.profile.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 uppercase tracking-wide mb-1">Phone</p>
                    <p className="text-slate-900 font-medium">{stats.profile.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 uppercase tracking-wide mb-1">Joining Date</p>
                    <p className="text-slate-900 font-medium">
                      {stats.profile.joiningDate ? new Date(stats.profile.joiningDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 uppercase tracking-wide mb-1">Employee ID</p>
                    <p className="text-slate-900 font-medium">{stats.profile._id?.substring(0, 8) || 'N/A'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <button
                  onClick={() => navigate('/employee/profile')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <User size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Profile</p>
                </button>
                <button
                  onClick={() => navigate('/employee/payslips')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <CurrencyDollar size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Payslips</p>
                </button>
                <button
                  onClick={() => navigate('/employee/leave')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Calendar size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Leave</p>
                </button>
                <button
                  onClick={() => navigate('/employee/documents')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <FileText size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Documents</p>
                </button>
                <button
                  onClick={() => navigate('/employee/colleagues')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Users size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Colleagues</p>
                </button>
                <button
                  onClick={() => navigate('/employee/settings')}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition text-center"
                >
                  <Gear size={28} className="mb-2 text-slate-700" />
                  <p className="text-sm font-medium text-slate-900">Settings</p>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

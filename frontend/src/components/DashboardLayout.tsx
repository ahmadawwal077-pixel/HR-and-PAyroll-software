import React, { ReactNode, useState, useEffect, useRef } from 'react'
import { List, X, Bell, User, ArrowClockwise, Users, Buildings, Briefcase, FileText, ChartBar } from 'phosphor-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'

interface SidebarItem {
  id?: string
  icon: React.ReactNode
  label: string
  path: string
}

export default function DashboardLayout({
  title,
  subtitle,
  children,
  onRefresh
}: {
  title?: string
  subtitle?: string
  children: ReactNode
  onRefresh?: () => Promise<void> | void
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [labelVisible, setLabelVisible] = useState(true)
  const [profileMenu, setProfileMenu] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const profileMenuRef = useRef<HTMLDivElement>(null)

  const handleSidebarToggle = () => {
    if (sidebarOpen) {
      setLabelVisible(false)
      setTimeout(() => setSidebarOpen(false), 200)
    } else {
      setSidebarOpen(true)
      setTimeout(() => setLabelVisible(true), 50)
    }
  }

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenu(false)
      }
    }

    if (profileMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [profileMenu])

  const sidebarItems: SidebarItem[] = [
    { icon: <ChartBar size={18} />, label: 'Dashboard', path: '/' },
    { icon: <Users size={18} />, label: 'Employees', path: '/employees' },
    { icon: <Buildings size={18} />, label: 'Departments', path: '/departments' },
    { icon: <Briefcase size={18} />, label: 'Payroll', path: '/salary' },
    { icon: <FileText size={18} />, label: 'Reports', path: '/reports' },
    { icon: <Briefcase size={18} />, label: 'Deduction Rules', path: '/deductions' },
    { icon: <Briefcase size={18} />, label: 'Recruitment', path: '/recruitment/dashboard' }
  ]

  const handleLogout = async () => {
    try {
      await client.post('/api/auth/logout')
      localStorage.removeItem('token')
      navigate('/login')
    } catch (err) {
      console.error('Logout error', err)
      navigate('/login')
    }
  }

  const getProfilePath = () => {
    const role = user?.role
    if (role === 'MANAGER') {
      return '/manager/profile'
    } else if (role === 'EMPLOYEE') {
      return '/employee/profile'
    } else {
      // HR/COMPANY_ADMIN
      return '/profile'
    }
  }

  const getSettingsPath = () => {
    const role = user?.role
    if (role === 'MANAGER') {
      return '/manager/settings'
    } else if (role === 'EMPLOYEE') {
      return '/employee/settings'
    } else {
      // HR/COMPANY_ADMIN
      return '/settings'
    }
  }

  const handleProfileClick = () => {
    setProfileMenu(false)
    navigate(getProfilePath())
  }

  const handleSettingsClick = () => {
    setProfileMenu(false)
    navigate(getSettingsPath())
  }

  const handleRefresh = async () => {
    if (!onRefresh) return
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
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
            <h1 className="text-xl font-bold text-slate-900">{title || 'Dashboard'}</h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">{subtitle || ''}</p>
            </div>

            <div className="relative">
              <button className="relative p-2 hover:bg-slate-100 rounded-lg transition">
                <Bell className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenu(!profileMenu)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <User className="w-5 h-5 text-slate-600" />
              </button>
              {profileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 z-50">
                  <button 
                    type="button"
                    onClick={handleProfileClick} 
                    className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition"
                  >
                    My Profile
                  </button>
                  <button 
                    type="button"
                    onClick={handleSettingsClick} 
                    className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition"
                  >
                    Settings
                  </button>
                  <hr className="my-2" />
                  <button 
                    type="button"
                    onClick={handleLogout} 
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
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
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                    isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700 hover:bg-slate-50'
                  }${sidebarOpen ? '' : ' justify-center'}`}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {sidebarOpen && <span className={`text-sm transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>{item.label}</span>}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                {/* <h1 className="text-3xl font-bold text-slate-900 mb-1">{title || 'Dashboard'}</h1> */}
                {subtitle && <p className="text-slate-600 text-sm">{subtitle}</p>}
              </div>
              {onRefresh && (
                <button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition">
                  <ArrowClockwise size={16} className={refreshing ? 'animate-spin' : ''} />
                  <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                </button>
              )}
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

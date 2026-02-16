import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { List, X, SignOut, House, User, Receipt, Leaf, Files, Users, Gear } from 'phosphor-react'
import { useAuth } from '../context/AuthContext'
import NotificationDropdown from './NotificationDropdown'

export default function EmployeeNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [labelVisible, setLabelVisible] = useState(false)
  const location = useLocation()
  const { logout } = useAuth()

  const navItems = [
    { label: 'Dashboard', href: '/employee/dashboard', icon: House },
    { label: 'My Profile', href: '/employee/profile', icon: User },
    { label: 'Payslips', href: '/employee/payslips', icon: Receipt },
    { label: 'Leave', href: '/employee/leave', icon: Leaf },
    { label: 'Documents', href: '/employee/documents', icon: Files },
    { label: 'Colleagues', href: '/employee/colleagues', icon: Users },
    { label: 'Settings', href: '/employee/settings', icon: Gear }
  ]

  const isActive = (href: string) => location.pathname === href

  const handleMenuToggle = () => {
    if (mobileOpen) {
      setLabelVisible(false)
      setTimeout(() => setMobileOpen(false), 200)
    } else {
      setMobileOpen(true)
      setTimeout(() => setLabelVisible(true), 50)
    }
  }

  return (
    <nav className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/employee/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
              <span className="text-green-600 font-bold">ES</span>
            </div>
            <div>
              <div className="text-white font-bold text-lg">Employee</div>
              <div className="text-green-100 text-xs">Self-Service Portal</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                  isActive(item.href)
                    ? 'bg-white/20 text-white shadow-md'
                    : 'text-white hover:bg-green-500/30'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Logout Button */}
          <div className="hidden md:flex items-center gap-4">
            <NotificationDropdown />
            <button
              onClick={logout}
              className="text-white hover:bg-green-500/30 px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2"
            >
              <SignOut size={20} />
              Logout
            </button>
          </div>

          {/* Mobile Menu Button with transition */}
          <button
            onClick={handleMenuToggle}
            className="md:hidden text-white p-2 hover:bg-green-500/30 rounded-lg transition-all duration-300"
          >
            <div className="transition-transform duration-300" style={{
              transform: mobileOpen ? 'rotate(90deg)' : 'rotate(0deg)'
            }}>
              {mobileOpen ? <X size={24} /> : <List size={24} />}
            </div>
          </button>
        </div>

        {/* Mobile Navigation with smooth transition */}
        {mobileOpen && (
          <div className="md:hidden overflow-hidden">
            <div className={`transition-all duration-300 ease-in-out ${
              labelVisible ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="mt-4 space-y-2 border-t border-green-400/30 pt-4 pb-4">
                {navItems.map((item) => {
                  const IconComponent = item.icon
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => {
                        setLabelVisible(false)
                        setTimeout(() => setMobileOpen(false), 200)
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                        isActive(item.href)
                          ? 'bg-white/20 text-white'
                          : 'text-white hover:bg-green-500/30'
                      }`}
                    >
                      <IconComponent size={20} className="flex-shrink-0" />
                      <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>
                        {item.label}
                      </span>
                    </Link>
                  )
                })}
                <button
                  onClick={() => {
                    logout()
                    setMobileOpen(false)
                  }}
                  className="w-full flex items-center gap-3 text-white hover:bg-green-500/30 px-4 py-3 rounded-lg font-medium transition-all duration-200"
                >
                  <SignOut size={20} className="flex-shrink-0" />
                  <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>
                    Logout
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

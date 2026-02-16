import React from 'react'
import { Bell, Gear, SignOut, User } from 'phosphor-react'

interface DashboardHeaderProps {
  userName: string
  userRole: string
  userInitial: string
  onLogout: () => void
}

export default function DashboardHeader({ userName, userRole, userInitial, onLogout }: DashboardHeaderProps) {
  return (
    <div className="mb-8">
      {/* Main Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-blue-100">Welcome back, {userName}</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-blue-500 rounded-lg transition">
              <Bell size={24} />
            </button>
            <button className="p-2 hover:bg-blue-500 rounded-lg transition">
              <Gear size={24} />
            </button>
            <div className="w-12 h-12 bg-blue-300 rounded-full flex items-center justify-center font-bold text-blue-900">
              {userInitial}
            </div>
            <button
              onClick={onLogout}
              className="p-2 hover:bg-red-500 rounded-lg transition"
              title="Logout"
            >
              <SignOut size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* User Info Card */}
      <div className="mt-4 flex items-center justify-between bg-white rounded-lg p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {userInitial}
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900">{userName}</p>
            <p className="text-sm text-slate-600">
              <span className="inline-block px-3 py-1 bg-green-50 text-green-700 rounded-full font-medium">
                {userRole}
              </span>
            </p>
          </div>
        </div>
        <div className="text-right text-sm text-slate-600">
          <p>Last login: Today</p>
          <p className="text-xs text-slate-500">Active now</p>
        </div>
      </div>
    </div>
  )
}

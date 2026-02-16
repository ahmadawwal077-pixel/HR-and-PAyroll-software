import React from 'react'
import { Users, Calendar, MapPin } from 'phosphor-react'

interface RecentActivityItem {
  id?: string
  _id?: string
  firstName: string
  lastName: string
  position: string
  department?: any
  startDate: string
  createdAt: string
}

interface RecentActivityProps {
  employees: RecentActivityItem[]
}

export default function RecentActivity({ employees }: RecentActivityProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
    return formatDate(dateString)
  }

  return (
    <div className="space-y-4">
      {employees.length === 0 ? (
        <div className="text-center py-8">
          <Users size={32} className="mx-auto text-slate-300 mb-2" />
          <p className="text-slate-500">No recent employees yet</p>
        </div>
      ) : (
        employees.map((emp) => (
          <div key={emp._id || emp.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition border border-slate-100">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {emp.firstName.charAt(0)}{emp.lastName.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">
                    {emp.firstName} {emp.lastName}
                  </p>
                  <p className="text-sm text-slate-600">{emp.position}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 mt-2 ml-13">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  {typeof emp.department === 'string' ? emp.department : emp.department?.name || 'Unassigned'}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  {formatDate(emp.startDate)}
                </div>
              </div>
            </div>
            <div className="text-right ml-4">
              <span className="text-xs text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                {getTimeAgo(emp.createdAt)}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

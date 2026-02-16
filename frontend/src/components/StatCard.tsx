import React from 'react'
// LucideIcon removed - using React.ReactNode instead

interface StatCardProps {
  title: string
  value: number | string
  subtitle?: string
  icon: React.ReactNode
  iconColor: 'blue' | 'green' | 'amber' | 'purple' | 'red'
  trend?: { direction: 'up' | 'down'; percentage: number }
  backgroundColor?: string
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-100 text-blue-600',
    border: 'border-blue-200'
  },
  green: {
    bg: 'bg-green-50',
    icon: 'bg-green-100 text-green-600',
    border: 'border-green-200'
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-100 text-amber-600',
    border: 'border-amber-200'
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-100 text-purple-600',
    border: 'border-purple-200'
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-100 text-red-600',
    border: 'border-red-200'
  }
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconColor,
  trend,
  backgroundColor
}: StatCardProps) {
  const colors = colorClasses[iconColor]

  return (
    <div className={`${colors.bg} ${colors.border} rounded-xl p-6 border shadow-sm hover:shadow-lg transition-all duration-300`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wider">{title}</p>
          <h3 className="text-4xl font-bold text-slate-900 mb-1">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className={`${colors.icon} p-4 rounded-xl flex-shrink-0`}>
          {icon}
        </div>
      </div>
      
      {trend && (
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend.direction === 'up' ? '↑' : '↓'} {trend.percentage}%
          </span>
          <span className="text-xs text-slate-600">from last month</span>
        </div>
      )}
    </div>
  )
}

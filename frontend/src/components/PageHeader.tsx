import React from 'react'
// LucideIcon removed - using React.ReactNode instead

interface PageHeaderProps {
  title: string
  description?: string
  subtitle?: string
  icon?: React.ReactNode
  variant?: 'blue' | 'white'
  action?: {
    label: string
    onClick: () => void
    variant?: 'primary' | 'success' | 'danger'
  }
}

const variantClasses = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  success: 'bg-green-600 hover:bg-green-700 text-white',
  danger: 'bg-red-600 hover:bg-red-700 text-white'
}

export default function PageHeader({ title, description, subtitle, icon, variant = 'blue', action }: PageHeaderProps) {
  const headerClasses = variant === 'white' 
    ? 'bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow p-6' 
    : 'bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white'
  
  const titleClasses = variant === 'white' ? 'text-slate-900' : 'text-white'
  const descriptionClasses = variant === 'white' ? 'text-slate-600' : 'text-blue-100'
  const iconClasses = variant === 'white' ? 'text-blue-600' : ''
  
  return (
    <div className="mb-8">
      <div className={headerClasses}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {icon && <span className={iconClasses}>{icon}</span>}
            <div>
              <h1 className={`text-3xl font-bold ${titleClasses}`}>{title}</h1>
              {(description || subtitle) && <p className={`${descriptionClasses} mt-1`}>{description || subtitle}</p>}
            </div>
          </div>
          {action && (
            <button
              onClick={action.onClick}
              className={`${variantClasses[action.variant || 'primary']} px-6 py-2 rounded-lg font-medium transition-colors`}
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

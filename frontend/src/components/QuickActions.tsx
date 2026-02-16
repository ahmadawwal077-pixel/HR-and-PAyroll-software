import React from 'react'
import { Users, Buildings, CurrencyDollar, GitBranch, ChartBar, Plus } from 'phosphor-react'

interface QuickAction {
  icon: React.ReactNode
  label: string
  description: string
  href: string
  color: 'blue' | 'green' | 'amber' | 'purple'
}

const colorClasses = {
  blue: 'bg-blue-50 border-blue-200 hover:border-blue-300 hover:bg-blue-100',
  green: 'bg-green-50 border-green-200 hover:border-green-300 hover:bg-green-100',
  amber: 'bg-amber-50 border-amber-200 hover:border-amber-300 hover:bg-amber-100',
  purple: 'bg-purple-50 border-purple-200 hover:border-purple-300 hover:bg-purple-100'
}

const iconColorClasses = {
  blue: 'text-blue-600',
  green: 'text-green-600',
  amber: 'text-amber-600',
  purple: 'text-purple-600'
}

export default function QuickActions() {
  const actions: QuickAction[] = [
    {
      icon: <Users size={24} className="text-blue-600" />,
      label: 'Employees',
      description: 'Manage workforce',
      href: '/employees',
      color: 'blue'
    },
    {
      icon: <Buildings size={24} className="text-green-600" />,
      label: 'Departments',
      description: 'Department structure',
      href: '/departments',
      color: 'green'
    },
    {
      icon: <CurrencyDollar size={24} className="text-amber-600" />,
      label: 'Payroll',
      description: 'Salary management',
      href: '/salary',
      color: 'amber'
    },
    {
      icon: <GitBranch size={24} className="text-purple-600" />,
      label: 'Organization',
      description: 'View hierarchy',
      href: '/org-chart',
      color: 'purple'
    },
    {
      icon: <ChartBar size={24} className="text-blue-600" />,
      label: 'Reports',
      description: 'Analytics & insights',
      href: '/reports',
      color: 'blue'
    },
    {
      icon: <Plus size={24} className="text-green-600" />,
      label: 'New Employee',
      description: 'Add team member',
      href: '/employees/new',
      color: 'green'
    }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {actions.map((action, idx) => (
        <a
          key={idx}
          href={action.href}
          className={`${colorClasses[action.color]} rounded-lg p-4 border-2 transition-all hover:shadow-md duration-200 flex flex-col items-center text-center group`}
        >
          <div className="mb-3 group-hover:scale-110 transition-transform">
            {action.icon}
          </div>
          <p className="font-semibold text-slate-900 text-sm">{action.label}</p>
          <p className="text-xs text-slate-600 mt-1">{action.description}</p>
        </a>
      ))}
    </div>
  )
}

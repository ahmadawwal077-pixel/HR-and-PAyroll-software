/**
 * Employee List Page
 * Wrapper that re-exports the EmployeeTable component from components
 */

import EmployeeTableComponent from '../components/EmployeeTable'
import PageHeader from '../components/PageHeader'
import { Users } from 'phosphor-react'
import DashboardLayout from '../components/DashboardLayout'

export default function EmployeeList() {
  return (
    <DashboardLayout>
      <div className="px-6 pt-8">
        <PageHeader
          title="Employees"
          description="Manage your workforce and employee records"
          icon={<Users size={24} />}
          variant="white"
          action={{
            label: '+ Add Employee',
            onClick: () => window.location.href = '/employees/new',
            variant: 'success'
          }}
        />
      </div>
      <div className="px-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <EmployeeTableComponent />
        </div>
      </div>
    </DashboardLayout>
  )
}

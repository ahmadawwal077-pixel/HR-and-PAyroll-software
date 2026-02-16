import React, { useState, useEffect } from 'react'
import client from '../api/client'
import Button from '../components/Button'
import FormField from '../components/FormField'
import PageHeader from '../components/PageHeader'
import DashboardLayout from '../components/DashboardLayout'
import StatCard from '../components/StatCard'
import ChartCard from '../components/ChartCard'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CurrencyDollar, TrendUp, Users } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'

export default function SalaryManagement(){
  const [salaries, setSalaries] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ employee: '', baseSalary: 0, allowances: 0, deductions: 0 })

  useEffect(()=>{
    loadData()
  },[])

  const loadData = async () => {
    try{
      setLoading(true)
      const sres = await client.get('/api/salaries/report/payroll')
      setSalaries(sres.data.salaries || [])
      const eres = await client.get('/api/employees', { params: { limit: 100 } })
      setEmployees(eres.data.data || [])
    }catch(err){ 
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try{
      await client.post('/api/salaries', form)
      setForm({ employee: '', baseSalary: 0, allowances: 0, deductions: 0 })
      setShowForm(false)
      loadData()
    }catch(err){ console.error(err); alert('Save failed') }
  }

  const totalPayroll = salaries.reduce((sum, s) => sum + (s.baseSalary + (s.allowances || 0) - (s.deductions || 0)), 0)
  const avgSalary = salaries.length > 0 ? totalPayroll / salaries.length : 0
  const totalAllowances = salaries.reduce((sum, s) => sum + (s.allowances || 0), 0)
  const totalDeductions = salaries.reduce((sum, s) => sum + (s.deductions || 0), 0)

  // Chart data
  const salaryData = salaries.slice(0, 10).map(s => ({
    name: `${s.employee?.firstName} ${s.employee?.lastName}`.substring(0, 15),
    salary: s.baseSalary,
    allowances: s.allowances || 0,
    deductions: s.deductions || 0
  }))

  if (loading) {
    return (
      <DashboardLayout title="Payroll Management" subtitle="Manage employee salaries and compensation" onRefresh={loadData}>
        <LoadingSpinner message="Loading payroll data..." />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Payroll Management" subtitle="Manage employee salaries and compensation" onRefresh={loadData}>
      <div className="px-6 pt-8">
        <PageHeader
          title="Payroll Management"
          icon={<CurrencyDollar size={32} />}
          variant="white"
          action={{
            label: showForm ? '✕ Cancel' : '+ Add Salary',
            onClick: () => setShowForm(!showForm),
            variant: 'success'
          }}
        />
      </div>

      <div className="px-6 space-y-8">
        {/* Key Metrics */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Payroll Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Employees"
              value={salaries.length}
              icon={<Users size={24} />}
              iconColor="blue"
            />
            <StatCard
              title="Total Payroll"
              value={`$${totalPayroll.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<CurrencyDollar size={24} />}
              iconColor="green"
              subtitle="Monthly spend"
            />
            <StatCard
              title="Average Salary"
              value={`$${avgSalary.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<TrendUp size={24} />}
              iconColor="amber"
              subtitle="Per employee"
            />
            <StatCard
              title="Total Benefits"
              value={`$${totalAllowances.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
              icon={<TrendUp size={24} />}
              iconColor="purple"
              subtitle="Allowances"
            />
          </div>
        </div>

        {/* Add Salary Form */}
        {showForm && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Add New Salary Record</h3>
            <form onSubmit={submit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Employee</label>
                  <select 
                    value={form.employee} 
                    onChange={e=>setForm({...form, employee: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select employee</option>
                    {employees.map(e => (
                      <option key={e._id} value={e._id}>{e.firstName} {e.lastName}</option>
                    ))}
                  </select>
                </div>
                <FormField label="Base Salary" type="number" value={form.baseSalary} onChange={v=>setForm({...form, baseSalary: v as number})} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Allowances" type="number" value={form.allowances} onChange={v=>setForm({...form, allowances: v as number})} />
                <FormField label="Deductions" type="number" value={form.deductions} onChange={v=>setForm({...form, deductions: v as number})} />
              </div>
              <Button variant="primary">Save Salary Record</Button>
            </form>
          </div>
        )}

        {/* Salary Chart */}
        {salaryData.length > 0 && (
          <ChartCard
            title="Salary Breakdown"
            subtitle="Top 10 employees with salary details"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salaryData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: 'none', 
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    backgroundColor: '#fff'
                  }}
                />
                <Legend />
                <Bar dataKey="salary" fill="#2563eb" radius={[8, 8, 0, 0]} />
                <Bar dataKey="allowances" fill="#059669" radius={[8, 8, 0, 0]} />
                <Bar dataKey="deductions" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* Salary Records Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Salary Records</h3>
          </div>
          
          {salaries.length === 0 ? (
            <div className="text-center py-12 p-6">
              <CurrencyDollar size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-slate-500">No salary records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Employee</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Base Salary</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Allowances</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Deductions</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Net Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.map(s => {
                    const net = s.baseSalary + (s.allowances || 0) - (s.deductions || 0)
                    return (
                      <tr key={s._id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm text-slate-900 font-medium">{s.employee?.firstName} {s.employee?.lastName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">${s.baseSalary.toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm text-green-600 font-medium">+${(s.allowances || 0).toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm text-red-600 font-medium">-${(s.deductions || 0).toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm font-bold text-blue-600">${net.toLocaleString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

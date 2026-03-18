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
import { formatNaira } from '../utils/currency'

export default function SalaryManagement(){
  const [salaries, setSalaries] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [deductionRules, setDeductionRules] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [selectedSalary, setSelectedSalary] = useState<any>(null)
  const [computedDeductions, setComputedDeductions] = useState<{ deductions: any[]; totalDeduction: number }>({ deductions: [], totalDeduction: 0 })
  const [form, setForm] = useState({ _id: '', employee: '', baseSalary: 0, allowances: 0, deductions: 0 })

  useEffect(()=>{
    loadData()
  },[])

  const loadData = async () => {
    try {
      setLoading(true)
      const [sres, eres, dres] = await Promise.all([
        client.get('/api/salaries/report/payroll'),
        client.get('/api/employees', { params: { limit: 100 } }),
        client.get('/api/deductions')
      ])
      setSalaries(sres.data.salaries || [])
      setEmployees(eres.data.data || [])
      setDeductionRules(dres.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
const base = Number(form.baseSalary || 0)
    const calc = await client.get('/api/deductions/apply/gross', { params: { baseSalary: base } })
      const deductions = calc.data.totalDeduction || 0
      const payload = { employee: form.employee, baseSalary: form.baseSalary, allowances: form.allowances, deductions }

      if (form._id) {
        await client.put(`/api/salaries/${form._id}`, payload)
      } else {
        await client.post('/api/salaries', payload)
      }

      setForm({ _id: '', employee: '', baseSalary: 0, allowances: 0, deductions: 0 })
      setSelectedSalary(null)
      setComputedDeductions({ deductions: [], totalDeduction: 0 })
      setShowForm(false)
      loadData()
    } catch (err) {
      console.error(err)
      alert('Save failed')
    }
  }

  const totalPayroll = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0)
  const avgSalary = salaries.length > 0 ? totalPayroll / salaries.length : 0
  const totalAllowances = salaries.reduce((sum, s) => sum + (s.allowances || 0), 0)
  const totalDeductions = salaries.reduce((sum, s) => sum + (s.totalDeductions || 0), 0)

  const calculateDeductions = async (gross: number) => {
    if (isNaN(gross) || gross < 0) {
      setComputedDeductions({ deductions: [], totalDeduction: 0 })
      return
    }

    try {
      const result = await client.get('/api/deductions/apply/gross', { params: { grossSalary: gross } })
      setComputedDeductions(result.data)
    } catch (error) {
      console.error('Deduction calculation error', error)
      setComputedDeductions({ deductions: [], totalDeduction: 0 })
    }
  }

  React.useEffect(() => {
    const gross = form.baseSalary + form.allowances
    calculateDeductions(gross)
  }, [form.baseSalary, form.allowances])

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
              value={formatNaira(totalPayroll)}
              icon={<CurrencyDollar size={24} />}
              iconColor="green"
              subtitle="Monthly spend"
            />
            <StatCard
              title="Average Salary"
              value={formatNaira(avgSalary)}
              icon={<TrendUp size={24} />}
              iconColor="amber"
              subtitle="Per employee"
            />
            <StatCard
              title="Total Benefits"
              value={formatNaira(totalAllowances)}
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
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Estimated Deductions</label>
                  <input
                    type="number"
                    value={computedDeductions.totalDeduction}
                    readOnly
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              {computedDeductions.deductions.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <h4 className="text-sm font-semibold mb-2">Deductions to apply</h4>
                  <ul className="text-sm text-slate-700 space-y-1">
                    {computedDeductions.deductions.map((item: any) => (
                      <li key={item.id} className="flex justify-between">
                        <span>{item.name} ({['fixed_percent', 'percentage_by_range'].includes(item.deduction_type) ? `${item.value}%` : `₦${item.value}`})</span>
                        <span className="font-semibold text-red-600">-₦{item.amount.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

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
                    return (
                      <tr
                        key={s._id}
                        className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                        onClick={() => {
                          setSelectedSalary(s)
                          setForm({
                            _id: s._id,
                            employee: s.employee?._id || s.employee,
                            baseSalary: s.baseSalary,
                            allowances: s.allowances || 0,
                            deductions: s.totalDeductions || s.deductions || 0
                          })
                          setShowForm(true)
                        }}
                      >
                        <td className="px-6 py-4 text-sm text-slate-900 font-medium">{s.employee?.firstName} {s.employee?.lastName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{formatNaira(s.grossSalary || (s.baseSalary + (s.allowances || 0)))}</td>
                        <td className="px-6 py-4 text-sm text-green-600 font-medium">{formatNaira(s.allowances || 0)}</td>
                        <td className="px-6 py-4 text-sm text-red-600 font-medium">{formatNaira(s.totalDeductions || 0)}</td>
                        <td className="px-6 py-4 text-sm font-bold text-blue-600">{formatNaira(s.netSalary || 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedSalary && (
          <div className="mt-6 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-3">Payroll Details for {selectedSalary.employee?.firstName} {selectedSalary.employee?.lastName}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-700">
              <div>Gross Salary: <strong>₦{(selectedSalary.grossSalary || 0).toLocaleString()}</strong></div>
              <div>Net Salary: <strong>₦{(selectedSalary.netSalary || 0).toLocaleString()}</strong></div>
              <div>Total Deduction: <strong>₦{(selectedSalary.totalDeductions || 0).toLocaleString()}</strong></div>
            </div>

            <div className="mt-4">
              <h4 className="text-md font-semibold text-slate-800">Deductions Applied</h4>
              <ul className="mt-2 space-y-1">
                {(selectedSalary.deductionsApplied || []).map((d: any) => (
                  <li key={d.id} className="flex justify-between border-b border-slate-100 py-1">
                    <span>{d.name} ({['fixed_percent', 'percentage_by_range'].includes(d.deduction_type) ? `${d.value}%` : `₦${d.value.toLocaleString()}`})</span>
                    <span className="font-semibold text-red-600">-₦{d.amount.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

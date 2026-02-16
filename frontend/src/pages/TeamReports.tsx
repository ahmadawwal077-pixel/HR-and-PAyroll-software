import React, { useEffect, useState } from 'react'
import { ArrowLeft, DownloadSimple } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'

interface PerformanceData {
  employee: {
    id: string
    name: string
    position: string
    department?: string
  }
  metrics: {
    presentDays: number
    absentDays: number
    lateDays: number
    attendanceRate: string | number
  }
}

export default function TeamReports() {
  const [performance, setPerformance] = useState<PerformanceData[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30')
  const [reportType, setReportType] = useState<'attendance' | 'leave' | 'performance'>('attendance')
  const navigate = useNavigate()

  useEffect(() => {
    loadReports()
  }, [reportType, dateRange])

  const loadReports = async () => {
    try {
      setLoading(true)
      const response = await client.get('/api/manager/team-performance')
      setPerformance(response.data.data || [])
    } catch (err) {
      console.error('Error loading reports:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = (format: 'pdf' | 'excel') => {
    // Placeholder for export functionality
    console.log(`Exporting as ${format}`)
    alert(`Export as ${format} would be implemented here`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/manager/dashboard')}
                className="p-2 hover:bg-white rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-bold text-slate-900">Team Reports</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleExport('pdf')}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <DownloadSimple className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <DownloadSimple className="w-4 h-4" />
                Excel
              </button>
            </div>
          </div>

          {/* Report Type & Date Range Selection */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Report Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="attendance">Attendance Summary</option>
                  <option value="leave">Leave Utilization</option>
                  <option value="performance">Performance Metrics</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Date Range</label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                  <option value="365">Last Year</option>
                </select>
              </div>
            </div>
          </div>

          {/* Report Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {performance.length > 0 && (
              <>
                <div className="bg-white rounded-lg shadow p-4 border border-blue-200">
                  <p className="text-sm text-slate-600 mb-1">Team Members</p>
                  <p className="text-3xl font-bold text-blue-600">{performance.length}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4 border border-green-200">
                  <p className="text-sm text-slate-600 mb-1">Avg Attendance Rate</p>
                  <p className="text-3xl font-bold text-green-600">
                    {(
                      performance.reduce((sum, p) => sum + parseFloat(String(p.metrics.attendanceRate)), 0) /
                      performance.length
                    ).toFixed(1)}
                    %
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow p-4 border border-amber-200">
                  <p className="text-sm text-slate-600 mb-1">Total Present Days</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {performance.reduce((sum, p) => sum + p.metrics.presentDays, 0)}
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow p-4 border border-red-200">
                  <p className="text-sm text-slate-600 mb-1">Total Absent Days</p>
                  <p className="text-3xl font-bold text-red-600">
                    {performance.reduce((sum, p) => sum + p.metrics.absentDays, 0)}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Detailed Report Table */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full animate-spin mb-3">
                    <div className="w-8 h-8 bg-white rounded-full"></div>
                  </div>
                  <p className="text-slate-600">Loading report data...</p>
                </div>
              </div>
            ) : performance.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <p className="text-slate-600">No report data available</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Employee</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Position</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Department</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Present Days</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Absent Days</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Late Days</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Attendance Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performance.map((emp) => (
                      <tr key={emp.employee.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                        <td className="px-6 py-4 font-medium text-slate-900">{emp.employee.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {emp.employee.position || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {emp.employee.department || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded">
                            {emp.metrics.presentDays}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded">
                            {emp.metrics.absentDays}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded">
                            {emp.metrics.lateDays}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-green-600 transition-all"
                                style={{
                                  width: `${Math.min(100, parseFloat(String(emp.metrics.attendanceRate)))}%`
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-slate-900">
                              {emp.metrics.attendanceRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Top Performers Section */}
          {performance.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* Best Attendance */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🏆</span>
                  Best Attendance
                </h3>
                <div className="space-y-3">
                  {performance
                    .sort((a, b) => parseFloat(String(b.metrics.attendanceRate)) - parseFloat(String(a.metrics.attendanceRate)))
                    .slice(0, 5)
                    .map((emp, idx) => (
                      <div key={emp.employee.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            #{idx + 1} {emp.employee.name}
                          </p>
                          <p className="text-xs text-slate-600">{emp.employee.position}</p>
                        </div>
                        <p className="text-lg font-bold text-green-600">{emp.metrics.attendanceRate}%</p>
                      </div>
                    ))}
                </div>
              </div>

              {/* Needs Attention */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⚠️</span>
                  Needs Attention
                </h3>
                <div className="space-y-3">
                  {performance
                    .filter((p) => parseFloat(String(p.metrics.attendanceRate)) < 90)
                    .sort((a, b) => parseFloat(String(a.metrics.attendanceRate)) - parseFloat(String(b.metrics.attendanceRate)))
                    .slice(0, 5)
                    .map((emp) => (
                      <div key={emp.employee.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{emp.employee.name}</p>
                          <p className="text-xs text-slate-600">{emp.metrics.absentDays} absent days</p>
                        </div>
                        <p className="text-lg font-bold text-red-600">{emp.metrics.attendanceRate}%</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

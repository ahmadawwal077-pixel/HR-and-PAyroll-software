import React, { useState, useEffect } from 'react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'

interface Payslip {
  _id: string
  month?: string
  effectiveDate?: string
  baseSalary: number
  allowances?: number
  deductions?: number
  netSalary?: number
  currency?: string
  createdAt?: string
}

export default function PayslipViewer() {
  const [payslips, setPayslips] = useState<Payslip[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const limit = 12

  // Helper function to calculate net salary
  const calculateNetSalary = (payslip: Payslip) => {
    const allowances = payslip.allowances || 0
    const deductions = payslip.deductions || 0
    return payslip.baseSalary + allowances - deductions
  }

  // Helper function to format date
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long'
      })
    } catch {
      return dateStr
    }
  }

  useEffect(() => {
    fetchPayslips()
  }, [page])

  const fetchPayslips = async () => {
    try {
      setLoading(true)
      const res = await client.get(`/api/employee/payslips?page=${page}&limit=${limit}`)
      const data = res.data.data || []
      // Calculate net salary for each payslip
      const enrichedPayslips = data.map((p: Payslip) => ({
        ...p,
        netSalary: calculateNetSalary(p)
      }))
      setPayslips(enrichedPayslips)
      setTotalPages(res.data.pagination?.pages || 1)
      setError('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load payslips')
      setPayslips([])
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (payslip: Payslip) => {
    try {
      const response = await client.get(
        `/api/employee/payslips/${payslip._id}/download`,
        { responseType: 'blob' }
      )
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `payslip-${formatDate(payslip.effectiveDate || payslip.month).replace(/\s+/g, '-')}.csv`)
      document.body.appendChild(link)
      link.click()
      link.parentElement?.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err: any) {
      alert('Failed to download payslip')
      console.error('Download error:', err)
    }
  }

  if (loading && payslips.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LoadingSpinner fullPage message="Loading payslips..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="My Payslips"
          description="View and download your salary information"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="px-6">
        {payslips.length === 0 ? (
          <div className="bg-white rounded shadow p-12 text-center">
            <p className="text-gray-500">No payslips available yet</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {payslips.map(payslip => (
                <div
                  key={payslip._id}
                  className="bg-white rounded shadow hover:shadow-lg transition cursor-pointer"
                  onClick={() => setSelectedPayslip(payslip)}
                >
                  <div className="p-6 border-l-4 border-blue-600">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {formatDate(payslip.effectiveDate || payslip.month)}
                    </h3>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Salary</span>
                        <span className="font-semibold text-gray-800">
                          ${(payslip.baseSalary || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Allowances</span>
                        <span className="text-green-600 font-semibold">
                          +${(payslip.allowances || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Deductions</span>
                        <span className="text-red-600 font-semibold">
                          -${(payslip.deductions || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-bold">
                        <span className="text-gray-800">Net Salary</span>
                        <span className="text-blue-600">
                          ${((payslip.netSalary) || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(payslip)
                      }}
                      className="w-full mt-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mb-8">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Previous
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`px-3 py-2 rounded ${
                        page === p
                          ? 'bg-blue-600 text-white'
                          : 'border hover:bg-gray-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Payslip Detail Modal */}
      {selectedPayslip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded shadow-lg max-w-2xl w-full">
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">
                Payslip - {formatDate(selectedPayslip.effectiveDate || selectedPayslip.month)}
              </h2>
              <button
                onClick={() => setSelectedPayslip(null)}
                className="text-2xl text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="bg-gray-50 rounded p-6 mb-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-600">Base Salary</p>
                    <p className="text-2xl font-bold text-gray-800">
                      ${(selectedPayslip.baseSalary || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Allowances</p>
                    <p className="text-2xl font-bold text-green-600">
                      +${(selectedPayslip.allowances || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Deductions</p>
                    <p className="text-2xl font-bold text-red-600">
                      -${(selectedPayslip.deductions || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Net Salary</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${((selectedPayslip.netSalary) || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-end">
                <button
                  onClick={() => setSelectedPayslip(null)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownload(selectedPayslip)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Download Payslip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

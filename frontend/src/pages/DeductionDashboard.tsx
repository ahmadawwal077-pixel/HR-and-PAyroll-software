import React, { useState, useEffect } from 'react'
import client from '../api/client'
import DashboardLayout from '../components/DashboardLayout'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import DeductionTable from '../components/DeductionTable'
import AddDeductionModal from '../components/AddDeductionModal'
import { DeductionItem } from '../types/deduction'

export default function DeductionDashboard() {
  const [deductions, setDeductions] = useState<DeductionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedDeduction, setSelectedDeduction] = useState<DeductionItem | null>(null)
  const [saving, setSaving] = useState(false)

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await client.get('/api/deductions')
      setDeductions(res.data || [])
    } catch (error) {
      console.error(error)
      alert('Unable to load deductions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const openAdd = () => {
    setSelectedDeduction(null)
    setShowModal(true)
  }

  const handleSave = async (form: any) => {
    try {
      setSaving(true)
      if (form._id) {
        await client.put(`/api/deductions/${form._id}`, form)
      } else {
        await client.post('/api/deductions', form)
      }
      setShowModal(false)
      setSelectedDeduction(null)
      loadData()
    } catch (error: any) {
      console.error(error)
      alert(error?.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (deduction: DeductionItem) => {
    setSelectedDeduction(deduction)
    setShowModal(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this deduction?')) return
    try {
      await client.delete(`/api/deductions/${id}`)
      setDeductions(prev => prev.filter(d => d._id !== id))
    } catch (error) {
      console.error(error)
      alert('Delete failed')
    }
  }

  return (
    <DashboardLayout title="Deduction Management" subtitle="Configure dynamic payroll deductions">
      <div className="px-6 pt-8">
        <PageHeader
          title="Deduction Management"
          description="Define, edit, and remove deduction rules"
          action={{ label: '+ New Deduction', onClick: openAdd, variant: 'success' }}
        />
      </div>

      <div className="px-6 mt-6 space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Deduction rules</h3>
          <p className="text-sm text-slate-500">Active rules are used when computing payroll deductions over gross salary.</p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">Loading deductions...</div>
        ) : (
          <DeductionTable deductions={deductions} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>

      <AddDeductionModal
        visible={showModal}
        initialData={selectedDeduction || undefined}
        onCancel={() => setShowModal(false)}
        onSave={handleSave}
        isSaving={saving}
      />
    </DashboardLayout>
  )
}

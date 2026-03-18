import React, { useState, useEffect } from 'react'
import { DeductionForm } from '../types/deduction'

interface Props {
  visible: boolean
  initialData?: DeductionForm
  onCancel: () => void
  onSave: (form: DeductionForm) => void
  isSaving?: boolean
}

const defaultForm: DeductionForm = {
  name: '',
  description: '',
  range_min: undefined,
  range_max: undefined,
  ranges: [],
  deduction_type: 'fixed_percent',
  value: 0,
  priority: 0,
  is_active: true
}

export default function AddDeductionModal({ visible, initialData = defaultForm, onCancel, onSave, isSaving }: Props) {
  const [form, setForm] = useState<DeductionForm>({ ...defaultForm, ...initialData })
  const [error, setError] = useState('')

  useEffect(() => {
    if (visible) {
      setForm({ ...defaultForm, ...initialData })
      setError('')
    }
  }, [visible, initialData])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Name is required')
      return
    }

    if (form.deduction_type === 'percentage_by_range') {
      const activeRanges = form.ranges && form.ranges.length > 0
        ? form.ranges
        : form.range_min !== undefined && form.range_max !== undefined
          ? [{ range_min: form.range_min, range_max: form.range_max, value: form.value }]
          : []

      if (!activeRanges.length) {
        setError('At least one range is required for percentage by range')
        return
      }

      for (const r of activeRanges) {
        if (r.range_min === undefined || r.range_max === undefined || r.range_min < 0 || r.range_max < 0 || r.range_min > r.range_max) {
          setError('Invalid salary ranges for percentage by range')
          return
        }
        if (r.value === undefined || r.value < 0 || r.value > 100) {
          setError('Percentage value must be between 0 and 100')
          return
        }
      }
    }

    if (form.deduction_type === 'fixed_percent') {
      if (form.value < 0 || form.value > 100) {
        setError('Percentage value must be between 0 and 100')
        return
      }
    }

    if (form.deduction_type === 'fixed_amount' && form.value < 0) {
      setError('Fixed amount must be 0 or more')
      return
    }

    setError('')
    onSave(form)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-lg border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">{initialData?._id ? 'Update Deduction' : 'Add Deduction'}</h2>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Deduction Name</label>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Type</label>
              <select className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.deduction_type} onChange={e => {
                const newType = e.target.value as 'fixed_percent' | 'fixed_amount' | 'percentage_by_range'
                const existingRanges = form.ranges && form.ranges.length > 0 ? form.ranges : (form.range_min !== undefined && form.range_max !== undefined && form.value !== undefined ? [{ range_min: form.range_min, range_max: form.range_max, value: form.value }] : [])
                setForm({
                  ...form,
                  deduction_type: newType,
                  ranges: newType === 'percentage_by_range' ? existingRanges : [],
                  range_min: newType === 'percentage_by_range' ? form.range_min : undefined,
                  range_max: newType === 'percentage_by_range' ? form.range_max : undefined,
                  value: newType === 'percentage_by_range' ? 0 : form.value
                })
              }}>
                <option value="fixed_percent">Fixed Percent</option>
                <option value="fixed_amount">Fixed Amount</option>
                <option value="percentage_by_range">Percent By Range</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} />
          </div>

          {form.deduction_type === 'percentage_by_range' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Salary Ranges</label>
                <button
                  type="button"
                  className="text-sm text-blue-600 hover:text-blue-700"
                  onClick={() => {
                    setForm({
                      ...form,
                      ranges: [
                        ...(form.ranges || []),
                        { range_min: 0, range_max: 0, value: 0 }
                      ]
                    })
                  }}
                >
                  + Add Range
                </button>
              </div>

              {(form.ranges || []).map((range, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Min</label>
                    <input
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      type="number"
                      min={0}
                      value={range.range_min ?? 0}
                      onChange={e => {
                        const nextRanges = [...(form.ranges || [])]
                        nextRanges[idx] = { ...nextRanges[idx], range_min: Number(e.target.value) }
                        setForm({ ...form, ranges: nextRanges })
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Max</label>
                    <input
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      type="number"
                      min={0}
                      value={range.range_max ?? 0}
                      onChange={e => {
                        const nextRanges = [...(form.ranges || [])]
                        nextRanges[idx] = { ...nextRanges[idx], range_max: Number(e.target.value) }
                        setForm({ ...form, ranges: nextRanges })
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Percent</label>
                    <input
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      type="number"
                      min={0}
                      max={100}
                      value={range.value ?? 0}
                      onChange={e => {
                        const nextRanges = [...(form.ranges || [])]
                        nextRanges[idx] = { ...nextRanges[idx], value: Number(e.target.value) }
                        setForm({ ...form, ranges: nextRanges })
                      }}
                      required
                    />
                  </div>
                  <div>
                    <button
                      type="button"
                      className="text-sm text-red-600 hover:text-red-700"
                      onClick={() => {
                        const nextRanges = (form.ranges || []).filter((_, i) => i !== idx)
                        setForm({ ...form, ranges: nextRanges })
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Value</label>
                <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="number" value={form.value} min={0} onChange={e => setForm({ ...form, value: Number(e.target.value) })} required />
              </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Priority</label>
              <input className="w-full rounded-lg border border-slate-300 px-3 py-2" type="number" value={form.priority} min={0} onChange={e => setForm({ ...form, priority: Number(e.target.value) })} />
            </div>
            </div>
          )}

          <div className="flex items-center space-x-3">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />
              Active
            </label>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end items-center gap-3 pt-2">
            <button type="button" className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100" onClick={onCancel}>Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Deduction'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

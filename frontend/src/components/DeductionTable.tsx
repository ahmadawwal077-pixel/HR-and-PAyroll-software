import React from 'react';
import { DeductionItem } from '../types/deduction';

interface Props {
  deductions: DeductionItem[];
  onEdit: (deduction: DeductionItem) => void;
  onDelete: (id: string) => void;
}

export default function DeductionTable({ deductions, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
      <table className="min-w-full">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-700">Name</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-700">Range</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-700">Type</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-700">Value</th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-700">Status</th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-700">Actions</th>
          </tr>
        </thead>
        <tbody>
          {deductions.map((deduction) => (
            <tr key={deduction._id} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="px-4 py-3 text-sm text-slate-900 font-medium">{deduction.name}</td>
              <td className="px-4 py-3 text-sm text-slate-600">
                {deduction.deduction_type === 'percentage_by_range'
                  ? deduction.ranges && deduction.ranges.length > 0
                    ? deduction.ranges.map(r => `${r.range_min.toLocaleString()} - ${r.range_max.toLocaleString()} @ ${r.value}%`).join(', ')
                    : (deduction.range_min !== undefined && deduction.range_max !== undefined
                      ? `${deduction.range_min.toLocaleString()} - ${deduction.range_max.toLocaleString()}`
                      : 'N/A')
                  : 'N/A'}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 capitalize">{deduction.deduction_type.replace('_', ' ')}</td>
              <td className="px-4 py-3 text-sm text-right text-slate-900">
                {['fixed_percent', 'percentage_by_range'].includes(deduction.deduction_type)
                  ? `${deduction.value}%`
                  : `₦${deduction.value.toLocaleString()}`}
              </td>
              <td className="px-4 py-3 text-sm text-center">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${deduction.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {deduction.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-center space-x-2">
                <button onClick={() => onEdit(deduction)} className="text-blue-600 hover:text-blue-700">Edit</button>
                <button onClick={() => onDelete(deduction._id)} className="text-red-600 hover:text-red-700">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

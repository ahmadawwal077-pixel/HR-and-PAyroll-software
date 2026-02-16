/**
 * EmployeeTable.tsx - Employee Directory with TanStack Table
 * Features: Search, filtering, sorting, pagination
 */

import React, { useMemo, useState, useEffect } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  SortingState,
  ColumnFiltersState,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table'
import { Link } from 'react-router-dom'
import client from '../api/client'
import { Employee, Department } from '../types'
import { CaretLeft, CaretRight, PencilSimple, TrashSimple, Eye, MagnifyingGlass } from 'phosphor-react'

interface EmployeesTableProps {
  onRefresh?: () => void
}

export default function EmployeeTable({ onRefresh }: EmployeesTableProps) {
  const [data, setData] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(false)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  // Load data
  useEffect(() => {
    loadData()
  }, [globalFilter, departmentFilter, typeFilter])

  useEffect(() => {
    loadDepartments()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const params: any = { limit: 100 }
      if (globalFilter) params.q = globalFilter
      if (departmentFilter) params.department = departmentFilter
      if (typeFilter) params.employmentType = typeFilter

      const res = await client.get('/api/employees', { params })
      setData(res.data.data || [])
    } catch (err) {
      console.error('Failed to load employees:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadDepartments = async () => {
    try {
      const res = await client.get('/api/departments')
      setDepartments(res.data.data || [])
    } catch (err) {
      console.error('Failed to load departments:', err)
    }
  }

  const columnHelper = createColumnHelper<Employee>()

  const columns = [
    columnHelper.accessor('firstName', {
      header: 'First Name',
      cell: (info) => (
        <Link to={`/employees/${info.row.original._id}`} className="text-blue-600 hover:underline">
          {info.getValue()}
        </Link>
      ),
    }),
    columnHelper.accessor('lastName', {
      header: 'Last Name',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('email', {
      header: 'Email',
      cell: (info) => (
        <a href={`mailto:${info.getValue()}`} className="text-blue-600 hover:underline break-all">
          {info.getValue()}
        </a>
      ),
    }),
    columnHelper.accessor('position', {
      header: 'Position',
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor('department', {
      header: 'Department',
      cell: (info) => {
        const dept = info.getValue()
        if (typeof dept === 'object' && dept !== null) {
          return (dept as Department).name
        }
        return dept as string
      },
    }),
    columnHelper.accessor('employmentType', {
      header: 'Employment Type',
      cell: (info) => {
        const type = info.getValue()
        const colors: Record<string, string> = {
          FULL_TIME: 'bg-green-100 text-green-800',
          PART_TIME: 'bg-blue-100 text-blue-800',
          CONTRACT: 'bg-yellow-100 text-yellow-800',
          TEMPORARY: 'bg-purple-100 text-purple-800',
        }
        return (
          <span className={`inline-block px-3 py-1 rounded text-xs font-medium ${colors[type] || ''}`}>
            {type}
          </span>
        )
      },
    }),
    columnHelper.accessor('startDate', {
      header: 'Start Date',
      cell: (info) => {
        const date = info.getValue()
        if (!date) return '-'
        return new Date(date).toLocaleDateString()
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/employees/${info.row.original._id}`}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <Link
            to={`/employees/${info.row.original._id}/edit`}
            className="p-1.5 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <PencilSimple className="w-4 h-4" />
          </Link>
          <button
            onClick={() => handleDelete(info.row.original._id)}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <TrashSimple className="w-4 h-4" />
          </button>
        </div>
      ),
    }),
  ]

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const handleDelete = async (id: string | undefined) => {
    if (!id) return
    if (!window.confirm('Are you sure you want to archive this employee?')) return

    try {
      await client.delete(`/api/employees/${id}`)
      setData(data.filter((emp) => emp._id !== id))
      onRefresh?.()
    } catch (err) {
      alert('Failed to delete employee')
      console.error(err)
    }
  }

  return (
    <div>
      {/* Filters */}
      <div className="p-6 space-y-4 border-b border-slate-100">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlass className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or ID..."
            value={globalFilter}
            onChange={(e) => {
              setGlobalFilter(e.target.value)
            }}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filter Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Department Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Employment Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employment Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="TEMPORARY">Temporary</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setGlobalFilter('')
                setDepartmentFilter('')
                setTypeFilter('')
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && <div className="text-center py-8 text-gray-500">Loading employees...</div>}

      {/* Table */}
      {!loading && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        className="px-6 py-3 text-left text-sm font-semibold text-slate-900 cursor-pointer hover:bg-slate-100"
                      >
                        <div className="flex items-center gap-2">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <span>
                            {header.column.getIsSorted() === 'asc' && ' 🔼'}
                            {header.column.getIsSorted() === 'desc' && ' 🔽'}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-6 py-3 text-sm text-slate-700">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {table.getRowModel().rows.length === 0 && (
            <div className="text-center py-8 text-gray-500">No employees found</div>
          )}

          {/* Pagination */}
          {table.getRowModel().rows.length > 0 && (
            <div className="p-6 flex items-center justify-between border-t border-slate-100">
              <div className="text-sm text-gray-600">
                Showing {table.getRowModel().rows.length} of {data.length} employees
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-2 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
                >
                  <CaretLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: table.getPageCount() }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => table.setPageIndex(index)}
                      className={`px-3 py-1 rounded text-sm ${
                        table.getState().pagination.pageIndex === index
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-2 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
                >
                  <CaretRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

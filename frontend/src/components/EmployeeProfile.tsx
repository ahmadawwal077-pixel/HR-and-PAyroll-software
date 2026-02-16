/**
 * EmployeeProfile.tsx - Detailed Employee Profile View
 * Displays full employee information, documents, and actions
 */

import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import client from '../api/client'
import { Employee, EmployeeDocument } from '../types'
import { ArrowLeft, PencilSimple, TrashSimple, FileText, DownloadSimple, Warning } from 'phosphor-react'
import LoadingSpinner from './LoadingSpinner'

export default function EmployeeProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'details' | 'documents' | 'contacts'>('details')

  // Load employee data
  useEffect(() => {
    if (!id) {
      setError('Employee ID not provided')
      return
    }

    const loadEmployee = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await client.get(`/api/employees/${id}`)
        setEmployee(res.data.data)
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load employee')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadEmployee()
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to archive this employee?')) return

    try {
      await client.delete(`/api/employees/${id}`)
      const backTo = (location.state as any)?.from === 'manager' ? '/manager/dashboard' : '/employees'
      navigate(backTo, { replace: true })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete employee')
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner message="Loading profile..." />
      </div>
    )
  }

  if (error || !employee) {
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => {
            const backTo = (location.state as any)?.from === 'manager' ? '/manager/dashboard' : '/employees'
            navigate(backTo)
          }}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </button>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-4">
          <Warning className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-red-600">Error</h3>
            <p className="text-red-700">{error || 'Employee not found'}</p>
          </div>
        </div>
      </div>
    )
  }

  const renderPersonalInfo = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Personal Details */}
      <div className="md:col-span-2">
        <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Full Name</p>
            <p className="text-lg font-medium">
              {employee.firstName} {employee.lastName}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="text-lg font-medium">
              <a href={`mailto:${employee.email}`} className="text-blue-600 hover:underline">
                {employee.email}
              </a>
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Phone</p>
            <p className="text-lg font-medium">
              {employee.phone ? (
                <a href={`tel:${employee.phone}`} className="text-blue-600 hover:underline">
                  {employee.phone}
                </a>
              ) : (
                '-'
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Date of Birth</p>
            <p className="text-lg font-medium">
              {employee.dob ? new Date(employee.dob).toLocaleDateString() : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Gender</p>
            <p className="text-lg font-medium">{employee.gender || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Marital Status</p>
            <p className="text-lg font-medium">{employee.maritalStatus || '-'}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-600">Address</p>
            <p className="text-lg font-medium">
              {employee.address || '-'}{' '}
              {employee.city && `, ${employee.city}`}
              {employee.state && `, ${employee.state}`}
              {employee.zipCode && ` ${employee.zipCode}`}
              {employee.country && `, ${employee.country}`}
            </p>
          </div>
        </div>
      </div>

      {/* Employment Details */}
      <div className="md:col-span-2">
        <h3 className="text-lg font-semibold mb-4 mt-6 pt-6 border-t">Employment Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Employee ID</p>
            <p className="text-lg font-medium">{employee.employeeId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Position</p>
            <p className="text-lg font-medium">{employee.position}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Department</p>
            <p className="text-lg font-medium">
              {typeof employee.department === 'object' && employee.department !== null
                ? (employee.department as any).name
                : employee.department || '-'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Manager</p>
            <p className="text-lg font-medium">
              {typeof employee.manager === 'object' && employee.manager !== null
                ? `${(employee.manager as any).firstName} ${(employee.manager as any).lastName}`
                : employee.manager || 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Employment Type</p>
            <div className="mt-1">
              <span
                className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                  {
                    FULL_TIME: 'bg-green-100 text-green-800',
                    PART_TIME: 'bg-blue-100 text-blue-800',
                    CONTRACT: 'bg-yellow-100 text-yellow-800',
                    TEMPORARY: 'bg-purple-100 text-purple-800',
                  }[employee.employmentType] || 'bg-gray-100 text-gray-800'
                }`}
              >
                {employee.employmentType}
              </span>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600">Start Date</p>
            <p className="text-lg font-medium">
              {employee.startDate ? new Date(employee.startDate).toLocaleDateString() : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">End Date</p>
            <p className="text-lg font-medium">
              {employee.endDate ? new Date(employee.endDate).toLocaleDateString() : 'Current'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <div className="mt-1">
              <span
                className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                  employee.isArchived ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                }`}
              >
                {employee.isArchived ? 'Archived' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderEmergencyContacts = () => (
    <div>
      <h3 className="text-lg font-semibold mb-4">Emergency Contacts</h3>
      {employee.emergencyContacts && employee.emergencyContacts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {employee.emergencyContacts.map((contact, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg">
              <p className="text-sm text-gray-600">Contact Name</p>
              <p className="font-semibold text-lg mb-2">{contact.name}</p>

              <p className="text-sm text-gray-600">Relationship</p>
              <p className="mb-2">{contact.relationship}</p>

              <p className="text-sm text-gray-600">Phone</p>
              <p>
                <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">
                  {contact.phone}
                </a>
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No emergency contacts on file</p>
      )}
    </div>
  )

  const renderDocuments = () => (
    <div>
      <h3 className="text-lg font-semibold mb-4">Documents & Files</h3>
      {employee.documents && employee.documents.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {employee.documents.map((doc) => (
            <div key={doc._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium">{doc.filename}</p>
                  <p className="text-xs text-gray-500">{(doc.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
              <button
                onClick={() => {
                  const url = `${window.location.origin}${doc.path}`
                  window.open(url, '_blank')
                }}
                className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                title="Download"
              >
                <DownloadSimple className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No documents uploaded</p>
      )}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with Navigation */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => {
            const backTo = (location.state as any)?.from === 'manager' ? '/manager/dashboard' : '/employees'
            navigate(backTo)
          }}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </button>
        <div className="flex gap-2">
          {/* Only non-manager users can edit/archive employees */}
          {(() => {
            try {
              const authData = localStorage.getItem('token')
              // Quick client-side role check via stored user in AuthContext would be ideal;
              // fall back to presence of manager state passed in location to hide for manager.
            } catch (_) {}
            return null
          })()}
          {((location.state as any)?.from !== 'manager') && (
            <>
              <Link
                to={`/employees/${id}/edit`}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                <PencilSimple className="w-4 h-4" />
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                <TrashSimple className="w-4 h-4" />
                Archive
              </button>
            </>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-md p-8">
        {/* Title */}
        <div className="mb-8 pb-6 border-b">
          <h1 className="text-3xl font-bold">
            {employee.firstName} {employee.lastName}
          </h1>
          <p className="text-lg text-gray-600">{employee.position}</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b flex gap-8">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-3 font-medium ${
              activeTab === 'details'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`pb-3 font-medium ${
              activeTab === 'contacts'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Emergency Contacts
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`pb-3 font-medium ${
              activeTab === 'documents'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            Documents
          </button>
        </div>

        {/* Tab Content */}
        <div className="py-4">
          {activeTab === 'details' && renderPersonalInfo()}
          {activeTab === 'contacts' && renderEmergencyContacts()}
          {activeTab === 'documents' && renderDocuments()}
        </div>
      </div>
    </div>
  )
}

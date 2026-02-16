/**
 * EmployeeForm.tsx - Employee Add/Edit Form with React Hook Form
 * Handles validation and submission for employee data
 */

import React, { useEffect } from 'react'
import PageHeader from './PageHeader'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import client from '../api/client'
import { EmployeeFormData, Department, Employee, EmergencyContact } from '../types'
import { Warning, X, Plus } from 'phosphor-react'

interface EmployeeFormProps {
  onSuccess?: () => void
}

export default function EmployeeForm({ onSuccess }: EmployeeFormProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const isManagerContext = (location.state as any)?.from === 'manager'
  const [departments, setDepartments] = React.useState<Department[]>([])
  const [managers, setManagers] = React.useState<Employee[]>([])
  const [deptError, setDeptError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isSubmitting },
    setError: setFormError,
  } = useForm<EmployeeFormData>({
    defaultValues: {
      employmentType: 'FULL_TIME',
      gender: 'MALE',
      maritalStatus: 'SINGLE',
      emergencyContacts: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    name: 'emergencyContacts',
    control,
  })

  // If opened from manager context, managers are not allowed to create or edit employees
  if (isManagerContext) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded shadow max-w-md text-center">
          <h2 className="text-xl font-semibold mb-4">Access Restricted</h2>
          <p className="text-sm text-slate-600 mb-6">Managers are not permitted to create or edit employee profiles. Please contact HR.</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => navigate('/manager/dashboard')} className="px-4 py-2 bg-blue-600 text-white rounded">Back to Dashboard</button>
          </div>
        </div>
      </div>
    )
  }

  // Load departments and managers (do not let employees fetch failure block departments)
  useEffect(() => {
    const loadData = async () => {
      try {
        const deptPromise = client.get('/api/departments')
        const empPromise = client.get('/api/employees?limit=100')

        const results = await Promise.allSettled([deptPromise, empPromise])

        const deptResult = results[0]
        const empResult = results[1]

        if (deptResult.status === 'fulfilled') {
          // handle both new and legacy response shapes
          setDepartments(deptResult.value.data?.data || deptResult.value.data || [])
        } else {
          console.error('Failed to load departments:', deptResult.reason)
          setDeptError(deptResult.reason?.response?.data?.message || String(deptResult.reason))
        }

        if (empResult.status === 'fulfilled') {
          setManagers(empResult.value.data?.data || empResult.value.data || [])
        } else {
          // employees may fail (400) while departments succeed; don't block UI
          console.warn('Failed to load managers:', empResult.reason)
        }
      } catch (err) {
        console.error('Failed to load departments/managers:', err)
      }
    }

    loadData()
  }, [])

  // Load employee if editing
  useEffect(() => {
    if (!id) return

    const loadEmployee = async () => {
      try {
        setLoading(true)
        const res = await client.get(`/api/employees/${id}`)
        const emp = res.data.data

        reset({
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          phone: emp.phone,
          employeeId: emp.employeeId,
          position: emp.position,
          department: emp.department?._id || emp.department,
          manager: emp.manager?._id || emp.manager,
          employmentType: emp.employmentType,
          startDate: emp.startDate?.split('T')[0],
          endDate: emp.endDate?.split('T')[0],
          dob: emp.dob?.split('T')[0],
          gender: emp.gender,
          address: emp.address,
          city: emp.city,
          state: emp.state,
          zipCode: emp.zipCode,
          country: emp.country,
          maritalStatus: emp.maritalStatus,
          emergencyContacts: emp.emergencyContacts || [],
        })
      } catch (err) {
        setError('Failed to load employee data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadEmployee()
  }, [id, reset])

  const onSubmit = async (data: EmployeeFormData) => {
    try {
      setError(null)
      
      // Filter out empty emergency contacts (backend requires all fields if present)
      const validContacts = (data.emergencyContacts || []).filter(
        c => c.name?.trim() || c.phone?.trim() || c.relationship?.trim()
      );
      // Validate each contact has all required fields
      for (const contact of validContacts) {
        if (!contact.name?.trim() || !contact.phone?.trim() || !contact.relationship?.trim()) {
          setError('Each emergency contact must have name, phone, and relationship');
          return;
        }
      }

      const payload: any = {
        ...data,
        // Normalize enum fields to uppercase to match backend validation
        gender: data.gender ? data.gender.toUpperCase() : undefined,
        maritalStatus: data.maritalStatus ? data.maritalStatus.toUpperCase() : undefined,
        employmentType: data.employmentType ? data.employmentType.toUpperCase() : undefined,
        emergencyContacts: validContacts,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        dob: data.dob ? new Date(data.dob) : undefined,
      }
      
      // Remove empty strings for optional MongoDB ID fields
      // (backend's isMongoId() will reject empty strings, but optional() doesn't skip them)
      if (!payload.manager || payload.manager === '') {
        delete payload.manager
      }
      if (!payload.department || payload.department === '') {
        delete payload.department
      }

      if (id) {
        await client.put(`/api/employees/${id}`, payload)
      } else {
        await client.post('/api/employees', payload)
      }

      onSuccess?.()
      const backTo = (location.state as any)?.from === 'manager' ? '/manager/dashboard' : '/employees'
      navigate(backTo, { replace: true })
    } catch (err: any) {
      const responseData = err.response?.data
      const errorsArray = responseData?.errors // express-validator returns array of errors
      const serverMsg = responseData?.message
      const serverErr = responseData?.error
      
      // If we have validation errors array from express-validator, display them
      let errorText = 'Failed to save employee'
      if (Array.isArray(errorsArray) && errorsArray.length > 0) {
        // Display all validation errors
        errorText = errorsArray.map((e: any) => e.msg).join('; ')
        console.error('Validation errors:', errorsArray)
      } else if (serverMsg) {
        errorText = serverErr ? `${serverMsg} - ${serverErr}` : serverMsg
      }
      
      setError(errorText)
      console.error('Employee save failed. Response:', responseData)
      console.error('Full error:', err)

      // Map common server validation messages to form fields for inline feedback
      if (Array.isArray(errorsArray)) {
        for (const validErr of errorsArray) {
          const param = validErr.param?.toLowerCase() || ''
          if (param.includes('first')) setFormError('firstName', { type: 'server', message: validErr.msg })
          if (param.includes('last')) setFormError('lastName', { type: 'server', message: validErr.msg })
          if (param.includes('email')) setFormError('email', { type: 'server', message: validErr.msg })
          if (param.includes('employee')) setFormError('employeeId', { type: 'server', message: validErr.msg })
          if (param.includes('start')) setFormError('startDate', { type: 'server', message: validErr.msg })
          if (param.includes('dob')) setFormError('dob', { type: 'server', message: validErr.msg })
          if (param.includes('emergency')) setFormError('emergencyContacts', { type: 'server', message: validErr.msg })
        }
      } else if (serverMsg) {
        const msg = serverMsg.toLowerCase()
        if (msg.includes('department')) {
          setFormError('department', { type: 'server', message: serverMsg })
        }
        if (msg.includes('manager')) {
          setFormError('manager', { type: 'server', message: serverMsg })
        }
        if (msg.includes('email')) {
          setFormError('email', { type: 'server', message: serverMsg })
        }
        if (msg.includes('employee id') || msg.includes('employeeid')) {
          setFormError('employeeId', { type: 'server', message: serverMsg })
        }
      }
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="min-h-screen pb-12">
      <div className="px-6 pt-8">
        <PageHeader title={id ? 'Edit Employee' : 'Add New Employee'} description="Create or update an employee record" />
      </div>
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-md p-8">

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <Warning className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-600">Error</h3>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Personal Information Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                {...register('firstName', {
                  required: 'First name is required',
                  minLength: { value: 2, message: 'Minimum 2 characters' },
                  maxLength: { value: 50, message: 'Maximum 50 characters' },
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.firstName ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="John"
              />
              {errors.firstName && (
                <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                {...register('lastName', {
                  required: 'Last name is required',
                  minLength: { value: 2, message: 'Minimum 2 characters' },
                  maxLength: { value: 50, message: 'Maximum 50 characters' },
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.lastName ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="Doe"
              />
              {errors.lastName && (
                <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
              )}
            </div>

            {/* Email */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="john@company.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                {...register('phone')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="+1-555-0000"
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input
                type="date"
                {...register('dob', {
                  validate: (value) => {
                    if (!value) return true; // optional
                    const age = new Date().getFullYear() - new Date(value).getFullYear();
                    if (age < 18) return 'Employee must be at least 18 years old';
                    if (age > 120) return 'Invalid date of birth';
                    return true;
                  }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.dob && (
                <p className="text-red-500 text-sm mt-1">{errors.dob.message}</p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select
                {...register('gender')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Marital Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
              <select
                {...register('maritalStatus')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SINGLE">Single</option>
                <option value="MARRIED">Married</option>
                <option value="DIVORCED">Divorced</option>
                <option value="WIDOWED">Widowed</option>
              </select>
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                {...register('address')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="123 Main Street"
              />
            </div>

            {/* City, State, Zip, Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                {...register('city')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="San Francisco"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
              <input
                type="text"
                {...register('state')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="CA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
              <input
                type="text"
                {...register('zipCode')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="94105"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input
                type="text"
                {...register('country')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="USA"
              />
            </div>
          </div>
        </div>

        {/* Employment Information Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4 pb-2 border-b">Employment Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Employee ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee ID * <span className="text-xs text-gray-500">(uppercase, numbers, hyphens only)</span>
              </label>
              <input
                type="text"
                {...register('employeeId', {
                  required: 'Employee ID is required',
                  minLength: { value: 2, message: 'Minimum 2 characters' },
                  maxLength: { value: 20, message: 'Maximum 20 characters' },
                  pattern: {
                    value: /^[A-Z0-9\-]+$/,
                    message: 'Only uppercase letters, numbers, and hyphens allowed'
                  }
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.employeeId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="EMP-001"
              />
              {errors.employeeId && (
                <p className="text-red-500 text-sm mt-1">{errors.employeeId.message}</p>
              )}
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position *
              </label>
              <input
                type="text"
                {...register('position', {
                  required: 'Position is required',
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.position ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="Senior Developer"
              />
              {errors.position && (
                <p className="text-red-500 text-sm mt-1">{errors.position.message}</p>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department *
              </label>
              <select
                {...register('department', {
                  required: 'Department is required',
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.department ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {deptError && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                  {deptError}. You can <button type="button" onClick={() => navigate('/departments/new')} className="text-blue-600 underline">create a department</button> first.
                </div>
              )}
              {errors.department && (
                <p className="text-red-500 text-sm mt-1">{errors.department.message}</p>
              )}
            </div>

            {/* Manager */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
              <select
                {...register('manager')}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.manager ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
              >
                <option value="">No Manager</option>
                {managers.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.firstName} {emp.lastName}
                  </option>
                ))}
              </select>
              {errors.manager && (
                <p className="text-red-500 text-sm mt-1">{errors.manager.message}</p>
              )}
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employment Type *
              </label>
              <select
                {...register('employmentType', {
                  required: 'Employment Type is required',
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.employmentType ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="TEMPORARY">Temporary</option>
              </select>
              {errors.employmentType && (
                <p className="text-red-500 text-sm mt-1">{errors.employmentType.message}</p>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                {...register('startDate', {
                  required: 'Start date is required',
                  validate: (value) => {
                    if (new Date(value) > new Date()) {
                      return 'Start date cannot be in the future'
                    }
                    return true
                  }
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.startDate ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {errors.startDate && (
                <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                {...register('endDate')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contacts Section */}
        <div>
          <div className="flex justify-between items-center mb-4 pb-2 border-b">
            <h2 className="text-xl font-semibold">Emergency Contacts</h2>
            <button
              type="button"
              onClick={() => append({ name: '', relationship: '', phone: '' })}
              className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Contact
            </button>
          </div>

          {fields.length === 0 ? (
            <p className="text-gray-500 text-sm py-4">No emergency contacts added yet</p>
          ) : (
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Contact Name
                      </label>
                      <input
                        type="text"
                        {...register(`emergencyContacts.${index}.name`)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Jane Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Relationship
                      </label>
                      <input
                        type="text"
                        {...register(`emergencyContacts.${index}.relationship`)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Spouse"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <div className="flex items-end gap-2">
                        <input
                          type="tel"
                          {...register(`emergencyContacts.${index}.phone`)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="+1-555-0000"
                        />
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <button
            type="button"
            onClick={() => {
              const backTo = (location.state as any)?.from === 'manager' ? '/manager/dashboard' : '/employees'
              navigate(backTo)
            }}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : id ? 'Update Employee' : 'Create Employee'}
          </button>
        </div>
      </form>
        </div>
      </div>
    </div>
  )
}

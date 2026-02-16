import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadSimple, X } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import DashboardLayout from '../components/DashboardLayout'

interface ManagerProfile {
  _id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  position?: string
  department?: any
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  profilePhoto?: string
  startDate?: string
}

export default function ManagerProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ManagerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState<Partial<ManagerProfile>>({})

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await client.get('/api/employee/profile')
      setProfile(res.data.data)
      setFormData(res.data.data)
      setLoading(false)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load profile')
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const updateData = {
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country
      }

      const res = await client.put('/api/employee/profile', updateData)
      setProfile(res.data.data)
      setFormData(res.data.data)
      setEditing(false)
      setSuccess('Profile updated successfully')

      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="My Profile" subtitle="View and manage your personal information">
        <LoadingSpinner message="Loading profile..." />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="My Profile" subtitle="View and manage your personal information">
      <div className="max-w-4xl">
        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm">{success}</p>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-8 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold">{profile?.firstName} {profile?.lastName}</h2>
                <p className="text-purple-100 mt-1">{profile?.email}</p>
                <p className="text-purple-100 text-sm mt-1">Position: {profile?.position || 'Manager'}</p>
              </div>
              <button
                onClick={() => (editing ? handleSave() : setEditing(true))}
                disabled={saving}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  editing
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-white text-purple-600 hover:bg-purple-50'
                }`}
              >
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>
          </div>

          {/* Profile Content */}
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h3>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={profile?.email || ''}
                    disabled
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Address Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Address</h3>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Street Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address || ''}
                    onChange={handleChange}
                    disabled={!editing}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city || ''}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state || ''}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode || ''}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country || ''}
                      onChange={handleChange}
                      disabled={!editing}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Department Information */}
            <div className="mt-8 pt-8 border-t border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Employment Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Department</label>
                  <div className="px-4 py-2 bg-slate-50 rounded-lg text-slate-900">{profile?.department?.name || '-'}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Position</label>
                  <div className="px-4 py-2 bg-slate-50 rounded-lg text-slate-900">{profile?.position || '-'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

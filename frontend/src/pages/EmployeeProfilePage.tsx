import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadSimple, X, User } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'
import client from '../api/client'
import PageHeader from '../components/PageHeader'

interface EmployeeProfile {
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
  alternatePhone?: string
  dob?: string
  maritalStatus?: string
  emergencyContacts?: any[]
  profilePhoto?: string
  startDate?: string
}

export default function EmployeeProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<EmployeeProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState<Partial<EmployeeProfile>>({})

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

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0]
      if (!file) return

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Photo must be less than 5MB')
        return
      }

      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        setError('Only JPG, PNG, GIF, WebP allowed')
        return
      }

      setUploadingPhoto(true)
      setError('')
      const photoFormData = new FormData()
      photoFormData.append('photo', file)

      const res = await client.post('/api/employee/profile-photo', photoFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setProfile(res.data.data)
      setFormData(res.data.data)
      setSuccess('Profile photo updated successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload photo')
    } finally {
      setUploadingPhoto(false)
    }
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
        country: formData.country,
        alternatePhone: formData.alternatePhone,
        dob: formData.dob,
        maritalStatus: formData.maritalStatus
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
      <div className="min-h-screen bg-slate-50">
        <div className="px-6 py-8">
          <LoadingSpinner message="Loading profile..." />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="My Profile"
          description="View and manage your personal information"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded flex justify-between items-center">
          {error}
          <button onClick={() => setError('')} className="text-red-700 hover:text-red-900">
            <X size={20} />
          </button>
        </div>
      )}

      {success && (
        <div className="mx-6 mb-6 p-4 bg-green-100 text-green-700 rounded flex justify-between items-center">
          {success}
          <button onClick={() => setSuccess('')} className="text-green-700 hover:text-green-900">
            <X size={20} />
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 mb-8">
        {/* Profile Photo Section */}
        <div className="bg-white rounded shadow mb-8 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Profile Photo</h2>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
              {profile?.profilePhoto ? (
                <img 
                  src={`/${profile.profilePhoto}`} 
                  alt={`${profile.firstName} ${profile.lastName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-gray-400 text-center flex flex-col items-center justify-center w-full h-full">
                  <User size={48} className="mb-2" />
                  <p className="text-sm">No photo</p>
                </div>
              )}
            </div>
            <div>
              <p className="text-gray-600 mb-3">Upload a professional photo (JPG, PNG, GIF, WebP - max 5MB)</p>
              <label className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer">
                <UploadSimple size={18} />
                {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="bg-white rounded shadow mb-8">
          <div className="border-b px-6 py-4 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">HR Information (Read-Only)</h2>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">First Name</label>
                <input
                  type="text"
                  value={profile?.firstName || ''}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Last Name</label>
                <input
                  type="text"
                  value={profile?.lastName || ''}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Email</label>
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Position</label>
                <input
                  type="text"
                  value={profile?.position || 'N/A'}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Department</label>
                <input
                  type="text"
                  value={profile?.department?.name || 'N/A'}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Joining Date</label>
                <input
                  type="text"
                  value={profile?.startDate ? new Date(profile.startDate).toLocaleDateString() : 'N/A'}
                  disabled
                  className="w-full p-3 border border-gray-300 rounded bg-gray-50 text-gray-700"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Editable Information Section */}
        <div className="bg-white rounded shadow">
          <div className="border-b px-6 py-4 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Personal Details (Editable)</h2>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Edit
              </button>
            )}
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Alternate Phone</label>
                <input
                  type="tel"
                  name="alternatePhone"
                  value={formData.alternatePhone || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Marital Status</label>
                <select
                  name="maritalStatus"
                  value={formData.maritalStatus || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                >
                  <option value="">Select status</option>
                  <option value="SINGLE">Single</option>
                  <option value="MARRIED">Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-2 font-medium">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">ZIP Code</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2 font-medium">Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country || ''}
                  onChange={handleChange}
                  disabled={!editing}
                  className={`w-full p-3 border rounded ${
                    editing ? 'border-blue-300 bg-white' : 'border-gray-300 bg-gray-50 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {editing && (
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => {
                    setEditing(false)
                    setFormData(profile || {})
                  }}
                  className="bg-gray-400 text-white px-6 py-2 rounded hover:bg-gray-500 transition"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


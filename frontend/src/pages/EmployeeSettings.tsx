import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'
import PageHeader from '../components/PageHeader'

export default function EmployeeSettings() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'security'>('account')
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    twoFactorAuth: false,
    profileVisibility: 'colleagues'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSaveSettings = async () => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')

      // In a real application, this would save to backend
      setSuccess('Settings saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await client.post('/api/auth/logout')
      logout()
      navigate('/login')
    } catch (err) {
      console.error('Logout failed')
      logout()
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="Settings"
          description="Manage your account preferences and security"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mx-6 mb-6 p-4 bg-green-100 text-green-700 rounded">
          {success}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 mb-8">
        <div className="bg-white rounded shadow overflow-hidden">
          {/* Tabs */}
          <div className="border-b flex">
            <button
              onClick={() => setActiveTab('account')}
              className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition ${
                activeTab === 'account'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Account
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition ${
                activeTab === 'preferences'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Preferences
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition ${
                activeTab === 'security'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              Security
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Account Tab */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded">
                    <div>
                      <label className="text-sm text-gray-600">Full Name</label>
                      <p className="text-lg font-semibold text-gray-800">{user?.name}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Email</label>
                      <p className="text-lg font-semibold text-gray-800">{user?.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Role</label>
                      <p className="text-lg font-semibold text-gray-800">{user?.role || 'Employee'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Status</label>
                      <p className="text-lg font-semibold text-green-600">Active</p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Danger Zone</h3>
                  <button
                    onClick={handleLogout}
                    className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Notification Settings</h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium text-gray-800">Email Notifications</p>
                        <p className="text-sm text-gray-600">Receive updates via email</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.emailNotifications}
                          onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium text-gray-800">SMS Notifications</p>
                        <p className="text-sm text-gray-600">Receive updates via SMS</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.smsNotifications}
                          onChange={(e) => handleSettingChange('smsNotifications', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Privacy Settings</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Profile Visibility
                      </label>
                      <select
                        value={settings.profileVisibility}
                        onChange={(e) => handleSettingChange('profileVisibility', e.target.value)}
                        className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="everyone">Visible to Everyone</option>
                        <option value="colleagues">Visible to Colleagues Only</option>
                        <option value="managers">Visible to Managers Only</option>
                        <option value="private">Private</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t flex gap-4 justify-end">
                  <button
                    onClick={handleSaveSettings}
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Two-Factor Authentication</h3>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium text-gray-800">2FA Status</p>
                      <p className="text-sm text-gray-600">
                        {settings.twoFactorAuth ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleSettingChange('twoFactorAuth', !settings.twoFactorAuth)}
                      className={`px-4 py-2 rounded text-white ${
                        settings.twoFactorAuth
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      {settings.twoFactorAuth ? 'Disable' : 'Enable'}
                    </button>
                  </div>

                  {settings.twoFactorAuth && (
                    <p className="mt-4 p-4 bg-blue-50 text-blue-800 rounded text-sm">
                      📱 Two-factor authentication is enabled. You will need to verify with your registered device on next login.
                    </p>
                  )}
                </div>

                <div className="pt-6 border-t">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Active Sessions</h3>
                  <div className="bg-gray-50 p-6 rounded">
                    <p className="text-sm text-gray-600 mb-4">You have 1 active session</p>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Logout All Sessions
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t flex gap-4 justify-end">
                  <button
                    onClick={handleSaveSettings}
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Security Settings'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

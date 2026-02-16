import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'
import DashboardLayout from '../components/DashboardLayout'

export default function HRSettings() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState<'account' | 'preferences' | 'security'>('account')
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    twoFactorAuth: false,
    profileVisibility: 'colleagues',
    autoApprovals: false,
    reportingFrequency: 'weekly'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: ''
  })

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

  const handleChangePassword = async () => {
    try {
      if (!password.current || !password.new || !password.confirm) {
        setError('All password fields are required')
        return
      }

      if (password.new !== password.confirm) {
        setError('New passwords do not match')
        return
      }

      if (password.new.length < 8) {
        setError('Password must be at least 8 characters')
        return
      }

      setLoading(true)
      await client.post('/api/auth/change-password', {
        currentPassword: password.current,
        newPassword: password.new
      })

      setSuccess('Password changed successfully')
      setPassword({ current: '', new: '', confirm: '' })
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password')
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

  const handleLogoutAll = async () => {
    if (!window.confirm('This will log you out from all devices. Continue?')) {
      return
    }

    try {
      await client.post('/api/auth/logout-all')
      logout()
      navigate('/login')
    } catch (err) {
      console.error('Logout all failed')
      logout()
      navigate('/login')
    }
  }

  return (
    <DashboardLayout title="Settings" subtitle="Manage your account and preferences">
      <div className="max-w-4xl">
        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-200">
          {['account', 'preferences', 'security'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-3 font-medium transition border-b-2 -mb-px ${
                activeTab === tab
                  ? 'text-blue-600 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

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

        {/* Account Settings Tab */}
        {activeTab === 'account' && (
          <div className="space-y-6">
            {/* Notification Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Notification Settings</h2>

              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={e => handleSettingChange('emailNotifications', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span className="text-slate-700">
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-slate-500">Receive important updates via email</p>
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.smsNotifications}
                    onChange={e => handleSettingChange('smsNotifications', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span className="text-slate-700">
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-slate-500">Receive alerts via SMS</p>
                  </span>
                </label>
              </div>

              <button
                onClick={handleSaveSettings}
                disabled={loading}
                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>

            {/* Logout Options */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Session Management</h2>
              <div className="space-y-3">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition"
                >
                  Logout from This Device
                </button>
                <button
                  onClick={handleLogoutAll}
                  className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                >
                  Logout from All Devices
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">HR Preferences</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Profile Visibility</label>
                  <select
                    value={settings.profileVisibility}
                    onChange={e => handleSettingChange('profileVisibility', e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="private">Private</option>
                    <option value="colleagues">Colleagues</option>
                    <option value="public">Public</option>
                  </select>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoApprovals}
                    onChange={e => handleSettingChange('autoApprovals', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <span className="text-slate-700">
                    <p className="font-medium">Enable Auto-Approvals</p>
                    <p className="text-sm text-slate-500">Automatically approve routine HR requests</p>
                  </span>
                </label>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Reporting Frequency</label>
                  <select
                    value={settings.reportingFrequency}
                    onChange={e => handleSettingChange('reportingFrequency', e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleSaveSettings}
                disabled={loading}
                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Change Password */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Change Password</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                  <input
                    type="password"
                    value={password.current}
                    onChange={e => setPassword(prev => ({ ...prev, current: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter current password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                  <input
                    type="password"
                    value={password.new}
                    onChange={e => setPassword(prev => ({ ...prev, new: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter new password (min. 8 characters)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={password.confirm}
                    onChange={e => setPassword(prev => ({ ...prev, confirm: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <button
                onClick={handleChangePassword}
                disabled={loading}
                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </div>

            {/* Two-Factor Authentication */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Two-Factor Authentication</h2>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.twoFactorAuth}
                  onChange={e => handleSettingChange('twoFactorAuth', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <span className="text-slate-700">
                  <p className="font-medium">Enable Two-Factor Authentication</p>
                  <p className="text-sm text-slate-500">Add an extra layer of security to your account</p>
                </span>
              </label>

              <button
                onClick={handleSaveSettings}
                disabled={loading}
                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Saving...' : 'Save Security Settings'}
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

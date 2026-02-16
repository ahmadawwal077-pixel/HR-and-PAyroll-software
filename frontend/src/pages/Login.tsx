import React, { useState } from 'react'
import client from '../api/client'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { EnvelopeOpen, Lock, Phone, SignIn } from 'phosphor-react'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [loginType, setLoginType] = useState<'user' | 'manager' | 'employee'>('user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setAuth } = useAuth()

  const submit = async (e: React.FormEvent) =>{
    e.preventDefault()
    setError('')
    setLoading(true)
    try{
      let res: any
      if (loginType === 'manager') {
        res = await client.post('/api/auth/login-manager', { email, phone })
      } else if (loginType === 'employee') {
        res = await client.post('/api/auth/login-employee', { email, phone })
      } else {
        res = await client.post('/api/auth/login', { email, password })
      }
      setAuth(res.data.user, res.data.token)
      if (res.data.user.role === 'MANAGER') navigate('/manager/dashboard')
      else if (res.data.user.role === 'EMPLOYEE') navigate('/employee/dashboard')
      else navigate('/')
    }catch(err: any){
      setError(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-full max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left hero with Unsplash background */}
        <div
          className="hidden md:flex flex-col justify-center p-12 text-white relative"
          style={{
            backgroundImage: "linear-gradient(135deg, rgba(99,102,241,0.6), rgba(14,165,233,0.55)), url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="relative z-10">
            <div className="mb-6">
              <div className="inline-flex items-center gap-3 bg-white/10 rounded-lg px-3 py-2">
                <div className="w-10 h-10 bg-white/20 rounded-md flex items-center justify-center">HR</div>
                <div className="text-sm font-semibold">HR Payroll — Enterprise</div>
              </div>
            </div>
            <h2 className="text-3xl font-extrabold leading-tight mb-3">Welcome back</h2>
            <p className="text-sky-100 mb-6 max-w-md">Securely access your HR workspace — payroll, teams, reports and more. Fast, secure and built for modern companies.</p>
            <ul className="space-y-3 text-sky-100">
              <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Intuitive dashboards</li>
              <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Enterprise-grade security</li>
              <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Fast onboarding</li>
            </ul>
          </div>
        </div>

        {/* Right form */}
        <div className="p-8 md:p-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3"><SignIn className="w-6 h-6 text-slate-700"/> Sign in</h3>
              <p className="text-sm text-slate-500">Access your account</p>
            </div>
            <div className="text-sm">
              <Link to="/register" className="text-blue-600 font-medium">Sign up your company</Link>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex gap-2">
              <button onClick={() => setLoginType('user')} className={`flex-1 py-2 px-3 rounded-lg text-sm ${loginType === 'user' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>User</button>
              <button onClick={() => setLoginType('manager')} className={`flex-1 py-2 px-3 rounded-lg text-sm ${loginType === 'manager' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>Manager</button>
              <button onClick={() => setLoginType('employee')} className={`flex-1 py-2 px-3 rounded-lg text-sm ${loginType === 'employee' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>Employee</button>
            </div>
          </div>

          {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>}

          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm text-slate-700">
              <div className="flex items-center gap-2 mb-2"><EnvelopeOpen className="w-4 h-4 text-slate-400"/><span>Email</span></div>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" />
            </label>

            {loginType === 'user' ? (
              <label className="block text-sm text-slate-700">
                <div className="flex items-center gap-2 mb-2"><Lock className="w-4 h-4 text-slate-400"/><span>Password</span></div>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" />
              </label>
            ) : (
              <label className="block text-sm text-slate-700">
                <div className="flex items-center gap-2 mb-2"><Phone className="w-4 h-4 text-slate-400"/><span>Phone</span></div>
                <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" />
              </label>
            )}

            <button type="submit" disabled={loading} className="w-full py-3 rounded-lg bg-slate-900 text-white font-medium hover:opacity-95 disabled:opacity-50">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            <span>Or continue with</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button className="py-2 px-3 rounded-lg border border-slate-200 flex items-center justify-center gap-2 text-sm">Google</button>
            <button className="py-2 px-3 rounded-lg border border-slate-200 flex items-center justify-center gap-2 text-sm">GitHub</button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">By signing in you agree to our <a className="text-slate-600 underline" href="#">Terms</a> and <a className="text-slate-600 underline" href="#">Privacy Policy</a>.</p>
        </div>
      </div>
    </div>
  )
}

import React, { useState, useRef } from 'react'
import client from '../api/client'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CheckCircle, FilePlus, ArrowRight } from 'phosphor-react'

type Step = 1 | 2 | 3 | 4

export default function CompanyRegisterForm(){
  const navigate = useNavigate()
  const { setAuth } = useAuth()

  const [step, setStep] = useState<Step>(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Step 1 - Company
  const [companyName, setCompanyName] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [industry, setIndustry] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [country, setCountry] = useState('')
  const [stateVal, setStateVal] = useState('')
  const [address, setAddress] = useState('')
  const [officialEmail, setOfficialEmail] = useState('')
  const [officialPhone, setOfficialPhone] = useState('')

  // Step 2 - Contact Person / Admin
  const [fullName, setFullName] = useState('')
  const [position, setPosition] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  // Step 3 - Files
  const [certificateOfIncorporation, setCertificateOfIncorporation] = useState<File | null>(null)
  const [validID, setValidID] = useState<File | null>(null)
  const [companyLogo, setCompanyLogo] = useState<File | null>(null)
  const logoPreviewRef = useRef<HTMLImageElement | null>(null)

  // Step 4 - Plan
  const [plan, setPlan] = useState<'Free'|'Premium'>('Free')

  const validateStep = (): boolean => {
    setError('')
    if (step === 1) {
      if (!companyName || !businessType || !industry || !registrationNumber || !officialEmail || !officialPhone) {
        setError('Please fill required company fields')
        return false
      }
      return true
    }

    if (step === 2) {
      if (!fullName || !position || !loginEmail || !password) {
        setError('Please fill required contact person fields')
        return false
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return false
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters')
        return false
      }
      return true
    }

    return true
  }

  const next = () => {
    if (!validateStep()) return
    setStep((s) => (s < 4 ? ((s+1) as Step) : s))
  }

  const back = () => setStep((s) => (s > 1 ? ((s-1) as Step) : s))

  const handleFileChange = (setter: (f: File | null)=>void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null
    setter(f)
    if (setter === setCompanyLogo && f && logoPreviewRef.current) {
      logoPreviewRef.current.src = URL.createObjectURL(f)
    }
  }

  const submit = async () => {
    if (!validateStep()) return
    setSubmitting(true)
    setError('')

    try{
      const form = new FormData()
      // Company
      form.append('companyName', companyName)
      form.append('businessType', businessType)
      form.append('industry', industry)
      form.append('registrationNumber', registrationNumber)
      form.append('country', country)
      form.append('state', stateVal)
      form.append('address', address)
      form.append('officialEmail', officialEmail)
      form.append('officialPhone', officialPhone)
      // Contact
      form.append('fullName', fullName)
      form.append('position', position)
      form.append('loginEmail', loginEmail)
      form.append('password', password)
      form.append('phoneNumber', phoneNumber)
      // Plan
      form.append('plan', plan)
      // Files
      if (certificateOfIncorporation) form.append('certificateOfIncorporation', certificateOfIncorporation)
      if (validID) form.append('validID', validID)
      if (companyLogo) form.append('companyLogo', companyLogo)

      const res = await client.post('/api/auth/register', form, { headers: { 'Content-Type': 'multipart/form-data' } })

      if (res.data && res.data.token) {
        setAuth(res.data.user, res.data.token)
        setSuccess('Registration successful — redirecting...')
        setTimeout(()=> navigate('/'), 900)
      } else {
        setError(res.data?.message || 'Registration failed')
      }
    }catch(err: any){
      setError(err.response?.data?.message || 'Registration failed')
    }finally{ setSubmitting(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12">
      <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {/* Left hero (match Login styling) */}
          <div
            className="hidden md:flex flex-col justify-center p-12 text-white relative"
            style={{
              backgroundImage:
                "linear-gradient(135deg, rgba(99,102,241,0.6), rgba(14,165,233,0.55)), url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80')",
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
              <h2 className="text-3xl font-extrabold leading-tight mb-3">Sign up your company</h2>
              <p className="text-sky-100 mb-6 max-w-md">Create a secure company account, invite your team and start managing payroll and employees with confidence.</p>
              <ul className="space-y-3 text-sky-100">
                <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Quick setup</li>
                <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Invite teammates</li>
                <li className="flex items-center gap-3"><span className="bg-white/20 p-2 rounded">✓</span> Secure and compliant</li>
              </ul>
            </div>
          </div>

          {/* Form area */}
          <div className="md:col-span-2 p-6 sm:p-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Register Company</h3>
              <div className="text-sm text-slate-500">Step {step} of 4</div>
            </div>

            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}
            {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded flex items-center gap-2"><CheckCircle/> {success}</div>}

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <div className="mb-1 text-sm font-medium">Company Name *</div>
                    <input value={companyName} onChange={e=>setCompanyName(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Company name" />
                  </label>

                  <label className="block">
                    <div className="mb-1 text-sm font-medium">Business Type *</div>
                    <input value={businessType} onChange={e=>setBusinessType(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Business type (e.g. LLC)" />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label>
                    <div className="mb-1 text-sm font-medium">Industry *</div>
                    <input value={industry} onChange={e=>setIndustry(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Industry (e.g. Software)" />
                  </label>

                  <label>
                    <div className="mb-1 text-sm font-medium">Registration Number *</div>
                    <input value={registrationNumber} onChange={e=>setRegistrationNumber(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Registration number" />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label>
                    <div className="mb-1 text-sm font-medium">Country</div>
                    <input value={country} onChange={e=>setCountry(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Country" />
                  </label>
                  <label>
                    <div className="mb-1 text-sm font-medium">State</div>
                    <input value={stateVal} onChange={e=>setStateVal(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="State" />
                  </label>
                  <label>
                    <div className="mb-1 text-sm font-medium">Official Phone *</div>
                    <input value={officialPhone} onChange={e=>setOfficialPhone(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Official phone" />
                  </label>
                </div>

                <label>
                  <div className="mb-1 text-sm font-medium">Address</div>
                  <input value={address} onChange={e=>setAddress(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Street address" />
                </label>

                <label>
                  <div className="mb-1 text-sm font-medium">Official Email *</div>
                  <input value={officialEmail} onChange={e=>setOfficialEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Official email" />
                </label>

                <div className="flex justify-end gap-2">
                  <button onClick={next} className="px-4 py-2 bg-slate-900 text-white rounded">Next <ArrowRight size={14} className="inline-block ml-2"/></button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label>
                    <div className="mb-1 text-sm font-medium">Full Name *</div>
                    <input value={fullName} onChange={e=>setFullName(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Full name" />
                  </label>

                  <label>
                    <div className="mb-1 text-sm font-medium">Position *</div>
                    <input value={position} onChange={e=>setPosition(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Position (e.g. CEO)" />
                  </label>
                </div>

                <label>
                  <div className="mb-1 text-sm font-medium">Login Email *</div>
                  <input value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Login email" />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label>
                    <div className="mb-1 text-sm font-medium">Password *</div>
                    <input value={password} onChange={e=>setPassword(e.target.value)} type="password" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Password" />
                  </label>

                  <label>
                    <div className="mb-1 text-sm font-medium">Confirm Password</div>
                    <input value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} type="password" className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Confirm password" />
                  </label>

                  <label>
                    <div className="mb-1 text-sm font-medium">Phone Number</div>
                    <input value={phoneNumber} onChange={e=>setPhoneNumber(e.target.value)} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300" placeholder="Phone number" />
                  </label>
                </div>

                <div className="flex justify-between">
                  <button onClick={back} className="px-4 py-2 border rounded">Back</button>
                  <button onClick={next} className="px-4 py-2 bg-slate-900 text-white rounded">Next</button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Certificate of Incorporation</label>
                  <input type="file" accept="application/pdf,image/*" onChange={handleFileChange(setCertificateOfIncorporation)} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Valid ID (Admin)</label>
                  <input type="file" accept="application/pdf,image/*" onChange={handleFileChange(setValidID)} />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Company Logo</label>
                  <input type="file" accept="image/*" onChange={handleFileChange(setCompanyLogo)} />
                  <div className="mt-3">
                    <img ref={logoPreviewRef} alt="logo preview" className="h-16 w-16 object-contain rounded" />
                  </div>
                </div>

                <div className="flex justify-between">
                  <button onClick={back} className="px-4 py-2 border rounded">Back</button>
                  <button onClick={next} className="px-4 py-2 bg-slate-900 text-white rounded">Next</button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Choose a plan</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`p-4 border rounded cursor-pointer ${plan==='Free'?'border-blue-600':''}`} onClick={()=>setPlan('Free')}>
                      <div className="font-medium">Free</div>
                      <div className="text-sm text-slate-500 mt-2">Basic features to get started</div>
                    </div>
                    <div className={`p-4 border rounded cursor-pointer ${plan==='Premium'?'border-blue-600':''}`} onClick={()=>setPlan('Premium')}>
                      <div className="font-medium">Premium</div>
                      <div className="text-sm text-slate-500 mt-2">Advanced features, reports, priority support</div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button onClick={back} className="px-4 py-2 border rounded">Back</button>
                  <button onClick={submit} disabled={submitting} className="px-4 py-2 bg-slate-900 text-white rounded">{submitting ? 'Submitting...' : 'Create Account'}</button>
                </div>
              </div>
            )}

            <div className="mt-6 text-sm text-center text-slate-500">
              Already have an account? <Link to="/login" className="text-slate-700 font-medium">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import client from '../api/client'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Briefcase } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'

interface Job {
  _id: string
  title: string
  department?: { name: string } | string
  status?: string
}

export default function RecruitmentPipelineIndex(){
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try{
      setLoading(true)
      const res = await client.get('/api/recruitment/jobs')
      setJobs(res.data.data || [])
    }catch(err){
      console.error('Failed to load jobs', err)
    }finally{
      setLoading(false)
    }
  }

  const getStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      'active': 'bg-green-100 text-green-800',
      'closed': 'bg-red-100 text-red-800',
      'draft': 'bg-gray-100 text-gray-800',
      'on-hold': 'bg-yellow-100 text-yellow-800'
    }
    return colors[status?.toLowerCase() || 'draft'] || 'bg-slate-100 text-slate-800'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="p-6 flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="text-slate-600 hover:text-slate-900 transition"
              title="Go back"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Recruitment Pipeline</h1>
              <p className="text-sm text-slate-600 mt-1">Select a job to view its pipeline stages</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-slate-900">{jobs.length}</p>
            <p className="text-xs text-slate-600">Active jobs</p>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {loading ? (
          <LoadingSpinner message="Loading jobs..." />
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-slate-200">
            <div className="text-slate-400 mb-4">
              <Briefcase size={48} className="mx-auto" />
            </div>
            <p className="text-slate-500 font-medium">No jobs available</p>
            <p className="text-sm text-slate-400 mt-1">Create a new job posting to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map(job => (
              <Link
                key={job._id}
                to={`/recruitment/pipeline/${job._id}`}
                className="group block p-6 bg-white rounded-lg shadow-sm hover:shadow-md border border-slate-200 hover:border-blue-300 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition truncate">{job.title}</h3>
                    <p className="text-xs text-slate-600 mt-2">
                      {typeof job.department === 'string' ? job.department : job.department?.name || 'No department'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(job.status)}`}>
                    {job.status || 'Draft'}
                  </span>
                  <span className="text-blue-600 group-hover:text-blue-800 font-medium">View Pipeline →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

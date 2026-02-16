import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, Users, TrendUp, CheckCircle, List, X, ArrowLeft } from 'phosphor-react';
import { useNavigate, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

interface Stats {
  totalApplicants: number;
  byStage: {
    applied: number;
    shortlisted: number;
    interview: number;
    offer: number;
    hired: number;
    rejected: number;
  };
}

interface Job {
  _id: string;
  title: string;
  status: string;
  openPositions: number;
}

export default function RecruitmentDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [labelVisible, setLabelVisible] = useState<boolean>(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchData();
  }, []);

  const handleSidebarToggle = () => {
    if (sidebarOpen) {
      setLabelVisible(false);
      setTimeout(() => setSidebarOpen(false), 200);
    } else {
      setSidebarOpen(true);
      setTimeout(() => setLabelVisible(true), 50);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, jobsRes] = await Promise.all([
        axios.get('/api/recruitment/stats/pipeline', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/recruitment/jobs', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setStats(statsRes.data.data);
      setJobs(jobsRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching recruitment data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <LoadingSpinner fullPage message="Loading recruitment dashboard..." />
      </div>
    );
  }

  const conversionRate = stats?.totalApplicants
    ? ((stats.byStage.hired / stats.totalApplicants) * 100).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation with hamburger and back button */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleSidebarToggle} 
              className="p-2 hover:bg-slate-100 rounded-lg transition-all duration-300"
              title="Toggle sidebar"
            >
              <div className="transition-transform duration-300" style={{
                transform: sidebarOpen ? 'rotate(0deg)' : 'rotate(180deg)'
              }}>
                {sidebarOpen ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
              </div>
            </button>
            <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-100 rounded-lg transition flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-xl font-bold text-slate-900">Recruitment</h1>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white border-r border-slate-200 min-h-screen transition-all duration-300 ease-in-out`}>
          <div className="flex flex-col items-start p-4 h-full">
            <div className="mb-6 w-full">
              <h2 className={`text-lg font-semibold transition-all duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0'}`}>Recruitment</h2>
            </div>
            <nav className="flex flex-col gap-2 w-full">
              <Link to="/recruitment/jobs" className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-100 transition-all duration-200">
                <Briefcase size={sidebarOpen ? 18 : 24} className="flex-shrink-0" />
                {sidebarOpen && <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>Jobs</span>}
              </Link>
              <Link to="/recruitment/applicants" className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-100 transition-all duration-200">
                <Users size={sidebarOpen ? 18 : 24} className="flex-shrink-0" />
                {sidebarOpen && <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>Applicants</span>}
              </Link>
              <Link to="/recruitment/interviews" className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-100 transition-all duration-200">
                <TrendUp size={sidebarOpen ? 18 : 24} className="flex-shrink-0" />
                {sidebarOpen && <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>Interviews</span>}
              </Link>
              <Link to="/recruitment/pipeline" className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-100 transition-all duration-200">
                <CheckCircle size={sidebarOpen ? 18 : 24} className="flex-shrink-0" />
                {sidebarOpen && <span className={`transition-opacity duration-300 ${labelVisible ? 'opacity-100' : 'opacity-0'}`}>Pipeline</span>}
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6">
          <h1 className="text-3xl font-bold mb-8">Recruitment Dashboard</h1>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Applicants</p>
                  <p className="text-3xl font-bold mt-2">{stats?.totalApplicants || 0}</p>
                </div>
                <Users size={32} className="text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">In Progress</p>
                  <p className="text-3xl font-bold mt-2">
                    {stats ? (stats.byStage.applied + stats.byStage.shortlisted + stats.byStage.interview + stats.byStage.offer) : 0}
                  </p>
                </div>
                <Briefcase size={32} className="text-orange-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Offers Extended</p>
                  <p className="text-3xl font-bold mt-2">{stats?.byStage.offer || 0}</p>
                </div>
                <TrendUp size={32} className="text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Hired</p>
                  <p className="text-3xl font-bold mt-2">{stats?.byStage.hired || 0}</p>
                </div>
                <CheckCircle size={32} className="text-green-500" />
              </div>
            </div>
          </div>

          {/* Pipeline Overview and Jobs */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Pipeline Status</h2>
              <div className="space-y-3">
                {[
                  { label: 'Applied', count: stats?.byStage.applied || 0, color: 'bg-blue-500' },
                  { label: 'Shortlisted', count: stats?.byStage.shortlisted || 0, color: 'bg-purple-500' },
                  { label: 'Interview', count: stats?.byStage.interview || 0, color: 'bg-orange-500' },
                  { label: 'Offer', count: stats?.byStage.offer || 0, color: 'bg-green-500' },
                  { label: 'Hired', count: stats?.byStage.hired || 0, color: 'bg-green-700' },
                  { label: 'Rejected', count: stats?.byStage.rejected || 0, color: 'bg-red-500' }
                ].map((stage, idx) => {
                  const percentage = stats?.totalApplicants ? (stage.count / stats.totalApplicants * 100) : 0;
                  return (
                    <div key={idx}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">{stage.label}</span>
                        <span className="text-sm text-gray-600">{stage.count}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${stage.color}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Active Job Postings</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {jobs.length === 0 ? (
                  <p className="text-gray-500">No job postings</p>
                ) : (
                  jobs.map(job => (
                    <div key={job._id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <p className="font-semibold">{job.title}</p>
                      <div className="text-sm text-gray-600 mt-1 flex justify-between">
                        <span>Positions: {job.openPositions}</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          job.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {job.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Conversion Metrics */}
          <div className="bg-white rounded-lg shadow p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">Conversion Metrics</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-gray-600 text-sm">Conversion Rate (Applied → Hired)</p>
                <p className="text-2xl font-bold mt-2">{conversionRate}%</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Avg Pipeline</p>
                <p className="text-2xl font-bold mt-2">
                  {stats?.totalApplicants && stats?.byStage.hired
                    ? (stats.totalApplicants / Math.max(stats.byStage.hired, 1)).toFixed(1)
                    : 0}
                  x
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Rejection Rate</p>
                <p className="text-2xl font-bold mt-2">
                  {stats?.totalApplicants
                    ? ((stats.byStage.rejected / stats.totalApplicants) * 100).toFixed(1)
                    : 0}
                  %
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

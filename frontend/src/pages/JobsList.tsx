import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, MagnifyingGlass, Funnel, X, PencilSimple, Trash, Eye, CaretLeft, ArrowLeft, Briefcase, MapPin, CurrencyDollar, Users, Calendar } from 'phosphor-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

interface Job {
  _id: string;
  title: string;
  department: { name: string };
  location: string;
  employmentType: string;
  status: string;
  postedDate: string;
  openPositions: number;
  experience?: { level: string; min: number; max: number };
  description?: string;
  requirements?: string[];
  responsibilities?: string[];
  skills?: string[];
  salary?: { min: number; max: number; currency: string };
}

interface JobForm {
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: { level: string; min: number; max: number };
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  salary: { min: number; max: number; currency: string };
  openPositions: number;
}

interface Department {
  _id: string;
  name: string;
}

export default function JobsList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState<JobForm>({
    title: '',
    department: '',
    location: '',
    employmentType: 'full-time',
    experience: { level: 'entry', min: 0, max: 2 },
    description: '',
    requirements: [],
    responsibilities: [],
    skills: [],
    salary: { min: 50000, max: 100000, currency: 'NGN' },
    openPositions: 1
  });
  const [reqInput, setReqInput] = useState('');
  const [respInput, setRespInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchDepartments();
    fetchJobs();
  }, [statusFilter]);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/api/departments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDepartments(response.data.data || []);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await axios.get('/api/recruitment/jobs', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setJobs(response.data.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJobClick = (job: Job) => {
    setSelectedJob(job);
    setIsEditing(false);
    setShowDetailModal(true);
  };

  const handleEditClick = () => {
    if (selectedJob) {
      setForm({
        title: selectedJob.title || '',
        department: selectedJob.department?.name || '',
        location: selectedJob.location || '',
        employmentType: selectedJob.employmentType || 'full-time',
        experience: selectedJob.experience || { level: 'entry', min: 0, max: 2 },
        description: selectedJob.description || '',
        requirements: selectedJob.requirements || [],
        responsibilities: selectedJob.responsibilities || [],
        skills: selectedJob.skills || [],
        salary: selectedJob.salary || { min: 0, max: 0, currency: 'NGN' },
        openPositions: selectedJob.openPositions || 1
      });
      setIsEditing(true);
    }
  };

  const handleSaveJob = async (newStatus?: 'draft' | 'published') => {
    try {
      setSaving(true);
      const payload = {
        title: form.title,
        department: form.department,
        location: form.location,
        employmentType: form.employmentType,
        experience: form.experience,
        description: form.description,
        requirements: form.requirements.filter(r => r.trim()),
        responsibilities: form.responsibilities.filter(r => r.trim()),
        skills: form.skills.filter(s => s.trim()),
        salary: form.salary,
        openPositions: form.openPositions,
        ...(newStatus && { status: newStatus })
      };

      if (selectedJob && isEditing) {
        const response = await axios.put(`/api/recruitment/jobs/${selectedJob._id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          alert('Job updated successfully!');
          setIsEditing(false);
          fetchJobs();
          const updated = response.data.data;
          setSelectedJob(updated);
        }
      } else {
        const response = await axios.post('/api/recruitment/jobs', { ...payload, status: newStatus || 'draft' }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          alert(`Job ${newStatus === 'published' ? 'published' : 'saved as draft'} successfully!`);
          setShowCreateModal(false);
          resetForm();
          fetchJobs();
        }
      }
    } catch (err: any) {
      console.error('Error saving job:', err);
      alert(`Failed to save job: ${err.response?.data?.message || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishJob = async () => {
    if (!selectedJob) return;
    if (selectedJob.status === 'published') {
      alert('Job is already published');
      return;
    }
    try {
      setSaving(true);
      const response = await axios.post(`/api/recruitment/jobs/${selectedJob._id}/publish`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        alert('Job published successfully!');
        fetchJobs();
        setSelectedJob(response.data.data);
      }
    } catch (err: any) {
      console.error('Error publishing job:', err);
      alert(`Failed to publish: ${err.response?.data?.message || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!selectedJob) return;
    if (!window.confirm('Are you sure you want to delete this job? This cannot be undone.')) return;

    try {
      setSaving(true);
      const response = await axios.delete(`/api/recruitment/jobs/${selectedJob._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        alert('Job deleted successfully!');
        setShowDetailModal(false);
        fetchJobs();
      }
    } catch (err: any) {
      console.error('Error deleting job:', err);
      alert(`Failed to delete: ${err.response?.data?.message || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm({
      title: '',
      department: '',
      location: '',
      employmentType: 'full-time',
      experience: { level: 'entry', min: 0, max: 2 },
      description: '',
      requirements: [],
      responsibilities: [],
      skills: [],
      salary: { min: 50000, max: 100000, currency: 'USD' },
      openPositions: 1
    });
    setReqInput('');
    setRespInput('');
    setSkillInput('');
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(search.toLowerCase()) ||
    job.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                  title="Go back"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div>
                  <h1 className="text-4xl font-bold text-slate-900 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                      <Briefcase size={28} />
                    </div>
                    Job Postings
                  </h1>
                  <p className="text-slate-600 mt-1">Manage and publish job openings</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowCreateModal(true); setIsEditing(false); resetForm(); }} 
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-lg transition font-semibold"
              >
                <Plus size={20} /> New Job Posting
              </button>
            </div>

            {/* Search & Filters */}
            <div className="flex gap-3 flex-wrap">
              <div className="flex-1 min-w-64 relative">
                <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by job title, location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 max-w-7xl mx-auto">

      {loading ? (
        <LoadingSpinner message="Loading jobs..." />
      ) : (
        <div className="grid gap-6">
          {filteredJobs.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
              <Briefcase size={48} className="mx-auto text-slate-400 mb-4" />
              <p className="text-slate-700 font-semibold text-lg">No jobs found</p>
              <p className="text-slate-500 mt-1">Create a new job posting to get started</p>
            </div>
          ) : (
            filteredJobs.map(job => (
              <div
                key={job._id}
                className="bg-white rounded-xl shadow-md border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-200 overflow-hidden group"
              >
                <div className="p-6">
                  {/* Header Row */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Icon/Badge */}
                      <div className={`p-3 rounded-lg flex-shrink-0 ${
                        job.status === 'published'
                          ? 'bg-green-100 text-green-600'
                          : job.status === 'draft'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-red-100 text-red-600'
                      }`}>
                        <Briefcase size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition">{job.title}</h3>
                        <p className="text-slate-600 text-sm mt-1">{job.department?.name || 'Unassigned'}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ml-4 ${
                      job.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : job.status === 'draft'
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </span>
                  </div>

                  {/* Job Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5 py-4 border-y border-slate-200">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                      <span className="text-slate-700 font-medium">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users size={16} className="text-blue-600 flex-shrink-0" />
                      <span className="text-slate-700 font-medium">{job.openPositions} position{job.openPositions !== 1 ? 's' : ''}</span>
                    </div>
                    {job.salary?.min && job.salary?.max && (
                      <div className="flex items-center gap-2 text-sm">
                        <CurrencyDollar size={16} className="text-blue-600 flex-shrink-0" />
                        <span className="text-slate-700 font-medium">₦{job.salary.min.toLocaleString()}-₦{job.salary.max.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar size={16} className="text-blue-600 flex-shrink-0" />
                      <span className="text-slate-700 font-medium">{new Date(job.postedDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Job Meta */}
                  <div className="flex items-center gap-2 mb-5">
                    <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                      {job.employmentType}
                    </span>
                    {job.experience && (
                      <span className="inline-block px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold">
                        {job.experience.level} ({job.experience.min}-{job.experience.max} yrs)
                      </span>
                    )}
                  </div>

                  {/* Description Preview */}
                  {job.description && (
                    <p className="text-slate-600 text-sm line-clamp-2 mb-5">
                      {job.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleJobClick(job)}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-4 rounded-lg font-semibold hover:shadow-md transition flex items-center justify-center gap-2"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                    <button
                      onClick={() => {
                        setSelectedJob(job);
                        setIsEditing(true);
                        setShowDetailModal(true);
                      }}
                      className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition flex items-center gap-2"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedJob(job);
                        setShowDetailModal(true);
                        setIsEditing(false);
                      }}
                      className="px-4 py-2 border border-red-600 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition flex items-center gap-2"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      </div>

      {/* DETAIL & EDIT MODAL */}
      {showDetailModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 my-8">
            {!isEditing ? (
              <>
                {/* VIEW MODE */}
                <div className="flex justify-between items-start mb-6 border-b pb-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setShowDetailModal(false)} className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition" title="Back to jobs list">
                      <CaretLeft size={24} />
                    </button>
                    <div>
                      <h2 className="text-3xl font-bold">{selectedJob.title}</h2>
                      <p className="text-gray-600 text-lg">{selectedJob.department?.name || 'Unassigned'} • {selectedJob.location}</p>
                    </div>
                  </div>
                  <button onClick={() => setShowDetailModal(false)} className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition">
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-6 max-h-[60vh] overflow-y-auto">
                  {/* Status Badge */}
                  <div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      selectedJob.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : selectedJob.status === 'draft'
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      Status: {selectedJob.status.charAt(0).toUpperCase() + selectedJob.status.slice(1)}
                    </span>
                  </div>

                  {/* Key Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-600 text-sm">Employment Type</p>
                      <p className="font-semibold">{selectedJob.employmentType}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-600 text-sm">Open Positions</p>
                      <p className="font-semibold">{selectedJob.openPositions}</p>
                    </div>
                    {selectedJob.experience && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-600 text-sm">Experience Level</p>
                        <p className="font-semibold">{selectedJob.experience.level.charAt(0).toUpperCase() + selectedJob.experience.level.slice(1)}</p>
                      </div>
                    )}
                    {selectedJob.experience && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-600 text-sm">Years Required</p>
                        <p className="font-semibold">{selectedJob.experience.min} - {selectedJob.experience.max} years</p>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {selectedJob.description && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Description</h3>
                      <p className="text-gray-700 whitespace-pre-wrap">{selectedJob.description}</p>
                    </div>
                  )}

                  {/* Requirements */}
                  {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Requirements</h3>
                      <ul className="list-disc list-inside space-y-1">
                        {selectedJob.requirements.map((req, i) => (
                          <li key={i} className="text-gray-700">{req}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Responsibilities */}
                  {selectedJob.responsibilities && selectedJob.responsibilities.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Responsibilities</h3>
                      <ul className="list-disc list-inside space-y-1">
                        {selectedJob.responsibilities.map((resp, i) => (
                          <li key={i} className="text-gray-700">{resp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Skills */}
                  {selectedJob.skills && selectedJob.skills.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Required Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedJob.skills.map((skill, i) => (
                          <span key={i} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Salary */}
                  {selectedJob.salary && (selectedJob.salary.min || selectedJob.salary.max) && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-lg mb-2">Salary Range</h3>
                      <p className="text-gray-700">
                        {selectedJob.salary.currency} {selectedJob.salary.min?.toLocaleString()} - {selectedJob.salary.max?.toLocaleString()}
                      </p>
                    </div>
                  )}

                  <div className="text-sm text-gray-500">
                    Posted: {new Date(selectedJob.postedDate).toLocaleDateString()}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  {selectedJob.status !== 'published' && (
                    <button
                      onClick={handlePublishJob}
                      disabled={saving}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      Publish
                    </button>
                  )}
                  <button
                    onClick={handleEditClick}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <PencilSimple size={18} /> Edit
                  </button>
                  <button
                    onClick={handleDeleteJob}
                    disabled={saving}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    <Trash size={18} /> Delete
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* EDIT MODE */}
                <div className="flex justify-between items-center mb-4 border-b pb-4">
                  <h2 className="text-2xl font-semibold">Edit Job Posting</h2>
                  <button onClick={() => setIsEditing(false)}><X size={24} /></button>
                </div>

                <div className="max-h-96 overflow-y-auto space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Job Title *</label>
                    <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">-- Select a Department --</option>
                      {departments.map(dept => (
                        <option key={dept._id} value={dept.name}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Department *</label>
                      <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">-- Select a Department --</option>
                        {departments.map(dept => (
                          <option key={dept._id} value={dept.name}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Location *</label>
                      <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Employment Type *</label>
                      <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Open Positions *</label>
                      <input type="number" min={1} value={form.openPositions} onChange={(e) => setForm({ ...form, openPositions: Number(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Experience Level</label>
                      <select value={form.experience.level} onChange={(e) => setForm({ ...form, experience: { ...form.experience, level: e.target.value } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="entry">Entry</option>
                        <option value="mid">Mid-Level</option>
                        <option value="senior">Senior</option>
                        <option value="executive">Executive</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Min Years</label>
                      <input type="number" min={0} value={form.experience.min} onChange={(e) => setForm({ ...form, experience: { ...form.experience, min: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Max Years</label>
                      <input type="number" min={0} value={form.experience.max} onChange={(e) => setForm({ ...form, experience: { ...form.experience, max: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Job Description</label>
                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>

                  {/* Requirements */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Requirements</label>
                    <div className="flex gap-2 mb-2">
                      <input value={reqInput} onChange={(e) => setReqInput(e.target.value)} placeholder="Add requirement..." className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      <button type="button" onClick={() => { if (reqInput.trim()) { setForm({ ...form, requirements: [...form.requirements, reqInput.trim()] }); setReqInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.requirements.map((req, i) => (
                        <span key={i} className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                          {req}
                          <button type="button" onClick={() => setForm({ ...form, requirements: form.requirements.filter((_, idx) => idx !== i) })} className="text-blue-600 hover:text-blue-800 font-bold">×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Responsibilities */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Responsibilities</label>
                    <div className="flex gap-2 mb-2">
                      <input value={respInput} onChange={(e) => setRespInput(e.target.value)} placeholder="Add responsibility..." className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      <button type="button" onClick={() => { if (respInput.trim()) { setForm({ ...form, responsibilities: [...form.responsibilities, respInput.trim()] }); setRespInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.responsibilities.map((resp, i) => (
                        <span key={i} className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                          {resp}
                          <button type="button" onClick={() => setForm({ ...form, responsibilities: form.responsibilities.filter((_, idx) => idx !== i) })} className="text-purple-600 hover:text-purple-800 font-bold">×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Required Skills</label>
                    <div className="flex gap-2 mb-2">
                      <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} placeholder="Add skill..." className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      <button type="button" onClick={() => { if (skillInput.trim()) { setForm({ ...form, skills: [...form.skills, skillInput.trim()] }); setSkillInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.skills.map((skill, i) => (
                        <span key={i} className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                          {skill}
                          <button type="button" onClick={() => setForm({ ...form, skills: form.skills.filter((_, idx) => idx !== i) })} className="text-green-600 hover:text-green-800 font-bold">×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Salary */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Min Salary</label>
                      <input type="number" value={form.salary.min} onChange={(e) => setForm({ ...form, salary: { ...form.salary, min: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Max Salary</label>
                      <input type="number" value={form.salary.max} onChange={(e) => setForm({ ...form, salary: { ...form.salary, max: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Currency</label>
                      <select value={form.salary.currency} onChange={(e) => setForm({ ...form, salary: { ...form.salary, currency: e.target.value } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="NGN">NGN</option>
                                          <option value="USD">USD</option>
                                          <option value="EUR">EUR</option>
                                          <option value="GBP">GBP</option>
                                          <option value="INR">INR</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Edit Action Buttons */}
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                  <button onClick={() => setIsEditing(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                  <button onClick={() => handleSaveJob()} disabled={saving || !form.title} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreateModal && !selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 my-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Create Job Posting</h2>
              <button onClick={() => setShowCreateModal(false)}><X size={24} /></button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Job Title *</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Senior Software Engineer" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Department *</label>
                  <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">-- Select a Department --</option>
                    {departments.map(dept => (
                      <option key={dept._id} value={dept.name}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location *</label>
                  <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g., San Francisco, CA" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Employment Type *</label>
                  <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Open Positions *</label>
                  <input type="number" min={1} value={form.openPositions} onChange={(e) => setForm({ ...form, openPositions: Number(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Experience Level</label>
                  <select value={form.experience.level} onChange={(e) => setForm({ ...form, experience: { ...form.experience, level: e.target.value } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="entry">Entry</option>
                    <option value="mid">Mid-Level</option>
                    <option value="senior">Senior</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Min Years</label>
                  <input type="number" min={0} value={form.experience.min} onChange={(e) => setForm({ ...form, experience: { ...form.experience, min: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Years</label>
                  <input type="number" min={0} value={form.experience.max} onChange={(e) => setForm({ ...form, experience: { ...form.experience, max: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Job Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Enter full job description..." rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              {/* Requirements */}
              <div>
                <label className="block text-sm font-medium mb-1">Requirements</label>
                <div className="flex gap-2 mb-2">
                  <input value={reqInput} onChange={(e) => setReqInput(e.target.value)} placeholder="e.g., Bachelor's degree in Computer Science" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button type="button" onClick={() => { if (reqInput.trim()) { setForm({ ...form, requirements: [...form.requirements, reqInput.trim()] }); setReqInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.requirements.map((req, i) => (
                    <span key={i} className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {req}
                      <button type="button" onClick={() => setForm({ ...form, requirements: form.requirements.filter((_, idx) => idx !== i) })} className="text-blue-600 hover:text-blue-800 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Responsibilities */}
              <div>
                <label className="block text-sm font-medium mb-1">Responsibilities</label>
                <div className="flex gap-2 mb-2">
                  <input value={respInput} onChange={(e) => setRespInput(e.target.value)} placeholder="e.g., Lead development of new features" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button type="button" onClick={() => { if (respInput.trim()) { setForm({ ...form, responsibilities: [...form.responsibilities, respInput.trim()] }); setRespInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.responsibilities.map((resp, i) => (
                    <span key={i} className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                      {resp}
                      <button type="button" onClick={() => setForm({ ...form, responsibilities: form.responsibilities.filter((_, idx) => idx !== i) })} className="text-purple-600 hover:text-purple-800 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Skills */}
              <div>
                <label className="block text-sm font-medium mb-1">Required Skills</label>
                <div className="flex gap-2 mb-2">
                  <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} placeholder="e.g., React, TypeScript, Node.js" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button type="button" onClick={() => { if (skillInput.trim()) { setForm({ ...form, skills: [...form.skills, skillInput.trim()] }); setSkillInput(''); } }} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.skills.map((skill, i) => (
                    <span key={i} className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                      {skill}
                      <button type="button" onClick={() => setForm({ ...form, skills: form.skills.filter((_, idx) => idx !== i) })} className="text-green-600 hover:text-green-800 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Salary */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Min Salary</label>
                  <input type="number" value={form.salary.min} onChange={(e) => setForm({ ...form, salary: { ...form.salary, min: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Salary</label>
                  <input type="number" value={form.salary.max} onChange={(e) => setForm({ ...form, salary: { ...form.salary, max: Number(e.target.value) } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Currency</label>
                  <select value={form.salary.currency} onChange={(e) => setForm({ ...form, salary: { ...form.salary, currency: e.target.value } })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="NGN">NGN</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="INR">INR</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleSaveJob('draft')} disabled={saving || !form.title || !form.department || !form.location} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save as Draft'}</button>
              <button onClick={() => handleSaveJob('published')} disabled={saving || !form.title || !form.department || !form.location} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">{saving ? 'Publishing...' : 'Publish'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

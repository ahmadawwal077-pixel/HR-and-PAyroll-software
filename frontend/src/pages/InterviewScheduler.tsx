import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, Users, Plus, ArrowLeft, X, Trash } from 'phosphor-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

interface Interview {
  _id: string;
  applicant: { firstName: string; lastName: string };
  job: { title: string };
  type: string;
  dateTime: string;
  duration: number;
  status: string;
  location?: string;
  meetingLink?: string;
}

export default function InterviewScheduler() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [formData, setFormData] = useState({
    applicant: '',
    job: '',
    type: 'hr',
    dateTime: '',
    duration: 60,
    location: '',
    meetingLink: '',
    interviewers: [] as string[]
  });
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchInterviews();
    fetchApplicants();
  }, []);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/recruitment/interviews', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInterviews(response.data.data);
    } catch (error) {
      console.error('Error fetching interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async () => {
    try {
      // Fetch applicants in interview or shortlisted stage
      const res = await axios.get('/api/recruitment/applicants', {
        headers: { Authorization: `Bearer ${token}` },
        params: { status: ['shortlisted', 'interview'] }
      });
      setApplicants(res.data.data || []);
    } catch (err) {
      console.error('Failed to load applicants', err);
      setApplicants([]);
    }
  };

  const handleApproveInterview = async (interviewId: string) => {
    try {
      await axios.post(`/api/recruitment/interviews/${interviewId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('Interview approved! Applicant moved to offer stage.');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchInterviews();
    } catch (err) {
      console.error('Failed to approve interview:', err);
      setErrorMessage('Error approving interview');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleRejectInterview = async (interviewId: string) => {
    try {
      await axios.post(`/api/recruitment/interviews/${interviewId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('Interview rejected! Applicant moved to rejected stage.');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchInterviews();
    } catch (err) {
      console.error('Failed to reject interview:', err);
      setErrorMessage('Error rejecting interview');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleDeleteInterview = async (interviewId: string) => {
    if (!window.confirm('Are you sure you want to delete this interview?')) return;
    try {
      await axios.delete(`/api/recruitment/interviews/${interviewId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('Interview deleted successfully.');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchInterviews();
    } catch (err) {
      console.error('Failed to delete interview:', err);
      setErrorMessage('Error deleting interview');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await axios.post('/api/recruitment/interviews', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('Interview scheduled successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      setFormData({
        applicant: '',
        job: '',
        type: 'hr',
        dateTime: '',
        duration: 60,
        location: '',
        meetingLink: '',
        interviewers: []
      });
      setShowForm(false);
      fetchInterviews();
    } catch (error: any) {
      console.error('Error scheduling interview:', error);
      const errMsg = error.response?.data?.message || 'Failed to schedule interview';
      setErrorMessage(errMsg);
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const getTypeColor = (type: string) => {
    const colors = {
      phone: 'bg-blue-100 text-blue-800',
      video: 'bg-purple-100 text-purple-800',
      technical: 'bg-orange-100 text-orange-800',
      hr: 'bg-green-100 text-green-800',
      final: 'bg-red-100 text-red-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      rescheduled: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const upcomingInterviews = interviews
    .filter(i => i.status === 'scheduled' && new Date(i.dateTime) > new Date())
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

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
              <h1 className="text-3xl font-bold text-slate-900">Interview Schedule</h1>
              <p className="text-sm text-slate-600 mt-1">Manage and track all interview sessions</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:shadow-lg transition font-medium"
          >
            <Plus size={20} /> Schedule Interview
          </button>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Alert Messages */}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex justify-between items-center">
            <span className="text-red-800 font-medium">{errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="text-red-600 hover:text-red-800">
              <X size={20} />
            </button>
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex justify-between items-center">
            <span className="text-green-800 font-medium">{successMessage}</span>
            <button onClick={() => setSuccessMessage('')} className="text-green-600 hover:text-green-800">
              <X size={20} />
            </button>
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Schedule New Interview</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Select Applicant</label>
                  <select
                    value={formData.applicant}
                    onChange={(e) => {
                      const id = e.target.value;
                      const sel = applicants.find(s => s._id === id);
                      setFormData({ ...formData, applicant: id, job: sel?.job?._id || '' });
                    }}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="">Select applicant (shortlisted/interview)</option>
                    {applicants.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.firstName} {s.lastName} — {s.job?.title || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Job Title</label>
                  <input
                    type="text"
                    value={applicants.find(s => s._id === formData.applicant)?.job?.title || ''}
                    readOnly
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-600"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Interview Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="phone">Phone</option>
                    <option value="video">Video</option>
                    <option value="technical">Technical</option>
                    <option value="hr">HR</option>
                    <option value="final">Final</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Date & Time</label>
                  <input
                    type="datetime-local"
                    value={formData.dateTime}
                    onChange={(e) => setFormData({...formData, dateTime: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                  <input
                    type="text"
                    placeholder="Location"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Meeting Link (optional)</label>
                <input
                  type="url"
                  placeholder="Meeting Link (for video interviews)"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({...formData, meetingLink: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition"
                >
                  Schedule Interview
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-slate-200 text-slate-900 py-3 rounded-lg font-semibold hover:bg-slate-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Interviews List */}
        {loading ? (
          <LoadingSpinner message="Loading interviews..." />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Upcoming Interviews</h2>
              <span className="text-sm text-slate-600">{upcomingInterviews.length} scheduled</span>
            </div>

            {upcomingInterviews.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="text-slate-400 mb-4">
                  <Calendar size={48} className="mx-auto" />
                </div>
                <p className="text-slate-500 font-medium">No upcoming interviews scheduled</p>
                <p className="text-sm text-slate-400 mt-1">Schedule your first interview to get started</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {upcomingInterviews.map(interview => (
                  <div key={interview._id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition border border-slate-200 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {interview.applicant.firstName} {interview.applicant.lastName}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">{interview.job.title}</p>
                      </div>
                      <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(interview.type)}`}>
                          {interview.type.charAt(0).toUpperCase() + interview.type.slice(1)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(interview.status)}`}>
                          {interview.status.charAt(0).toUpperCase() + interview.status.slice(1)}
                        </span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-4 gap-4 text-sm mb-6 py-4 border-y border-slate-200">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-blue-600" />
                        <span className="text-slate-700">{new Date(interview.dateTime).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-blue-600" />
                        <span className="text-slate-700">{new Date(interview.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({interview.duration} min)</span>
                      </div>
                      {interview.location && (
                        <div className="text-slate-700">📍 {interview.location}</div>
                      )}
                      {interview.meetingLink && (
                        <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium">
                          Join Meeting →
                        </a>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApproveInterview(interview._id)}
                        className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition"
                      >
                        ✓ Approve & Move to Offer
                      </button>
                      <button
                        onClick={() => handleRejectInterview(interview._id)}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition"
                      >
                        ✗ Reject
                      </button>
                      <button
                        onClick={() => handleDeleteInterview(interview._id)}
                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition flex items-center gap-2"
                        title="Delete interview"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

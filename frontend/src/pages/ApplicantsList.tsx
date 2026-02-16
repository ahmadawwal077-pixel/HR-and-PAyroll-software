import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Plus, Star, FileText } from 'phosphor-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

interface Applicant {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  rating: number;
  resume?: { url: string };
  currentPosition: string;
  experience: number;
}

interface ApplicantsListProps {
  jobId?: string;
  onBack?: () => void;
}

export default function ApplicantsList({ jobId, onBack }: ApplicantsListProps) {
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOption, setSortOption] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchApplicants();
  }, [jobId, statusFilter]);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const params = {
        ...(jobId && { job: jobId }),
        ...(statusFilter && { status: statusFilter })
      };
      const response = await axios.get('/api/recruitment/applicants', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setApplicants(response.data.data);
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    applied: 'bg-blue-100 text-blue-800',
    shortlisted: 'bg-purple-100 text-purple-800',
    interview: 'bg-orange-100 text-orange-800',
    offer: 'bg-green-100 text-green-800',
    hired: 'bg-green-200 text-green-900',
    rejected: 'bg-red-100 text-red-800'
  };

  const sortedApplicants = React.useMemo(() => {
    const arr = [...applicants];
    if (sortOption === 'rating_desc') arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortOption === 'rating_asc') arr.sort((a, b) => (a.rating || 0) - (b.rating || 0));
    if (sortOption === 'exp_desc') arr.sort((a, b) => (b.experience || 0) - (a.experience || 0));
    if (sortOption === 'exp_asc') arr.sort((a, b) => (a.experience || 0) - (b.experience || 0));
    return arr;
  }, [applicants, sortOption]);

  const handleShortlist = async (applicant: Applicant) => {
    try {
      const jobId = (applicant as any).job?._id || (applicant as any).job;
      if (!jobId) {
        alert('Job not found for applicant');
        return;
      }
      await axios.post(`/api/recruitment/pipeline/${jobId}/move`, {
        applicantId: applicant._id,
        newStage: 'shortlisted'
      }, { headers: { Authorization: `Bearer ${token}` } });
      fetchApplicants();
    } catch (err) {
      console.error('Failed to shortlist:', err);
      alert('Failed to shortlist applicant');
    }
  };

  const handleReject = async (applicant: Applicant) => {
    try {
      const jobId = (applicant as any).job?._id || (applicant as any).job;
      if (!jobId) {
        alert('Job not found for applicant');
        return;
      }
      await axios.post(`/api/recruitment/pipeline/${jobId}/move`, {
        applicantId: applicant._id,
        newStage: 'rejected'
      }, { headers: { Authorization: `Bearer ${token}` } });
      fetchApplicants();
    } catch (err) {
      console.error('Failed to reject:', err);
      alert('Failed to reject applicant');
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="p-6 flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="text-slate-600 hover:text-slate-900 transition"
              title="Go back"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Applicants</h1>
              <p className="text-sm text-slate-600 mt-1">Review and manage job applicants</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-slate-900">{sortedApplicants.length}</p>
            <p className="text-xs text-slate-600">Total applicants</p>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-slate-200">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Filter by Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
              >
                <option value="">All Status</option>
                <option value="applied">Applied</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="offer">Offer</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sort by</label>
              <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white">
                <option value="">None</option>
                <option value="rating_desc">Rating (High → Low)</option>
                <option value="rating_asc">Rating (Low → High)</option>
                <option value="exp_desc">Experience (High → Low)</option>
                <option value="exp_asc">Experience (Low → High)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSpinner message="Loading applicants..." />
        ) : sortedApplicants.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-slate-200">
            <div className="text-slate-400 mb-4">
              <FileText size={48} className="mx-auto" />
            </div>
            <p className="text-slate-500 font-medium">No applicants found</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Position</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Rating</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Experience</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sortedApplicants.map(applicant => (
                    <tr key={applicant._id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{applicant.firstName} {applicant.lastName}</p>
                        <p className="text-xs text-slate-600 mt-1">{applicant.phone}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{applicant.email}</td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{applicant.currentPosition || '—'}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star
                              key={star}
                              size={16}
                              className={star <= applicant.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[applicant.status as keyof typeof statusColors] || 'bg-slate-100 text-slate-900'}`}>
                          {applicant.status.charAt(0).toUpperCase() + applicant.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{applicant.experience || 0} years</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleShortlist(applicant)}
                            disabled={applicant.status === 'shortlisted' || applicant.status === 'interview' || applicant.status === 'offer' || applicant.status === 'hired'}
                            className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded text-sm font-medium hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Shortlist
                          </button>
                          <button
                            onClick={() => handleReject(applicant)}
                            disabled={applicant.status === 'rejected'}
                            className="px-3 py-1.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded text-sm font-medium hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

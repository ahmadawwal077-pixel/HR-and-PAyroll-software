import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Star, CaretUp, CaretDown } from 'phosphor-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useParams, useNavigate } from 'react-router-dom';

interface Applicant {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  rating?: number;
  experience?: number;
  currentPosition?: string;
  stage: string;
}

interface SortConfig {
  key: 'name' | 'email' | 'rating' | 'experience' | 'stage';
  direction: 'asc' | 'desc';
}

export default function PipelineStageApplicants() {
  const navigate = useNavigate();
  const { jobId, stage } = useParams<{ jobId: string; stage: string }>();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'asc' });
  const [jobTitle, setJobTitle] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchApplicantsInStage();
  }, [jobId, stage]);

  const fetchApplicantsInStage = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/recruitment/pipeline/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const pipeline = response.data.data;
      setJobTitle(pipeline.job?.title || 'Job Pipeline');

      const filtered = pipeline.applicants?.filter((a: any) => a.stage === stage) || [];
      setApplicants(filtered.map((item: any) => ({
        _id: item.applicant._id,
        firstName: item.applicant.firstName,
        lastName: item.applicant.lastName,
        email: item.applicant.email,
        phone: item.applicant.phone,
        rating: item.applicant.rating,
        experience: item.applicant.experience,
        currentPosition: item.applicant.currentPosition,
        stage: item.stage
      })));
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: SortConfig['key']) => {
    let direction: SortConfig['direction'] = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedApplicants = React.useMemo(() => {
    const sorted = [...applicants].sort((a, b) => {
      let aVal: any, bVal: any;

      switch (sortConfig.key) {
        case 'name':
          aVal = `${a.firstName} ${a.lastName}`;
          bVal = `${b.firstName} ${b.lastName}`;
          break;
        case 'email':
          aVal = a.email;
          bVal = b.email;
          break;
        case 'rating':
          aVal = a.rating || 0;
          bVal = b.rating || 0;
          break;
        case 'experience':
          aVal = a.experience || 0;
          bVal = b.experience || 0;
          break;
        case 'stage':
          aVal = a.stage;
          bVal = b.stage;
          break;
        default:
          return 0;
      }

      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return sorted;
  }, [applicants, sortConfig]);

  const getStageBadgeColor = (stage: string) => {
    const colors: Record<string, string> = {
      applied: 'bg-blue-100 text-blue-800',
      shortlisted: 'bg-purple-100 text-purple-800',
      interview: 'bg-orange-100 text-orange-800',
      offer: 'bg-green-100 text-green-800',
      hired: 'bg-emerald-100 text-emerald-900',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[stage] || 'bg-slate-100 text-slate-800';
  };

  const SortIcon = ({ columnKey }: { columnKey: SortConfig['key'] }) => {
    if (sortConfig.key !== columnKey) {
      return <div className="w-4 h-4" />;
    }
    return sortConfig.direction === 'asc' 
      ? <CaretUp size={16} className="text-blue-600" />
      : <CaretDown size={16} className="text-blue-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="p-6 flex justify-between items-center max-w-full">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="text-slate-600 hover:text-slate-900 transition"
              title="Go back"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{jobTitle}</h1>
              <p className="text-sm text-slate-600 mt-1">
                {stage ? stage.charAt(0).toUpperCase() + stage.slice(1) : 'Pipeline'} Applicants
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-slate-900">{sortedApplicants.length}</p>
            <p className="text-xs text-slate-600">Applicants</p>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {loading ? (
          <LoadingSpinner message="Loading applicants..." />
        ) : sortedApplicants.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-slate-200">
            <div className="text-slate-400 mb-4 text-4xl">📭</div>
            <p className="text-slate-500 font-medium">No applicants in this stage</p>
            <p className="text-sm text-slate-400 mt-1">Applicants will appear here as they progress through the pipeline</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <button
                        onClick={() => handleSort('name')}
                        className="flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-600 transition"
                      >
                        Name
                        <SortIcon columnKey="name" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-left">
                      <button
                        onClick={() => handleSort('email')}
                        className="flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-600 transition"
                      >
                        Email
                        <SortIcon columnKey="email" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-left">
                      <button
                        onClick={() => handleSort('experience')}
                        className="flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-600 transition"
                      >
                        Experience
                        <SortIcon columnKey="experience" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-left">
                      <button
                        onClick={() => handleSort('rating')}
                        className="flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-600 transition"
                      >
                        Rating
                        <SortIcon columnKey="rating" />
                      </button>
                    </th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-900">Position</th>
                    <th className="px-6 py-4 text-left font-semibold text-slate-900">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {sortedApplicants.map((applicant) => (
                    <tr key={applicant._id} className="hover:bg-slate-50 transition cursor-pointer">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {applicant.firstName} {applicant.lastName}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{applicant.email}</td>
                      <td className="px-6 py-4 text-slate-700 text-sm">
                        {applicant.experience || '—'} years
                      </td>
                      <td className="px-6 py-4">
                        {applicant.rating ? (
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                size={16}
                                className={star <= applicant.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}
                              />
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-sm">Not rated</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">
                        {applicant.currentPosition || '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{applicant.phone || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Statistics Footer */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-t border-slate-200 p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Total Applicants</p>
                  <p className="text-2xl font-bold text-slate-900">{sortedApplicants.length}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Avg Experience</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {sortedApplicants.length > 0
                      ? (sortedApplicants.reduce((sum, a) => sum + (a.experience || 0), 0) / sortedApplicants.length).toFixed(1)
                      : 0}
                    {' '}yrs
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Avg Rating</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {sortedApplicants.length > 0
                      ? (sortedApplicants.reduce((sum, a) => sum + (a.rating || 0), 0) / sortedApplicants.length).toFixed(1)
                      : 0}
                    {' '}⭐
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-600 mb-1">Stage</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStageBadgeColor(stage || '')}`}>
                    {stage ? stage.charAt(0).toUpperCase() + stage.slice(1) : 'Unknown'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DotsThreeVertical, Trash, X, Star, ArrowLeft } from 'phosphor-react';
import { useParams, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

interface KanbanColumn {
  stage: string;
  title: string;
  applicants: any[];
  count: number;
}

export default function KanbanBoard() {
  const navigate = useNavigate()
  const params = useParams()
  const jobId = params.jobId as string
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedApplicant, setDraggedApplicant] = useState<any | null>(null);
  const [jobTitle, setJobTitle] = useState<string>('');
  const token = localStorage.getItem('token');

  // Modal states
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [offerForm, setOfferForm] = useState({
    salary: '',
    benefits: '',
    startDate: '',
    employmentType: 'full-time'
  });

  const stages = ['applied', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'];

  useEffect(() => {
    fetchPipeline();
  }, [jobId]);

  const fetchPipeline = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/recruitment/pipeline/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const pipeline = response.data.data;
      setJobTitle(pipeline.job?.title || 'Job Pipeline');
      
      const newColumns = stages.map(stage => ({
        stage,
        title: stage.charAt(0).toUpperCase() + stage.slice(1),
        applicants: pipeline.applicants?.filter((a: any) => a.stage === stage) || [],
        count: Object.keys(pipeline).find(k => k.includes(stage))
          ? pipeline[`${stage}Count`] || 0
          : 0
      }));
      
      setColumns(newColumns);
    } catch (error) {
      console.error('Error fetching pipeline:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplicantClick = (applicant: any, stage: string) => {
    setSelectedApplicant(applicant);
    setSelectedStage(stage);
    setRating(applicant.applicant.rating || 0);
    setOfferForm({ salary: '', benefits: '', startDate: '', employmentType: 'full-time' });
  };

  const handleRating = async (newRating: number) => {
    setRating(newRating);
    try {
      await axios.put(
        `/api/recruitment/applicants/${selectedApplicant.applicant._id}/rating`,
        { rating: newRating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      selectedApplicant.applicant.rating = newRating;
    } catch (err) {
      console.error('Failed to update rating:', err);
    }
  };

  const handleCreateOffer = async () => {
    try {
      const benefitsArray = offerForm.benefits
        .split(',')
        .map(b => b.trim())
        .filter(b => b);

      const res = await axios.post(
        '/api/recruitment/offers',
        {
          applicant: selectedApplicant.applicant._id,
          job: jobId,
          salary: parseFloat(offerForm.salary),
          benefits: benefitsArray,
          startDate: offerForm.startDate,
          employmentType: offerForm.employmentType
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const offerId = res.data.data._id;
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 7);

      await axios.post(
        `/api/recruitment/offers/${offerId}/send`,
        { expiryDate: expiryDate.toISOString() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Offer created and sent successfully!');
      setSelectedApplicant(null);
      setSelectedStage(null);
      fetchPipeline();
    } catch (err) {
      console.error('Failed to create offer:', err);
      alert('Error creating offer');
    }
  };

  const handleDragStart = (e: React.DragEvent, applicant: any) => {
    setDraggedApplicant(applicant);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    if (!draggedApplicant) return;

    try {
      await axios.post(
        `/api/recruitment/pipeline/${jobId}/move`,
        {
          applicantId: draggedApplicant.applicant._id,
          newStage: targetStage
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchPipeline();
      setDraggedApplicant(null);
    } catch (error) {
      console.error('Error moving applicant:', error);
    }
  };

  const getStageColor = (stage: string) => {
    const colors = {
      applied: 'bg-blue-50 border-blue-200',
      shortlisted: 'bg-purple-50 border-purple-200',
      interview: 'bg-orange-50 border-orange-200',
      offer: 'bg-green-50 border-green-200',
      hired: 'bg-emerald-50 border-emerald-200',
      rejected: 'bg-red-50 border-red-200'
    };
    return colors[stage as keyof typeof colors] || 'bg-slate-50 border-slate-200';
  };

  const getBadgeColor = (stage: string) => {
    const colors = {
      applied: 'bg-blue-100 text-blue-800',
      shortlisted: 'bg-purple-100 text-purple-800',
      interview: 'bg-orange-100 text-orange-800',
      offer: 'bg-green-100 text-green-800',
      hired: 'bg-emerald-100 text-emerald-900',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[stage as keyof typeof colors] || 'bg-slate-100 text-slate-800';
  };

  const getTotalApplicants = () => columns.reduce((sum, col) => sum + col.applicants.length, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <LoadingSpinner fullPage message="Loading pipeline..." />
      </div>
    );
  }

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
              <p className="text-sm text-slate-600 mt-1">Manage candidates through the pipeline</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-slate-900">{getTotalApplicants()}</p>
            <p className="text-xs text-slate-600">Total applicants</p>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="p-6">
        <div className="overflow-x-auto pb-6">
          <div className="flex gap-6" style={{ minWidth: 'max-content' }}>
            {columns.map(column => (
              <div
                key={column.stage}
                className={`flex-shrink-0 w-96 rounded-lg border-2 ${getStageColor(column.stage)} flex flex-col shadow-sm`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.stage)}
              >
                {/* Column Header */}
                <div 
                  onClick={() => navigate(`/recruitment/pipeline/${jobId}/stage/${column.stage}`)}
                  className="p-5 border-b font-semibold sticky top-0 bg-white/80 backdrop-blur hover:bg-blue-50/80 cursor-pointer transition duration-200 group"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900 font-bold group-hover:text-blue-700 transition">{column.title}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getBadgeColor(column.stage)}`}>
                      {column.applicants.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 opacity-0 group-hover:opacity-100 transition">Click to view all applicants →</p>
                </div>

                {/* Cards */}
                <div className="p-4 flex-1 space-y-3 overflow-y-auto max-h-[calc(100vh-250px)]">
                  {column.applicants.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-sm">
                      <div className="text-2xl mb-2">—</div>
                      <p>No applicants</p>
                    </div>
                  ) : (
                    column.applicants.map((item: any) => (
                      <div
                        key={item.applicant._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item)}
                        onClick={() => handleApplicantClick(item, column.stage)}
                        className="bg-white rounded-lg shadow-sm hover:shadow-md p-4 cursor-move transition hover:ring-2 hover:ring-blue-500 border border-slate-200"
                      >
                        <div className="flex gap-2 items-start">
                          <div className="text-slate-400 mt-0.5 flex-shrink-0">
                            <DotsThreeVertical size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-slate-900 truncate">
                              {item.applicant.firstName} {item.applicant.lastName}
                            </p>
                            <p className="text-xs text-slate-600 truncate">{item.applicant.email}</p>
                            {item.applicant.rating > 0 && (
                              <div className="flex gap-0.5 mt-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <Star
                                    key={star}
                                    size={12}
                                    className={star <= item.applicant.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}
                                  />
                                ))}
                              </div>
                            )}
                            {item.notes && (
                              <p className="text-xs text-slate-500 mt-2 line-clamp-2 italic">{item.notes}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rating Modal - For Interview Stage */}
      {selectedApplicant && selectedStage === 'interview' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Rate Applicant
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {selectedApplicant.applicant.firstName} {selectedApplicant.applicant.lastName}
                </p>
              </div>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-8 p-6 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-700 mb-4">Performance Rating</p>
              <div className="flex gap-3 justify-center">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => handleRating(star)}
                    className="transition transform hover:scale-110"
                  >
                    <Star
                      size={40}
                      className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSelectedApplicant(null)}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Create Offer Modal - For Offer Stage */}
      {selectedApplicant && selectedStage === 'offer' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Create Job Offer</h2>
                <p className="text-sm text-slate-600 mt-1">
                  {selectedApplicant.applicant.firstName} {selectedApplicant.applicant.lastName}
                </p>
              </div>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Salary</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={offerForm.salary}
                  onChange={(e) => setOfferForm({...offerForm, salary: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Benefits</label>
                <input
                  type="text"
                  placeholder="Health Insurance, 401k, ..."
                  value={offerForm.benefits}
                  onChange={(e) => setOfferForm({...offerForm, benefits: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={offerForm.startDate}
                  onChange={(e) => setOfferForm({...offerForm, startDate: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Employment Type</label>
                <select
                  value={offerForm.employmentType}
                  onChange={(e) => setOfferForm({...offerForm, employmentType: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateOffer}
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition"
                >
                  Create & Send Offer
                </button>
                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="flex-1 bg-slate-200 text-slate-900 py-3 rounded-lg font-semibold hover:bg-slate-300 transition"
                >
                  Cancel
                </button>
              </div>

              <p className="text-xs text-slate-500 text-center pt-2">
                ✓ Offer will expire in 7 days from creation
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

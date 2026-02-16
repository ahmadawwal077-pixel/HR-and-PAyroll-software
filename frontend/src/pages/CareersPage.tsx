import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Briefcase, Clock, PaperPlaneRight } from 'phosphor-react';

interface Job {
  _id: string;
  title: string;
  department?: { name: string };
  location: string;
  employmentType: string;
  description: string;
  requirements: string[];
  salary?: { min: number; max: number; currency: string };
  postedDate: string;
}

export default function CareersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    currentPosition: '',
    experience: 0,
    skills: '',
    coverLetter: ''
  });

  useEffect(() => {
    fetchPublicJobs();
  }, []);

  const fetchPublicJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/recruitment/public/jobs');
      setJobs(response.data.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'experience' ? parseInt(value) : value
    }));
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/recruitment/applicants', {
        ...formData,
        job: selectedJob?._id,
        skills: formData.skills.split(',').map(s => s.trim()),
        source: 'company-site'
      });
      alert('Application submitted successfully!');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: '',
        currentPosition: '',
        experience: 0,
        skills: '',
        coverLetter: ''
      });
      setShowApplicationForm(false);
      setSelectedJob(null);
    } catch (error) {
      console.error('Error submitting application:', error);
      alert('Error submitting application. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Join Our Team</h1>
          <p className="text-xl text-blue-100">Build your career with us</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold mb-6">Open Positions</h2>
            {loading ? (
              <div className="text-center py-10">Loading...</div>
            ) : (
              <div className="space-y-3">
                {jobs.map(job => (
                  <button
                    key={job._id}
                    onClick={() => {
                      setSelectedJob(job);
                      setShowApplicationForm(false);
                    }}
                    className={`w-full text-left p-4 rounded-lg transition ${
                      selectedJob?._id === job._id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-semibold">{job.title}</p>
                    <p className="text-sm opacity-75">{job.location}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Job Details & Application */}
          <div className="md:col-span-2">
            {selectedJob ? (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-3xl font-bold mb-2">{selectedJob.title}</h3>
                <div className="flex flex-wrap gap-4 mb-6 text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin size={20} /> {selectedJob.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase size={20} /> {selectedJob.employmentType}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={20} /> Posted {new Date(selectedJob.postedDate).toLocaleDateString()}
                  </div>
                </div>

                {!showApplicationForm ? (
                  <>
                    <div className="mb-6">
                      <h4 className="text-xl font-semibold mb-3">About the Role</h4>
                      <p className="text-gray-700 whitespace-pre-line">{selectedJob.description}</p>
                    </div>

                    {selectedJob.requirements && (
                      <div className="mb-6">
                        <h4 className="text-xl font-semibold mb-3">Requirements</h4>
                        <ul className="list-disc list-inside space-y-1 text-gray-700">
                          {selectedJob.requirements.map((req, idx) => (
                            <li key={idx}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedJob.salary && (
                      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                        <p className="text-gray-600">
                          Salary: {selectedJob.salary.currency} {selectedJob.salary.min.toLocaleString()} - {selectedJob.salary.max.toLocaleString()}
                        </p>
                      </div>
                    )}

                    <button
                      onClick={() => setShowApplicationForm(true)}
                      className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2"
                    >
                      <PaperPlaneRight size={20} /> Apply Now
                    </button>
                  </>
                ) : (
                  <form onSubmit={handleSubmitApplication} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="firstName"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        name="lastName"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="location"
                      placeholder="Location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="currentPosition"
                      placeholder="Current Position"
                      value={formData.currentPosition}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      name="experience"
                      placeholder="Years of Experience"
                      value={formData.experience}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="skills"
                      placeholder="Skills (comma-separated)"
                      value={formData.skills}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <textarea
                      name="coverLetter"
                      placeholder="Cover Letter"
                      value={formData.coverLetter}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700"
                      >
                        Submit Application
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowApplicationForm(false)}
                        className="flex-1 bg-gray-300 text-gray-900 py-2 rounded-lg font-semibold hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center text-gray-500">
                Select a job to view details and apply
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

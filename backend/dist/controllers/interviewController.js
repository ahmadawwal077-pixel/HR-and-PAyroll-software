"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteInterview = exports.rejectInterview = exports.approveInterview = exports.getCalendar = exports.getApplicantInterviews = exports.submitFeedback = exports.cancelInterview = exports.updateInterview = exports.getInterviewById = exports.getInterviews = exports.scheduleInterview = void 0;
const Interview_1 = __importDefault(require("../models/Interview"));
const Applicant_1 = __importDefault(require("../models/Applicant"));
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const scheduleInterview = async (req, res) => {
    try {
        const { applicant, job, type, interviewers, dateTime, duration, location, meetingLink } = req.body;
        const company = req.user.company;
        const scheduledBy = req.user._id;
        // Check if interview already exists for this applicant
        const existingInterview = await Interview_1.default.findOne({
            applicant,
            company,
            status: { $in: ['scheduled', 'completed'] }
        });
        if (existingInterview) {
            return res.status(400).json({
                success: false,
                message: 'This user has already been scheduled for an interview.'
            });
        }
        const interview = new Interview_1.default({
            applicant,
            job,
            type,
            scheduledBy,
            interviewers,
            dateTime,
            duration: duration || 60,
            location,
            meetingLink,
            status: 'scheduled',
            company
        });
        await interview.save();
        await interview.populate(['applicant', 'job', 'scheduledBy', 'interviewers']);
        // Update applicant status to interview
        await Applicant_1.default.findByIdAndUpdate(applicant, { status: 'interview' });
        // Update pipeline
        await Pipeline_1.default.findOneAndUpdate({ job }, {
            $pull: { 'applicants': { applicant } },
            $push: { 'applicants': { applicant, stage: 'interview', movedAt: new Date() } }
        });
        res.status(201).json({ success: true, data: interview });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.scheduleInterview = scheduleInterview;
const getInterviews = async (req, res) => {
    try {
        const company = req.user.company;
        const { status, applicant, job } = req.query;
        let query = { company };
        if (status)
            query.status = status;
        if (applicant)
            query.applicant = applicant;
        if (job)
            query.job = job;
        const interviews = await Interview_1.default.find(query)
            .populate('applicant', 'firstName lastName email')
            .populate('job', 'title')
            .populate('scheduledBy', 'firstName lastName')
            .populate('interviewers', 'firstName lastName email')
            .sort({ dateTime: 1 });
        res.status(200).json({ success: true, data: interviews });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getInterviews = getInterviews;
const getInterviewById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOne({ _id: id, company })
            .populate('applicant')
            .populate('job')
            .populate('scheduledBy', 'firstName lastName')
            .populate('interviewers', 'firstName lastName email');
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        res.status(200).json({ success: true, data: interview });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getInterviewById = getInterviewById;
const updateInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOneAndUpdate({ _id: id, company }, { ...req.body, updatedAt: new Date() }, { new: true }).populate('applicant').populate('job').populate('interviewers', 'firstName lastName email');
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        res.status(200).json({ success: true, data: interview });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateInterview = updateInterview;
const cancelInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOneAndUpdate({ _id: id, company }, { status: 'cancelled' }, { new: true });
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        res.status(200).json({ success: true, data: interview });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.cancelInterview = cancelInterview;
const submitFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, strengths, weaknesses, notes, recommendation } = req.body;
        const company = req.user.company;
        const interviewer = req.user._id;
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
        }
        const interview = await Interview_1.default.findOneAndUpdate({ _id: id, company }, {
            $push: {
                feedback: {
                    interviewer,
                    rating,
                    strengths,
                    weaknesses,
                    notes,
                    recommendation,
                    submittedAt: new Date()
                }
            },
            status: 'completed'
        }, { new: true }).populate('feedback.interviewer', 'firstName lastName');
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        res.status(200).json({ success: true, data: interview });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.submitFeedback = submitFeedback;
const getApplicantInterviews = async (req, res) => {
    try {
        const { applicantId } = req.params;
        const company = req.user.company;
        const interviews = await Interview_1.default.find({ applicant: applicantId, company })
            .populate('job', 'title')
            .populate('interviewers', 'firstName lastName')
            .sort({ dateTime: -1 });
        res.status(200).json({ success: true, data: interviews });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getApplicantInterviews = getApplicantInterviews;
const getCalendar = async (req, res) => {
    try {
        const company = req.user.company;
        const { startDate, endDate } = req.query;
        let query = { company, status: { $in: ['scheduled', 'completed'] } };
        if (startDate && endDate) {
            query.dateTime = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }
        const interviews = await Interview_1.default.find(query)
            .populate('applicant', 'firstName lastName')
            .populate('job', 'title')
            .populate('interviewers', 'firstName lastName')
            .sort({ dateTime: 1 });
        res.status(200).json({ success: true, data: interviews });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getCalendar = getCalendar;
const approveInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOne({ _id: id, company });
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        const applicantId = interview.applicant;
        const jobId = interview.job;
        // Update applicant status to offer
        await Applicant_1.default.findByIdAndUpdate(applicantId, { status: 'offer' });
        // Update pipeline: first pull old entry, then push new one
        await Pipeline_1.default.updateOne({ job: jobId }, { $pull: { applicants: { applicant: applicantId } } });
        await Pipeline_1.default.updateOne({ job: jobId }, {
            $push: { applicants: { applicant: applicantId, stage: 'offer', movedAt: new Date() } },
            $inc: { offerCount: 1, interviewCount: -1 }
        });
        // Mark interview as completed
        interview.status = 'completed';
        await interview.save();
        await interview.populate('applicant', 'firstName lastName');
        await interview.populate('job', 'title');
        res.status(200).json({ success: true, data: interview, message: 'Applicant approved and moved to offer stage' });
    }
    catch (error) {
        console.error('Approve interview error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.approveInterview = approveInterview;
const rejectInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOne({ _id: id, company });
        if (!interview)
            return res.status(404).json({ success: false, message: 'Interview not found' });
        const applicantId = interview.applicant;
        const jobId = interview.job;
        // Update applicant status to rejected
        await Applicant_1.default.findByIdAndUpdate(applicantId, { status: 'rejected' });
        // Update pipeline: first pull old entry, then push new one
        await Pipeline_1.default.updateOne({ job: jobId }, { $pull: { applicants: { applicant: applicantId } } });
        await Pipeline_1.default.updateOne({ job: jobId }, {
            $push: { applicants: { applicant: applicantId, stage: 'rejected', movedAt: new Date() } },
            $inc: { rejectedCount: 1, interviewCount: -1 }
        });
        // Mark interview as completed
        interview.status = 'completed';
        await interview.save();
        await interview.populate('applicant', 'firstName lastName');
        await interview.populate('job', 'title');
        res.status(200).json({ success: true, data: interview, message: 'Applicant rejected and moved to rejected stage' });
    }
    catch (error) {
        console.error('Reject interview error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.rejectInterview = rejectInterview;
const deleteInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const interview = await Interview_1.default.findOne({ _id: id, company });
        if (!interview) {
            return res.status(404).json({ success: false, message: 'Interview not found' });
        }
        const applicantId = interview.applicant;
        const jobId = interview.job;
        // Delete the interview
        await Interview_1.default.findByIdAndDelete(id);
        // Update pipeline to remove the applicant from interview stage if interview was scheduled
        if (interview.status === 'scheduled') {
            await Pipeline_1.default.updateOne({ job: jobId }, { $pull: { applicants: { applicant: applicantId } } });
            // Revert applicant status back to shortlisted
            await Applicant_1.default.findByIdAndUpdate(applicantId, { status: 'shortlisted' });
        }
        res.status(200).json({ success: true, message: 'Interview deleted successfully' });
    }
    catch (error) {
        console.error('Delete interview error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteInterview = deleteInterview;

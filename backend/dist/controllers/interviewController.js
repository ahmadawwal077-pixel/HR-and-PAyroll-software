"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCalendar = exports.getApplicantInterviews = exports.submitFeedback = exports.cancelInterview = exports.updateInterview = exports.getInterviewById = exports.getInterviews = exports.scheduleInterview = void 0;
const Interview_1 = __importDefault(require("../models/Interview"));
const Applicant_1 = __importDefault(require("../models/Applicant"));
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const scheduleInterview = async (req, res) => {
    try {
        const { applicant, job, type, interviewers, dateTime, duration, location, meetingLink } = req.body;
        const company = req.user.company;
        const scheduledBy = req.user._id;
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

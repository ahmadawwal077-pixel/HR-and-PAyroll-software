"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchApplicants = exports.addNote = exports.deleteApplicant = exports.updateApplicantRating = exports.updateApplicantStatus = exports.updateApplicant = exports.getApplicantById = exports.getApplicants = exports.createApplicant = void 0;
const Applicant_1 = __importDefault(require("../models/Applicant"));
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const Job_1 = __importDefault(require("../models/Job"));
const createApplicant = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, location, resume, coverLetter, portfolio, linkedin, github, experience, currentCompany, currentPosition, education, skills, source, referredBy, job } = req.body;
        // For public applications, get company from job
        let company = req.user?.company;
        if (!company && job) {
            const jobDoc = await Job_1.default.findById(job);
            company = jobDoc?.company;
        }
        const applicant = new Applicant_1.default({
            firstName,
            lastName,
            email,
            phone,
            location,
            resume,
            coverLetter,
            portfolio,
            linkedin,
            github,
            experience,
            currentCompany,
            currentPosition,
            education,
            skills,
            source: source || 'company-site',
            referredBy,
            job,
            company,
            status: 'applied'
        });
        await applicant.save();
        // Add to pipeline
        if (job) {
            await Pipeline_1.default.findOneAndUpdate({ job }, {
                $push: { applicants: { applicant: applicant._id, stage: 'applied' } },
                $inc: { totalApplicants: 1, appliedCount: 1 }
            });
        }
        res.status(201).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createApplicant = createApplicant;
const getApplicants = async (req, res) => {
    try {
        const company = req.user.company;
        const { job, status, rating } = req.query;
        let query = { company };
        if (job)
            query.job = job;
        if (status)
            query.status = status;
        if (rating)
            query.rating = { $gte: parseInt(rating) };
        const applicants = await Applicant_1.default.find(query)
            .populate('job', 'title')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: applicants });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getApplicants = getApplicants;
const getApplicantById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const applicant = await Applicant_1.default.findOne({ _id: id, company })
            .populate('job');
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getApplicantById = getApplicantById;
const updateApplicant = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const applicant = await Applicant_1.default.findOneAndUpdate({ _id: id, company }, { ...req.body, updatedAt: new Date() }, { new: true });
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateApplicant = updateApplicant;
const updateApplicantStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const company = req.user.company;
        const applicant = await Applicant_1.default.findOneAndUpdate({ _id: id, company }, { status, updatedAt: new Date() }, { new: true });
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateApplicantStatus = updateApplicantStatus;
const updateApplicantRating = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating } = req.body;
        const company = req.user.company;
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
        }
        const applicant = await Applicant_1.default.findOneAndUpdate({ _id: id, company }, { rating, updatedAt: new Date() }, { new: true });
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateApplicantRating = updateApplicantRating;
const deleteApplicant = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const applicant = await Applicant_1.default.findOneAndDelete({ _id: id, company });
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, message: 'Applicant deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteApplicant = deleteApplicant;
const addNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const company = req.user.company;
        const userId = req.user._id;
        const applicant = await Applicant_1.default.findOneAndUpdate({ _id: id, company }, {
            $push: {
                notes: {
                    content,
                    createdBy: userId,
                    createdAt: new Date()
                }
            }
        }, { new: true });
        if (!applicant)
            return res.status(404).json({ success: false, message: 'Applicant not found' });
        res.status(200).json({ success: true, data: applicant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.addNote = addNote;
const searchApplicants = async (req, res) => {
    try {
        const company = req.user.company;
        const { query } = req.query;
        const applicants = await Applicant_1.default.find({
            company,
            $or: [
                { firstName: { $regex: query, $options: 'i' } },
                { lastName: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } },
                { skills: { $regex: query, $options: 'i' } }
            ]
        }).limit(20);
        res.status(200).json({ success: true, data: applicants });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.searchApplicants = searchApplicants;

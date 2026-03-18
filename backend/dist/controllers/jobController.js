"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicJobs = exports.getJobApplicants = exports.closeJob = exports.publishJob = exports.deleteJob = exports.updateJob = exports.getJobById = exports.getJobs = exports.createJob = void 0;
const Job_1 = __importDefault(require("../models/Job"));
const Applicant_1 = __importDefault(require("../models/Applicant"));
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const Department_1 = __importDefault(require("../models/Department"));
const createJob = async (req, res) => {
    try {
        const { title, department, location, employmentType, experience, description, requirements, responsibilities, skills, salary, openPositions, isTemplate, templateName, status } = req.body;
        const company = req.user.company;
        const createdBy = req.user._id;
        // Handle department lookup or creation
        let departmentId = department;
        if (typeof department === 'string') {
            // If department is a string name, find or create it
            let dept = await Department_1.default.findOne({ name: department, company });
            if (!dept) {
                dept = await Department_1.default.create({ name: department, company });
            }
            departmentId = dept._id;
        }
        const job = new Job_1.default({
            title,
            department: departmentId,
            location,
            employmentType,
            experience: experience || { level: 'entry', min: 0, max: 2 },
            description,
            requirements: Array.isArray(requirements) ? requirements : [],
            responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
            skills: Array.isArray(skills) ? skills : [],
            salary: salary && typeof salary === 'object' ? salary : { min: 0, max: 0, currency: 'USD', isVisible: false },
            status: status === 'published' ? 'published' : 'draft',
            postedDate: new Date(),
            openPositions: openPositions || 1,
            hiringManager: createdBy,
            company,
            createdBy,
            isTemplate,
            templateName
        });
        await job.save();
        // Create pipeline for this job
        await Pipeline_1.default.create({
            job: job._id,
            company
        });
        res.status(201).json({ success: true, data: job });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createJob = createJob;
const getJobs = async (req, res) => {
    try {
        const company = req.user.company;
        const { status, department } = req.query;
        let query = { company };
        if (status)
            query.status = status;
        if (department)
            query.department = department;
        const jobs = await Job_1.default.find(query)
            .populate('department', 'name')
            .populate('hiringManager', 'firstName lastName email')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: jobs });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getJobs = getJobs;
const getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const job = await Job_1.default.findOne({ _id: id, company })
            .populate('department')
            .populate('hiringManager', 'firstName lastName email');
        if (!job)
            return res.status(404).json({ success: false, message: 'Job not found' });
        res.status(200).json({ success: true, data: job });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getJobById = getJobById;
const updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const job = await Job_1.default.findOneAndUpdate({ _id: id, company }, { ...req.body, updatedAt: new Date() }, { new: true });
        if (!job)
            return res.status(404).json({ success: false, message: 'Job not found' });
        res.status(200).json({ success: true, data: job });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateJob = updateJob;
const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const job = await Job_1.default.findOneAndDelete({ _id: id, company });
        if (!job)
            return res.status(404).json({ success: false, message: 'Job not found' });
        // Delete associated pipeline, applicants, and interviews
        await Pipeline_1.default.deleteOne({ job: id });
        await Applicant_1.default.deleteMany({ job: id });
        res.status(200).json({ success: true, message: 'Job deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteJob = deleteJob;
const publishJob = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const job = await Job_1.default.findOneAndUpdate({ _id: id, company }, { status: 'published', postedDate: new Date() }, { new: true });
        if (!job)
            return res.status(404).json({ success: false, message: 'Job not found' });
        res.status(200).json({ success: true, data: job });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.publishJob = publishJob;
const closeJob = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const job = await Job_1.default.findOneAndUpdate({ _id: id, company }, { status: 'closed', closingDate: new Date() }, { new: true });
        if (!job)
            return res.status(404).json({ success: false, message: 'Job not found' });
        res.status(200).json({ success: true, data: job });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.closeJob = closeJob;
const getJobApplicants = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const applicants = await Applicant_1.default.find({ job: id, company })
            .populate('job', 'title')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: applicants });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getJobApplicants = getJobApplicants;
const getPublicJobs = async (req, res) => {
    try {
        const { department } = req.query;
        let query = { status: 'published' };
        if (department)
            query.department = department;
        const jobs = await Job_1.default.find(query)
            .populate('department', 'name')
            .select('-createdBy -isTemplate')
            .sort({ postedDate: -1 });
        res.status(200).json({ success: true, data: jobs });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getPublicJobs = getPublicJobs;

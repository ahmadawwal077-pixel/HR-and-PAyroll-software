"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPipelineStats = exports.refreshPipelineCounts = exports.moveApplicantInPipeline = exports.getAllPipelines = exports.getPipelineByJob = void 0;
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const Applicant_1 = __importDefault(require("../models/Applicant"));
const getPipelineByJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const company = req.user.company;
        const pipeline = await Pipeline_1.default.findOne({ job: jobId, company })
            .populate({
            path: 'applicants.applicant',
            select: 'firstName lastName email rating status resume'
        })
            .populate('job', 'title');
        if (!pipeline)
            return res.status(404).json({ success: false, message: 'Pipeline not found' });
        res.status(200).json({ success: true, data: pipeline });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getPipelineByJob = getPipelineByJob;
const getAllPipelines = async (req, res) => {
    try {
        const company = req.user.company;
        const pipelines = await Pipeline_1.default.find({ company })
            .populate('job', 'title department')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: pipelines });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getAllPipelines = getAllPipelines;
const moveApplicantInPipeline = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { applicantId, newStage, notes, nextAction } = req.body;
        const company = req.user.company;
        const pipeline = await Pipeline_1.default.findOne({ job: jobId, company });
        if (!pipeline)
            return res.status(404).json({ success: false, message: 'Pipeline not found' });
        // Get the old stage
        const applicantEntry = pipeline.applicants.find((app) => app.applicant.toString() === applicantId);
        if (!applicantEntry) {
            return res.status(404).json({ success: false, message: 'Applicant not in pipeline' });
        }
        const oldStage = applicantEntry.stage;
        // Remove from old stage count
        switch (oldStage) {
            case 'applied':
                pipeline.appliedCount = Math.max(0, pipeline.appliedCount - 1);
                break;
            case 'screened':
                pipeline.screenedCount = Math.max(0, pipeline.screenedCount - 1);
                break;
            case 'shortlisted':
                pipeline.shortlistedCount = Math.max(0, pipeline.shortlistedCount - 1);
                break;
            case 'interview':
                pipeline.interviewCount = Math.max(0, pipeline.interviewCount - 1);
                break;
            case 'offer':
                pipeline.offerCount = Math.max(0, pipeline.offerCount - 1);
                break;
            case 'hired':
                pipeline.hiredCount = Math.max(0, pipeline.hiredCount - 1);
                break;
            case 'rejected':
                pipeline.rejectedCount = Math.max(0, pipeline.rejectedCount - 1);
                break;
        }
        // Add to new stage count
        switch (newStage) {
            case 'applied':
                pipeline.appliedCount++;
                break;
            case 'screened':
                pipeline.screenedCount++;
                break;
            case 'shortlisted':
                pipeline.shortlistedCount++;
                break;
            case 'interview':
                pipeline.interviewCount++;
                break;
            case 'offer':
                pipeline.offerCount++;
                break;
            case 'hired':
                pipeline.hiredCount++;
                break;
            case 'rejected':
                pipeline.rejectedCount++;
                break;
        }
        // Update applicant entry
        const index = pipeline.applicants.findIndex((app) => app.applicant.toString() === applicantId);
        if (index !== -1) {
            pipeline.applicants[index].stage = newStage;
            pipeline.applicants[index].movedAt = new Date();
            if (notes)
                pipeline.applicants[index].notes = notes;
            if (nextAction)
                pipeline.applicants[index].nextAction = nextAction;
        }
        await pipeline.save();
        // Update applicant status
        await Applicant_1.default.findByIdAndUpdate(applicantId, { status: newStage });
        res.status(200).json({ success: true, data: pipeline });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.moveApplicantInPipeline = moveApplicantInPipeline;
const refreshPipelineCounts = async (req, res) => {
    try {
        const { jobId } = req.params;
        const company = req.user.company;
        const pipeline = await Pipeline_1.default.findOne({ job: jobId, company });
        if (!pipeline)
            return res.status(404).json({ success: false, message: 'Pipeline not found' });
        // Recalculate counts
        pipeline.appliedCount = pipeline.applicants.filter((a) => a.stage === 'applied').length;
        pipeline.screenedCount = pipeline.applicants.filter((a) => a.stage === 'screened').length;
        pipeline.shortlistedCount = pipeline.applicants.filter((a) => a.stage === 'shortlisted').length;
        pipeline.interviewCount = pipeline.applicants.filter((a) => a.stage === 'interview').length;
        pipeline.offerCount = pipeline.applicants.filter((a) => a.stage === 'offer').length;
        pipeline.hiredCount = pipeline.applicants.filter((a) => a.stage === 'hired').length;
        pipeline.rejectedCount = pipeline.applicants.filter((a) => a.stage === 'rejected').length;
        pipeline.totalApplicants = pipeline.applicants.length;
        await pipeline.save();
        res.status(200).json({ success: true, data: pipeline });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.refreshPipelineCounts = refreshPipelineCounts;
const getPipelineStats = async (req, res) => {
    try {
        const company = req.user.company;
        const pipelines = await Pipeline_1.default.find({ company });
        const stats = {
            totalApplicants: pipelines.reduce((sum, p) => sum + p.totalApplicants, 0),
            byStage: {
                applied: pipelines.reduce((sum, p) => sum + p.appliedCount, 0),
                screened: pipelines.reduce((sum, p) => sum + p.screenedCount, 0),
                shortlisted: pipelines.reduce((sum, p) => sum + p.shortlistedCount, 0),
                interview: pipelines.reduce((sum, p) => sum + p.interviewCount, 0),
                offer: pipelines.reduce((sum, p) => sum + p.offerCount, 0),
                hired: pipelines.reduce((sum, p) => sum + p.hiredCount, 0),
                rejected: pipelines.reduce((sum, p) => sum + p.rejectedCount, 0)
            }
        };
        res.status(200).json({ success: true, data: stats });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getPipelineStats = getPipelineStats;

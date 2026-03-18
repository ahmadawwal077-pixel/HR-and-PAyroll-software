"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const roles_1 = require("../middleware/roles");
const jobController = __importStar(require("../controllers/jobController"));
const applicantController = __importStar(require("../controllers/applicantController"));
const interviewController = __importStar(require("../controllers/interviewController"));
const offerController = __importStar(require("../controllers/offerController"));
const pipelineController = __importStar(require("../controllers/pipelineController"));
const router = (0, express_1.Router)();
// Job Routes
router.post('/jobs', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), jobController.createJob);
router.get('/jobs', auth_1.authenticate, jobController.getJobs);
router.get('/jobs/:id', auth_1.authenticate, jobController.getJobById);
router.put('/jobs/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), jobController.updateJob);
router.delete('/jobs/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), jobController.deleteJob);
router.post('/jobs/:id/publish', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), jobController.publishJob);
router.post('/jobs/:id/close', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), jobController.closeJob);
router.get('/jobs/:id/applicants', auth_1.authenticate, jobController.getJobApplicants);
// Public Jobs Routes (no auth required)
router.get('/public/jobs', jobController.getPublicJobs);
// Applicant Routes
router.post('/applicants', applicantController.createApplicant);
router.get('/applicants', auth_1.authenticate, applicantController.getApplicants);
router.get('/applicants/search', auth_1.authenticate, applicantController.searchApplicants);
router.get('/applicants/:id', auth_1.authenticate, applicantController.getApplicantById);
router.put('/applicants/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicant);
router.put('/applicants/:id/status', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicantStatus);
router.put('/applicants/:id/rating', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicantRating);
router.delete('/applicants/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), applicantController.deleteApplicant);
router.post('/applicants/:id/note', auth_1.authenticate, applicantController.addNote);
// Interview Routes
router.post('/interviews', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.scheduleInterview);
router.get('/interviews', auth_1.authenticate, interviewController.getInterviews);
router.get('/interviews/:id', auth_1.authenticate, interviewController.getInterviewById);
router.put('/interviews/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.updateInterview);
router.delete('/interviews/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.deleteInterview);
router.post('/interviews/:id/cancel', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.cancelInterview);
router.post('/interviews/:id/feedback', auth_1.authenticate, interviewController.submitFeedback);
router.post('/interviews/:id/approve', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), interviewController.approveInterview);
router.post('/interviews/:id/reject', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), interviewController.rejectInterview);
router.get('/interviews/applicant/:applicantId', auth_1.authenticate, interviewController.getApplicantInterviews);
router.get('/calendar', auth_1.authenticate, interviewController.getCalendar);
// Offer Routes
router.post('/offers', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), offerController.createOffer);
router.get('/offers', auth_1.authenticate, offerController.getOffers);
router.get('/offers/:id', auth_1.authenticate, offerController.getOfferById);
router.put('/offers/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), offerController.updateOffer);
router.post('/offers/:id/send', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), offerController.sendOffer);
router.post('/offers/:id/accept', offerController.acceptOffer);
router.post('/offers/:id/reject', offerController.rejectOffer);
router.delete('/offers/:id', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR']), offerController.deleteOffer);
// Pipeline Routes
router.get('/pipeline/:jobId', auth_1.authenticate, pipelineController.getPipelineByJob);
router.get('/pipelines', auth_1.authenticate, pipelineController.getAllPipelines);
router.post('/pipeline/:jobId/move', auth_1.authenticate, (0, roles_1.authorize)(['COMPANY_ADMIN', 'HR', 'MANAGER']), pipelineController.moveApplicantInPipeline);
router.post('/pipeline/:jobId/refresh', auth_1.authenticate, pipelineController.refreshPipelineCounts);
router.get('/stats/pipeline', auth_1.authenticate, pipelineController.getPipelineStats);
exports.default = router;

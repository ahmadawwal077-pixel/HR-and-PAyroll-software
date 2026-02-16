import { Router } from 'express';
import { authenticate, authenticateOptional } from '../middleware/auth';
import { authorize } from '../middleware/roles';
import * as jobController from '../controllers/jobController';
import * as applicantController from '../controllers/applicantController';
import * as interviewController from '../controllers/interviewController';
import * as offerController from '../controllers/offerController';
import * as pipelineController from '../controllers/pipelineController';

const router = Router();

// Job Routes
router.post('/jobs', authenticate, authorize(['COMPANY_ADMIN', 'HR']), jobController.createJob);
router.get('/jobs', authenticate, jobController.getJobs);
router.get('/jobs/:id', authenticate, jobController.getJobById);
router.put('/jobs/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), jobController.updateJob);
router.delete('/jobs/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), jobController.deleteJob);
router.post('/jobs/:id/publish', authenticate, authorize(['COMPANY_ADMIN', 'HR']), jobController.publishJob);
router.post('/jobs/:id/close', authenticate, authorize(['COMPANY_ADMIN', 'HR']), jobController.closeJob);
router.get('/jobs/:id/applicants', authenticate, jobController.getJobApplicants);

// Public Jobs Routes (no auth required)
router.get('/public/jobs', jobController.getPublicJobs);

// Applicant Routes
router.post('/applicants', applicantController.createApplicant);
router.get('/applicants', authenticate, applicantController.getApplicants);
router.get('/applicants/search', authenticate, applicantController.searchApplicants);
router.get('/applicants/:id', authenticate, applicantController.getApplicantById);
router.put('/applicants/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicant);
router.put('/applicants/:id/status', authenticate, authorize(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicantStatus);
router.put('/applicants/:id/rating', authenticate, authorize(['COMPANY_ADMIN', 'HR']), applicantController.updateApplicantRating);
router.delete('/applicants/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), applicantController.deleteApplicant);
router.post('/applicants/:id/note', authenticate, applicantController.addNote);

// Interview Routes
router.post('/interviews', authenticate, authorize(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.scheduleInterview);
router.get('/interviews', authenticate, interviewController.getInterviews);
router.get('/interviews/:id', authenticate, interviewController.getInterviewById);
router.put('/interviews/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.updateInterview);
router.delete('/interviews/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.deleteInterview);
router.post('/interviews/:id/cancel', authenticate, authorize(['COMPANY_ADMIN', 'HR', 'MANAGER']), interviewController.cancelInterview);
router.post('/interviews/:id/feedback', authenticate, interviewController.submitFeedback);
router.post('/interviews/:id/approve', authenticate, authorize(['COMPANY_ADMIN', 'HR']), interviewController.approveInterview);
router.post('/interviews/:id/reject', authenticate, authorize(['COMPANY_ADMIN', 'HR']), interviewController.rejectInterview);
router.get('/interviews/applicant/:applicantId', authenticate, interviewController.getApplicantInterviews);
router.get('/calendar', authenticate, interviewController.getCalendar);

// Offer Routes
router.post('/offers', authenticate, authorize(['COMPANY_ADMIN', 'HR']), offerController.createOffer);
router.get('/offers', authenticate, offerController.getOffers);
router.get('/offers/:id', authenticate, offerController.getOfferById);
router.put('/offers/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), offerController.updateOffer);
router.post('/offers/:id/send', authenticate, authorize(['COMPANY_ADMIN', 'HR']), offerController.sendOffer);
router.post('/offers/:id/accept', offerController.acceptOffer);
router.post('/offers/:id/reject', offerController.rejectOffer);
router.delete('/offers/:id', authenticate, authorize(['COMPANY_ADMIN', 'HR']), offerController.deleteOffer);

// Pipeline Routes
router.get('/pipeline/:jobId', authenticate, pipelineController.getPipelineByJob);
router.get('/pipelines', authenticate, pipelineController.getAllPipelines);
router.post('/pipeline/:jobId/move', authenticate, authorize(['COMPANY_ADMIN', 'HR', 'MANAGER']), pipelineController.moveApplicantInPipeline);
router.post('/pipeline/:jobId/refresh', authenticate, pipelineController.refreshPipelineCounts);
router.get('/stats/pipeline', authenticate, pipelineController.getPipelineStats);

export default router;

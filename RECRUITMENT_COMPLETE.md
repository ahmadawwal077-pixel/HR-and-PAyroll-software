# Recruitment/ATS Module - Complete Implementation Guide

## Overview
A comprehensive Applicant Tracking System (ATS) module integrated into the HR Payroll App with full recruitment workflow management, candidate tracking, interview scheduling, and offer management.

## Database Layer - MongoDB Schemas (5 Models)

### 1. **Job.ts** (109 lines)
**Location:** `/backend/src/models/Job.ts`

**Purpose:** Define and manage job postings

**Key Fields:**
- `title` - Job title (required)
- `department` - Reference to Department
- `location` - Job location
- `employmentType` - 'full-time' | 'part-time' | 'contract' | 'internship'
- `experience` - Object with min, max, level (entry/mid/senior/lead/manager)
- `description` - Full job description
- `requirements[]` - Array of requirement strings
- `responsibilities[]` - Array of responsibility strings
- `skills[]` - Required skills array
- `salary` - Object with min, max, currency, isVisible (boolean)
- `status` - 'draft' | 'published' | 'closed' | 'on-hold'
- `postedDate` - Auto-set to current date
- `closingDate` - Application deadline
- `openPositions` - Number of open positions (int)
- `hiringManager` - Reference to Employee
- `createdBy` - Reference to User
- `company` - Reference to Company (for multi-tenancy)
- `isTemplate` - Boolean to mark as template
- `templateName` - Name if used as template

**Indexes:** 
- (company, status) - For filtering published jobs per company
- department - For department-wise queries
- hiringManager - For manager's jobs

---

### 2. **Applicant.ts** (148 lines)
**Location:** `/backend/src/models/Applicant.ts`

**Purpose:** Track all job applicants and their details

**Key Sections:**

**Education (Nested Schema):**
- institution - School/University name
- degree - Degree type
- field - Field of study
- startDate
- endDate

**Notes (Nested Schema):**
- content - Note text
- createdBy - Reference to User
- createdAt - Auto timestamp

**Main Fields:**
- `firstName`, `lastName` - Applicant name
- `email` - Unique email per company (indexed)
- `phone` - Contact number
- `location` - Current location
- `resume` - Object with filename, url, uploadedAt
- `coverLetter` - Cover letter text
- `portfolio` - Portfolio URL
- `linkedin` - LinkedIn profile URL
- `github` - GitHub profile URL
- `experience` - Years of experience (int)
- `currentCompany` - Current employer
- `currentPosition` - Current job title
- `education[]` - Array of Education objects
- `skills[]` - Array of skill strings
- `source` - 'linkedin' | 'indeed' | 'company-site' | 'referral' | 'other'
- `referredBy` - Reference to Employee if referred
- `job` - Reference to Job applied for
- `company` - Reference to Company (multi-tenancy)
- `status` - Pipeline stage (applied/screened/shortlisted/interview/offer/hired/rejected/withdrawn)
- `rating` - 1-5 stars
- `rejectionReason` - Text explaining rejection
- `tags[]` - Array of tag strings for categorization
- `notes[]` - Array of Note objects

**Indexes:**
- (company, job) - Find applicants for specific job
- (email, company) - Prevent duplicate applications
- status - For pipeline filtering

---

### 3. **Interview.ts** (131 lines)
**Location:** `/backend/src/models/Interview.ts`

**Purpose:** Schedule and manage candidate interviews

**Feedback (Nested Schema):**
- `interviewer` - Reference to Employee
- `rating` - 1-5 interview rating
- `strengths` - String of strengths observed
- `weaknesses` - String of weaknesses observed
- `notes` - Interview notes
- `recommendation` - 'hire' | 'reject' | 'next-round'
- `submittedAt` - Timestamp when feedback submitted

**Main Fields:**
- `applicant` - Reference to Applicant
- `job` - Reference to Job
- `type` - 'phone' | 'video' | 'technical' | 'hr' | 'final'
- `scheduledBy` - Reference to User who scheduled
- `interviewers[]` - Array of Employee references (multiple interviewers)
- `dateTime` - Interview date/time
- `duration` - Duration in minutes (default: 60)
- `location` - Physical or office location
- `meetingLink` - URL for video/virtual interviews
- `status` - 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
- `feedback[]` - Array of InterviewFeedback objects
- `company` - Reference to Company (multi-tenancy)

**Indexes:**
- (company, dateTime) - Calendar view queries
- applicant - Get all interviews for a candidate
- status - Filter by interview status

---

### 4. **Offer.ts** (52 lines)
**Location:** `/backend/src/models/Offer.ts`

**Purpose:** Manage job offers and acceptance workflow

**Key Fields:**
- `applicant` - Reference to Applicant
- `job` - Reference to Job
- `salary` - Offered salary (int)
- `benefits[]` - Array of benefit strings
- `startDate` - Employment start date
- `employmentType` - 'full-time' | 'part-time' | 'contract' | 'internship'
- `offerLetter` - Object with filename, url for offer document
- `status` - 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
- `sentDate` - When offer was sent
- `responseDate` - When applicant responded
- `expiryDate` - Offer expiration date
- `signedDocument` - Object with filename, url for signed offer
- `createdBy` - Reference to User (HR who created offer)
- `company` - Reference to Company (multi-tenancy)

**Indexes:**
- (company, status) - Filter offers by status
- applicant - Get offers for specific applicant

---

### 5. **Pipeline.ts** (95 lines)
**Location:** `/backend/src/models/Pipeline.ts`

**Purpose:** Kanban-style pipeline board for recruitment

**PipelineApplicant (Nested Schema):**
- `applicant` - Reference to Applicant
- `stage` - Current stage in pipeline
- `addedAt` - When added to pipeline
- `movedAt` - When moved to current stage
- `notes` - Stage-specific notes
- `nextAction` - Suggested next action

**Main Fields:**
- `job` - Reference to Job (unique, one pipeline per job)
- `applicants[]` - Array of PipelineApplicant objects
- `totalApplicants` - Total count (for analytics)
- `appliedCount` - Count in 'applied' stage
- `screenedCount` - Count in 'screened' stage
- `shortlistedCount` - Count in 'shortlisted' stage
- `interviewCount` - Count in 'interview' stage
- `offerCount` - Count in 'offer' stage
- `hiredCount` - Count in 'hired' stage
- `rejectedCount` - Count in 'rejected' stage
- `company` - Reference to Company (multi-tenancy)

**Indexes:**
- (company, job) - Get pipeline for specific job

---

## API Layer - 30+ Endpoints

**Base URL:** `/api/recruitment`

### Job Endpoints

| Method | Endpoint | Auth | Role | Purpose |
|--------|----------|------|------|---------|
| POST | `/jobs` | ✓ | COMPANY_ADMIN, HR | Create new job posting |
| GET | `/jobs` | ✓ | All | List all jobs |
| GET | `/jobs/:id` | ✓ | All | Get single job details |
| PUT | `/jobs/:id` | ✓ | COMPANY_ADMIN, HR | Update job |
| DELETE | `/jobs/:id` | ✓ | COMPANY_ADMIN, HR | Delete job |
| POST | `/jobs/:id/publish` | ✓ | COMPANY_ADMIN, HR | Publish job (set status='published') |
| POST | `/jobs/:id/close` | ✓ | COMPANY_ADMIN, HR | Close job posting |
| GET | `/jobs/:id/applicants` | ✓ | All | Get all applicants for job |
| GET | `/public/jobs` | ✗ | Public | Get published jobs (public) |

### Applicant Endpoints

| Method | Endpoint | Auth | Role | Purpose |
|--------|----------|------|------|---------|
| POST | `/applicants` | ✗ | Public | Submit job application |
| GET | `/applicants` | ✓ | All | List applicants (with filters) |
| GET | `/applicants/:id` | ✓ | All | Get applicant profile |
| PUT | `/applicants/:id` | ✓ | COMPANY_ADMIN, HR | Update applicant |
| PUT | `/applicants/:id/status` | ✓ | COMPANY_ADMIN, HR | Change applicant status |
| PUT | `/applicants/:id/rating` | ✓ | COMPANY_ADMIN, HR | Set rating (1-5) |
| DELETE | `/applicants/:id` | ✓ | COMPANY_ADMIN, HR | Delete applicant |
| POST | `/applicants/:id/note` | ✓ | All | Add note to applicant |
| GET | `/applicants/search` | ✓ | All | Search applicants |

### Interview Endpoints

| Method | Endpoint | Auth | Role | Purpose |
|--------|----------|------|------|---------|
| POST | `/interviews` | ✓ | COMPANY_ADMIN, HR, MANAGER | Schedule interview |
| GET | `/interviews` | ✓ | All | List interviews |
| GET | `/interviews/:id` | ✓ | All | Get interview details |
| PUT | `/interviews/:id` | ✓ | COMPANY_ADMIN, HR, MANAGER | Update interview |
| POST | `/interviews/:id/cancel` | ✓ | COMPANY_ADMIN, HR, MANAGER | Cancel interview |
| POST | `/interviews/:id/feedback` | ✓ | All | Submit interview feedback |
| GET | `/interviews/applicant/:applicantId` | ✓ | All | Get interviews for applicant |
| GET | `/calendar` | ✓ | All | Get calendar view of interviews |

### Offer Endpoints

| Method | Endpoint | Auth | Role | Purpose |
|--------|----------|------|------|---------|
| POST | `/offers` | ✓ | COMPANY_ADMIN, HR | Create offer |
| GET | `/offers` | ✓ | All | List offers |
| GET | `/offers/:id` | ✓ | All | Get offer details |
| PUT | `/offers/:id` | ✓ | COMPANY_ADMIN, HR | Update offer |
| POST | `/offers/:id/send` | ✓ | COMPANY_ADMIN, HR | Send offer to applicant |
| POST | `/offers/:id/accept` | ✗ | Public | Accept offer (no auth) |
| POST | `/offers/:id/reject` | ✗ | Public | Reject offer (no auth) |
| DELETE | `/offers/:id` | ✓ | COMPANY_ADMIN, HR | Delete offer |

### Pipeline Endpoints

| Method | Endpoint | Auth | Role | Purpose |
|--------|----------|------|------|---------|
| GET | `/pipeline/:jobId` | ✓ | All | Get pipeline for job |
| GET | `/pipelines` | ✓ | All | List all pipelines |
| POST | `/pipeline/:jobId/move` | ✓ | COMPANY_ADMIN, HR, MANAGER | Move applicant to stage |
| POST | `/pipeline/:jobId/refresh` | ✓ | All | Refresh stage counters |
| GET | `/stats/pipeline` | ✓ | All | Get recruitment stats/metrics |

---

## Frontend Components (7 Pages)

### 1. **RecruitmentDashboard.tsx**
**Location:** `/frontend/src/pages/RecruitmentDashboard.tsx`

**Purpose:** Overview of all recruitment metrics and active jobs

**Features:**
- Key metrics cards: Total Applicants, In Progress, Offers Extended, Hired
- Pipeline status visualization with stage breakdowns
- Active job postings list
- Conversion metrics: conversion rate, average pipeline multiplier, rejection rate

**Data Points Displayed:**
- Total applicants count
- Applicants by stage with visual progress bars
- Conversion rate (%), rejection rate (%), average pipeline depth

---

### 2. **JobsList.tsx**
**Location:** `/frontend/src/pages/JobsList.tsx`

**Purpose:** View and manage job postings

**Features:**
- Search jobs by title/location
- Filter by status (draft, published, closed)
- Create new job button
- Job cards showing title, department, location, type, positions, post date
- Status badges with color coding

**Filters:** Status dropdown, Search input

---

### 3. **ApplicantsList.tsx**
**Location:** `/frontend/src/pages/ApplicantsList.tsx`

**Purpose:** View and manage applicants

**Features:**
- Applicants table with columns: Name, Email, Position, Star Rating, Status, Experience
- Filter by applicant status (applied, screened, shortlisted, interview, offer, hired, rejected)
- Star rating visualization (1-5 stars)
- Status-based color coding
- Navigation back button

**Columns:** Name | Email | Position | Rating | Status | Experience

---

### 4. **RecruitmentPipeline.tsx** (Kanban Board)
**Location:** `/frontend/src/pages/RecruitmentPipeline.tsx`

**Purpose:** Drag-and-drop pipeline board for visual recruitment workflow

**Features:**
- 7 columns: Applied, Screened, Shortlisted, Interview, Offer, Hired, Rejected
- Drag-and-drop applicants between stages
- Count badges on each stage column
- Color-coded stages (blue/yellow/purple/orange/green/green-dark/red)
-Applicant cards show name, email, and notes
- Hover effects and visual feedback

**Interaction:** Drag applicants to move them through pipeline stages

---

### 5. **CareersPage.tsx** (Public)
**Location:** `/frontend/src/pages/CareersPage.tsx`

**Purpose:** Public job listing and application page (no authentication required)

**Features:**
- Header banner "Join Our Team"
- Left sidebar: Open Positions list (clickable)
- Right panel: Job details and application form
- Job details include: title, location, employment type, posted date, description, requirements, salary range
- Application form: first/last name, email, phone, location, position, experience, skills (comma-separated), cover letter
- Form validation and submission
- Success/error alerts

**Public Access:** No token required, anyone can view jobs and apply

---

### 6. **InterviewScheduler.tsx**
**Location:** `/frontend/src/pages/InterviewScheduler.tsx`

**Purpose:** Schedule and manage interviews

**Features:**
- Schedule Interview button to open form
- Form inputs: Applicant ID, Job ID, Interview Type, DateTime, Duration, Location, Meeting Link, Interviewers
- Interview type options: Phone, Video, Technical, HR, Final
- Upcoming interviews list filtered by scheduled status and future dates
- Interview cards show: Applicant name, Job title, Type badge, Status badge, DateTime, Duration, Location/Meeting link
- Color-coded type and status badges
- Meeting link is clickable

**Filters:** Auto-filters to show only upcoming scheduled interviews

---

### 7. **JobForm.tsx** (Future Enhancement)
**Location:** `/frontend/src/pages/JobForm.tsx` (Not yet created)

**Purpose:** Create/Edit job postings

**Planned Features:**
- Multi-step form: Basic Info → Description/Requirements → Skills → Salary → Publish
- Input validation
- Save as draft option
- Publish button
- Template save option

---

## Route Configuration

### Frontend Routes Added to App.tsx:

```typescript
// Recruitment/ATS Routes
<Route path="/recruitment/dashboard" element={<ProtectedRoute><RecruitmentDashboard/></ProtectedRoute>} />
<Route path="/recruitment/jobs" element={<ProtectedRoute><JobsList/></ProtectedRoute>} />
<Route path="/recruitment/applicants" element={<ProtectedRoute><ApplicantsList/></ProtectedRoute>} />
<Route path="/recruitment/pipeline/:jobId" element={<ProtectedRoute><RecruitmentPipeline/></ProtectedRoute>} />
<Route path="/recruitment/interviews" element={<ProtectedRoute><InterviewScheduler/></ProtectedRoute>} />

// Public Routes
<Route path="/careers" element={<CareersPage/>} />
```

---

## Controllers (5 Files)

### 1. **jobController.ts**
Functions: createJob, getJobs, getJobById, updateJob, deleteJob, publishJob, closeJob, getJobApplicants, getPublicJobs

### 2. **applicantController.ts**
Functions: createApplicant, getApplicants, getApplicantById, updateApplicant, updateApplicantStatus, updateApplicantRating, deleteApplicant, addNote, searchApplicants

### 3. **interviewController.ts**
Functions: scheduleInterview, getInterviews, getInterviewById, updateInterview, cancelInterview, submitFeedback, getApplicantInterviews, getCalendar

### 4. **offerController.ts**
Functions: createOffer, getOffers, getOfferById, updateOffer, sendOffer, acceptOffer, rejectOffer, deleteOffer

### 5. **pipelineController.ts**
Functions: getPipelineByJob, getAllPipelines, moveApplicantInPipeline, refreshPipelineCounts, getPipelineStats

---

## Routes File

### **recruitment.ts**
**Location:** `/backend/src/routes/recruitment.ts`

- Combines all 30+ endpoints
- Uses middleware: authenticate, authorize (role-based)
- Public endpoints: `/public/jobs`, `/applicants` (POST)
- Protected endpoints: All CRUD operations require authentication
- Role-based endpoints: HR/COMPANY_ADMIN for job/offer/applicant management

---

## Multi-Tenancy Architecture

All models and endpoints implement multi-tenancy:
- Every model includes `company` field (Reference to Company)
- All queries filter by `(req as any).user.company`
- Prevents data leakage between companies
- Consistent across all 5 schemas

---

## Registration in Main Backend

### Updated **index.ts**:
```typescript
import recruitmentRoutes from './routes/recruitment';
...
app.use('/api/recruitment', recruitmentRoutes);
```

---

## Workflow - Complete Recruitment Pipeline

1. **Job Creation** → HR creates job posting
2. **Publish** → Job moves to published status, appears on careers page
3. **Applications** → Candidates apply via public careers page
4. **Screening** → HR screens applicants, moves to "screened" status
5. **Shortlisting** → Best candidates shortlisted
6. **Interviews** → Interview scheduled, multiple rounds possible
7. **Feedback** → Interviewers submit feedback with ratings
8. **Offers** → HR creates and sends offer
9. **Acceptance** → Candidate accepts offer (converts to employee via future integration)
10. **Hiring** → Status moved to "hired", onboarding begins

---

## Key Features Implemented

✅ Job Management (CRUD)
✅ Applicant Tracking
✅ Application Form (Public)
✅ Interview Scheduling
✅ Interview Feedback Collection
✅ Offer Management
✅ Kanban Pipeline Board
✅ Drag-and-Drop Applicant Movement
✅ Status-based Color Coding
✅ Rating System (1-5 stars)
✅ Search & Filter
✅ Recruitment Dashboard with Metrics
✅ Multi-Tenancy Support
✅ Role-Based Access Control
✅ Public Careers Page
✅ Calendar View for Interviews

---

## Future Enhancements

- [ ] Job creation form with multi-step UI
- [ ] Offer letter template generation
- [ ] Email notifications (apply confirmation, interview invitation, offer letter, rejections)
- [ ] Bulk import/export applicants
- [ ] Interview feedback forms with structured templates
- [ ] Offer-to-employee conversion workflow
- [ ] Time-to-hire and cycle-time analytics
- [ ] Source-wise applicant breakdown
- [ ] Skill matching and scoring
- [ ] Duplicate applicant detection
- [ ] Automated reminders (interview day-before, offer expiry)
- [ ] Advanced analytics (funnel visualization, time-in-stage by role, recruiter performance)
- [ ] Integration with HRIS for new hire setup
- [ ] Document storage for resumes in S3/Cloud
- [ ] Video interview embedding

---

## Testing

All endpoints can be tested via:
1. Postman collection (update existing file)
2. Frontend UI components
3. curl commands

**Example Curl - Get Published Jobs:**
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/recruitment/public/jobs
```

---

## API Response Structure

All responses follow consistent format:
```json
{
  "success": true/false,
  "data": {...} or [...],
  "message": "Error message if failed"
}
```

---

## Summary

✅ **Backend:** 5 schemas + 5 controllers + 1 routes file + 30+ endpoints
✅ **Frontend:** 6 React components + routes integrated
✅ **Database:** Multi-tenant with proper indexing
✅ **Security:** Role-based access control
✅ **Workflow:** Complete recruitment lifecycle

**Status:** Ready for API testing and UI integration

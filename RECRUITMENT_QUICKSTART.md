# Recruitment/ATS Module - Quick Start Guide

## Getting Started

### For HR/Recruiters

#### 1. Access Recruitment Dashboard
- Navigate to: `/recruitment/dashboard`
- View: Key metrics, pipeline overview, active jobs at a glance

#### 2. Create a Job Posting
- Go to: `/recruitment/jobs`
- Click: "New Job" button
- Fill in:
  - Job title
  - Department
  - Location
  - Employment type (full-time, part-time, contract, internship)
  - Required experience level
  - Job description
  - Requirements (list)
  - Responsibilities (list)
  - Required skills (list)
  - Salary range (min, max, currency)
  - Number of open positions
- Click: "Save as Draft" or "Publish"

#### 3. Publish Job to Careers Page
- In Jobs List: Find your job
- Click: Status button → "Publish"
- Job now appears on `/careers` page for public to see

#### 4. View & Manage Applicants
- Go to: `/recruitment/applicants`
- Filter by: Status, Rating, Job
- For each applicant:
  - View full profile (resume, education, experience)
  - Add notes/comments
  - Set rating (1-5 stars)
  - View interview history
  - Create offers

#### 5. Manage Pipeline (Kanban Board)
- Go to: `/recruitment/pipeline/:jobId`
- View 7 stages: Applied → Screened → Shortlisted → Interview → Offer → Hired/Rejected
- Drag & drop applicants between stages
- Add notes when moving applicants
- Monitor stage counts

#### 6. Schedule Interviews
- Go to: `/recruitment/interviews`
- Click: "Schedule Interview"
- Select: Applicant, Job, Interview type (Phone/Video/Technical/HR/Final)
- Set: Date, Time, Duration, Location or Meeting Link
- Add: List of interviewers
- Click: "Schedule"

#### 7. Collect Interview Feedback
- After interview: Interviewers submit feedback
- Provide: Rating (1-5), Strengths, Weaknesses, Recommendation (Hire/Reject/Next Round)
- Feedback stored in interview record
- Pipeline automatically moves applicant to "Interview" stage

#### 8. Create & Send Offers
- Select applicant
- Click: "Create Offer"
- Fill in:
  - Salary
  - Benefits (list)
  - Start date
  - Employment type
- Send offer to applicant
- Offer expiry (default: 7 days)
- Applicant can accept/reject via email link

#### 9. Track Recruitment Metrics
- Dashboard shows:
  - Total applicants by stage
  - Conversion rate (Applied → Hired %)
  - Rejection rate
  - Average candidates per hire

---

### For Candidates/Public

#### 1. Find Jobs
- Navigate to: `/careers` (public page)
- Browse: All published job openings
- Search/Filter: By title, location, etc.

#### 2. View Job Details
- Click: Job posting
- See: Full description, requirements, salary, benefits
- Check: Posting date, application deadline

#### 3. Apply for Job
- Click: "Apply Now" button
- Fill form:
  - First name, Last name
  - Email, Phone
  - Current location
  - Current position & years of experience
  - Skills (comma-separated)
  - Cover letter (optional)
  - Resume (optional)
- Click: "Submit Application"
- Confirmation: "Application submitted successfully"

#### 4. Track Application
- Applications tracked in system
- Status workflow: Applied → Screened → Shortlisted → Interview → Offer → Hired
- Candidates notified via email for status updates (future feature)

---

### For Managers

#### Capabilities:
- View published jobs in their departments
- Schedule interviews for candidates
- Submit interview feedback
- Cannot create/edit jobs or make final hiring decisions (HR only)

#### Actions:
1. Go to: `/recruitment/interviews`
2. Schedule interview for applicant
3. Conduct interview
4. Submit feedback (rating, recommendation)
5. HR team makes final decisions based on feedback

---

## API Reference - Quick Examples

### Public Access

**Get Published Jobs:**
```
GET /api/recruitment/public/jobs
Response: Array of published jobs (no auth needed)
```

**Submit Application:**
```
POST /api/recruitment/applicants
Body: {
  firstName, lastName, email, phone, location,
  currentPosition, experience, skills, coverLetter,
  job (jobId), source: 'company-site'
}
Response: { success: true, data: applicant }
```

### Authenticated - HR Only

**Create Job:**
```
POST /api/recruitment/jobs
Headers: Authorization: Bearer TOKEN
Body: { title, department, location, employmentType, experience, description, requirements, skills, salary, openPositions }
```

**List Applicants:**
```
GET /api/recruitment/applicants
Headers: Authorization: Bearer TOKEN
Query: ?job=jobId&status=screened&rating=4
Response: Array of applicants with filters applied
```

**Update Applicant Status:**
```
PUT /api/recruitment/applicants/:id/status
Headers: Authorization: Bearer TOKEN
Body: { status: 'shortlisted' }
```

**Move Applicant in Pipeline:**
```
POST /api/recruitment/pipeline/:jobId/move
Headers: Authorization: Bearer TOKEN
Body: { applicantId, newStage: 'interview', notes: 'Referred by manager' }
```

### Authenticated - HR/Managers

**Schedule Interview:**
```
POST /api/recruitment/interviews
Headers: Authorization: Bearer TOKEN
Body: { applicant, job, type: 'technical', dateTime, duration, interviewers [...] }
```

**Submit Interview Feedback:**
```
POST /api/recruitment/interviews/:id/feedback
Headers: Authorization: Bearer TOKEN
Body: { rating: 4, strengths: '...', weaknesses: '...', recommendation: 'hire' }
```

---

## Data Flow Diagram

```
Candidate Application (Public)
       ↓
  /careers page → Apply Form → POST /applicants
       ↓
Application Created (status: 'applied')
       ↓
HR Reviews Applications
       ↓
Move to 'screened' (Kanban)
       ↓
Move to 'shortlisted'
       ↓
Schedule Interview (HR/Manager)
       ↓
Move to 'interview' stage
       ↓
Conduct Interview + Submit Feedback
       ↓
Decision: Hire or Reject
       ↓
If Hire: Create Offer → Move to 'offer' stage
         Candidate accepts → Move to 'hired'
         
If Reject: Move to 'rejected' stage
```

---

## Common Workflows

### Workflow 1: Full Hiring Cycle

1. HR Creates Job → Saves as Draft
2. HR Reviews & Publishes Job
3. Job appears on public careers page
4. Candidates apply via form
5. HR screens applicants (moves to "screened")
6. HR shortlists top candidates (moves to "shortlisted")
7. HR/Managers schedule interviews
8. Interviewers submit feedback
9. HR creates offers for recommended candidates
10. Candidates accept offers
11. Applicants moved to "hired" stage
12. Integration: New hire record created in Employee system

### Workflow 2: Reject Path

1. Applicant applies → status: 'applied'
2. HR screens → decides not suitable
3. Move to 'rejected' stage
4. Add rejection reason
5. System can trigger rejection email (future)

### Workflow 3: Multi-Round Interviews

1. Schedule first interview (HR/Technical)
2. Submit feedback: "Recommendation: Next Round"
3. Applicant moves to 'interview' stage (remains there)
4. Schedule second interview (Final round)
5. Second interviewer submits feedback: "Recommendation: Hire"
6. HR creates offer

---

## Key Stats & Metrics

View on `/recruitment/dashboard`:

| Metric | Calculation | Use |
|--------|-------------|-----|
| Total Applicants | Sum of all stages | Track recruitment volume |
| In Progress | Applied + Screened + Shortlisted + Interview + Offer | Monitor active pipeline |
| Conversion Rate | (Hired / Total Applicants) × 100 | Measure hiring efficiency |
| Rejection Rate | (Rejected / Total Applicants) × 100 | Identify screening quality |
| Avg Pipeline Depth | Total Applicants / Hired | Understand effort-to-hire ratio |
| Time-in-Stage | Current (future expansion) | Identify bottlenecks |

---

## Troubleshooting

### Problem: Job not appearing on public careers page
**Solution:** Ensure job status is 'published'
- Go to Jobs List → Click job → Check status dropdown
- If 'draft', click "Publish" button

### Problem: Can't move applicant in Kanban board
**Solution:** Ensure you have HR role
- Check that logged-in user has 'COMPANY_ADMIN' or 'HR' role
- Only HR can move applicants between stages

### Problem: Interview not showing in upcoming list
**Solution:** Check interview status and date
- Interview must have status 'scheduled'
- Interview date must be in the future
- Refresh page to reload data

### Problem: Application form not submitting
**Solution:** Check required fields
- All fields marked required in form must be filled
- Email format must be valid
- Check browser console for error messages

---

## Permissions Summary

| Action | HR/Admin | Manager | Employee | Public |
|--------|----------|---------|----------|--------|
| Create Job | ✓ | ✗ | ✗ | ✗ |
| Publish Job | ✓ | ✗ | ✗ | ✗ |
| View Jobs | ✓ | ✓ | ✗ | ✓ |
| View Applicants | ✓ | ✗ | ✗ | ✗ |
| Schedule Interview | ✓ | ✓ | ✗ | ✗ |
| Submit Feedback | ✓ | ✓ | ✗ | ✗ |
| Create Offer | ✓ | ✗ | ✗ | ✗ |
| Apply for Job | ✓ | ✓ | ✓ | ✓ |
| Accept/Reject Offer | N/A | N/A | N/A | ✓ |

---

## Next Steps

1. **Test Backend:** Start `npm run dev` in backend directory
2. **Test Frontend:** Start `npm run dev` in frontend directory
3. **Create Test Job:** Via `/recruitment/jobs`
4. **Publish:** Make it visible on `/careers`
5. **Apply:** Test public application form
6. **Move Through Pipeline:** Test Kanban drag-and-drop
7. **Schedule Interview:** Test interview scheduling
8. **Collect Feedback:** Test feedback submission

---

## Support & Documentation

- API Endpoint Details: See `RECRUITMENT_COMPLETE.md`
- Database Schema: Check model files in `/backend/src/models/`
- Component Source: Check UI code in `/frontend/src/pages/`

---

**System Ready for Use** ✅

All components integrated and deployed:
- 5 Database Schemas ✓
- 30+ API Endpoints ✓
- 6 Frontend Pages ✓
- Multi-Tenancy Support ✓
- Role-Based Access Control ✓

import { Request, Response } from 'express';
import Interview from '../models/Interview';
import Applicant from '../models/Applicant';
import Pipeline from '../models/Pipeline';

export const scheduleInterview = async (req: Request, res: Response) => {
  try {
    const { applicant, job, type, interviewers, dateTime, duration, location, meetingLink } = req.body;
    const company = (req as any).user.company;
    const scheduledBy = (req as any).user._id;

    // Check if interview already exists for this applicant
    const existingInterview = await Interview.findOne({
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

    const interview = new Interview({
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
    await Applicant.findByIdAndUpdate(applicant, { status: 'interview' });

    // Update pipeline
    await Pipeline.findOneAndUpdate(
      { job },
      {
        $pull: { 'applicants': { applicant } },
        $push: { 'applicants': { applicant, stage: 'interview', movedAt: new Date() } }
      }
    );

    res.status(201).json({ success: true, data: interview });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviews = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { status, applicant, job } = req.query;

    let query: any = { company };
    if (status) query.status = status;
    if (applicant) query.applicant = applicant;
    if (job) query.job = job;

    const interviews = await Interview.find(query)
      .populate('applicant', 'firstName lastName email')
      .populate('job', 'title')
      .populate('scheduledBy', 'firstName lastName')
      .populate('interviewers', 'firstName lastName email')
      .sort({ dateTime: 1 });

    res.status(200).json({ success: true, data: interviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviewById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOne({ _id: id, company })
      .populate('applicant')
      .populate('job')
      .populate('scheduledBy', 'firstName lastName')
      .populate('interviewers', 'firstName lastName email');

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    res.status(200).json({ success: true, data: interview });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateInterview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOneAndUpdate(
      { _id: id, company },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    ).populate('applicant').populate('job').populate('interviewers', 'firstName lastName email');

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    res.status(200).json({ success: true, data: interview });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelInterview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOneAndUpdate(
      { _id: id, company },
      { status: 'cancelled' },
      { new: true }
    );

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    res.status(200).json({ success: true, data: interview });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitFeedback = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, strengths, weaknesses, notes, recommendation } = req.body;
    const company = (req as any).user.company;
    const interviewer = (req as any).user._id;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const interview = await Interview.findOneAndUpdate(
      { _id: id, company },
      {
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
      },
      { new: true }
    ).populate('feedback.interviewer', 'firstName lastName');

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    res.status(200).json({ success: true, data: interview });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getApplicantInterviews = async (req: Request, res: Response) => {
  try {
    const { applicantId } = req.params;
    const company = (req as any).user.company;

    const interviews = await Interview.find({ applicant: applicantId, company })
      .populate('job', 'title')
      .populate('interviewers', 'firstName lastName')
      .sort({ dateTime: -1 });

    res.status(200).json({ success: true, data: interviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCalendar = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { startDate, endDate } = req.query;

    let query: any = { company, status: { $in: ['scheduled', 'completed'] } };

    if (startDate && endDate) {
      query.dateTime = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      };
    }

    const interviews = await Interview.find(query)
      .populate('applicant', 'firstName lastName')
      .populate('job', 'title')
      .populate('interviewers', 'firstName lastName')
      .sort({ dateTime: 1 });

    res.status(200).json({ success: true, data: interviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const approveInterview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOne({ _id: id, company });

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    const applicantId = interview.applicant;
    const jobId = interview.job;

    // Update applicant status to offer
    await Applicant.findByIdAndUpdate(applicantId, { status: 'offer' });

    // Update pipeline: first pull old entry, then push new one
    await Pipeline.updateOne(
      { job: jobId },
      { $pull: { applicants: { applicant: applicantId } } }
    );

    await Pipeline.updateOne(
      { job: jobId },
      {
        $push: { applicants: { applicant: applicantId, stage: 'offer', movedAt: new Date() } },
        $inc: { offerCount: 1, interviewCount: -1 }
      }
    );

    // Mark interview as completed
    interview.status = 'completed';
    await interview.save();

    await interview.populate('applicant', 'firstName lastName');
    await interview.populate('job', 'title');

    res.status(200).json({ success: true, data: interview, message: 'Applicant approved and moved to offer stage' });
  } catch (error: any) {
    console.error('Approve interview error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectInterview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOne({ _id: id, company });

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    const applicantId = interview.applicant;
    const jobId = interview.job;

    // Update applicant status to rejected
    await Applicant.findByIdAndUpdate(applicantId, { status: 'rejected' });

    // Update pipeline: first pull old entry, then push new one
    await Pipeline.updateOne(
      { job: jobId },
      { $pull: { applicants: { applicant: applicantId } } }
    );

    await Pipeline.updateOne(
      { job: jobId },
      {
        $push: { applicants: { applicant: applicantId, stage: 'rejected', movedAt: new Date() } },
        $inc: { rejectedCount: 1, interviewCount: -1 }
      }
    );

    // Mark interview as completed
    interview.status = 'completed';
    await interview.save();

    await interview.populate('applicant', 'firstName lastName');
    await interview.populate('job', 'title');

    res.status(200).json({ success: true, data: interview, message: 'Applicant rejected and moved to rejected stage' });
  } catch (error: any) {
    console.error('Reject interview error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInterview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const interview = await Interview.findOne({ _id: id, company });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    const applicantId = interview.applicant;
    const jobId = interview.job;

    // Delete the interview
    await Interview.findByIdAndDelete(id);

    // Update pipeline to remove the applicant from interview stage if interview was scheduled
    if (interview.status === 'scheduled') {
      await Pipeline.updateOne(
        { job: jobId },
        { $pull: { applicants: { applicant: applicantId } } }
      );

      // Revert applicant status back to shortlisted
      await Applicant.findByIdAndUpdate(applicantId, { status: 'shortlisted' });
    }

    res.status(200).json({ success: true, message: 'Interview deleted successfully' });
  } catch (error: any) {
    console.error('Delete interview error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

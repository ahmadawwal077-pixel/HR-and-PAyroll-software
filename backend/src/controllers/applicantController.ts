import { Request, Response } from 'express';
import Applicant from '../models/Applicant';
import Pipeline from '../models/Pipeline';
import Job from '../models/Job';

export const createApplicant = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, phone, location, resume, coverLetter, portfolio, linkedin, github, experience, currentCompany, currentPosition, education, skills, source, referredBy, job } = req.body;
    
    // For public applications, get company from job
    let company = (req as any).user?.company;
    if (!company && job) {
      const jobDoc = await Job.findById(job);
      company = jobDoc?.company;
    }

    const applicant = new Applicant({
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
      await Pipeline.findOneAndUpdate(
        { job },
        {
          $push: { applicants: { applicant: applicant._id, stage: 'applied' } },
          $inc: { totalApplicants: 1, appliedCount: 1 }
        }
      );
    }

    res.status(201).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getApplicants = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { job, status, rating } = req.query;

    let query: any = { company };
    if (job) query.job = job;
    if (status) query.status = status;
    if (rating) query.rating = { $gte: parseInt(rating as string) };

    const applicants = await Applicant.find(query)
      .populate('job', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: applicants });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getApplicantById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const applicant = await Applicant.findOne({ _id: id, company })
      .populate('job');

    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateApplicant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const applicant = await Applicant.findOneAndUpdate(
      { _id: id, company },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );

    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateApplicantStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const company = (req as any).user.company;

    const applicant = await Applicant.findOneAndUpdate(
      { _id: id, company },
      { status, updatedAt: new Date() },
      { new: true }
    );

    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateApplicantRating = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;
    const company = (req as any).user.company;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const applicant = await Applicant.findOneAndUpdate(
      { _id: id, company },
      { rating, updatedAt: new Date() },
      { new: true }
    );

    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteApplicant = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const applicant = await Applicant.findOneAndDelete({ _id: id, company });
    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, message: 'Applicant deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addNote = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const company = (req as any).user.company;
    const userId = (req as any).user._id;

    const applicant = await Applicant.findOneAndUpdate(
      { _id: id, company },
      {
        $push: {
          notes: {
            content,
            createdBy: userId,
            createdAt: new Date()
          }
        }
      },
      { new: true }
    );

    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    res.status(200).json({ success: true, data: applicant });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const searchApplicants = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { query } = req.query;

    const applicants = await Applicant.find(
      {
        company,
        $or: [
          { firstName: { $regex: query, $options: 'i' } },
          { lastName: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
          { skills: { $regex: query, $options: 'i' } }
        ]
      }
    ).limit(20);

    res.status(200).json({ success: true, data: applicants });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

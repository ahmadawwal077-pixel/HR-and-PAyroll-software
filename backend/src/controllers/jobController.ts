import { Request, Response } from 'express';
import Job from '../models/Job';
import Applicant from '../models/Applicant';
import Pipeline from '../models/Pipeline';
import Department from '../models/Department';

export const createJob = async (req: Request, res: Response) => {
  try {
    const { title, department, location, employmentType, experience, description, requirements, responsibilities, skills, salary, openPositions, isTemplate, templateName, status } = req.body;
    const company = (req as any).user.company;
    const createdBy = (req as any).user._id;

    // Handle department lookup or creation
    let departmentId = department;
    if (typeof department === 'string') {
      // If department is a string name, find or create it
      let dept = await Department.findOne({ name: department, company });
      if (!dept) {
        dept = await Department.create({ name: department, company });
      }
      departmentId = dept._id;
    }

    const job = new Job({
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
    await Pipeline.create({
      job: job._id,
      company
    });

    res.status(201).json({ success: true, data: job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { status, department } = req.query;

    let query: any = { company };
    if (status) query.status = status;
    if (department) query.department = department;

    const jobs = await Job.find(query)
      .populate('department', 'name')
      .populate('hiringManager', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: jobs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const job = await Job.findOne({ _id: id, company })
      .populate('department')
      .populate('hiringManager', 'firstName lastName email');

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.status(200).json({ success: true, data: job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const job = await Job.findOneAndUpdate(
      { _id: id, company },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.status(200).json({ success: true, data: job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const job = await Job.findOneAndDelete({ _id: id, company });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    // Delete associated pipeline, applicants, and interviews
    await Pipeline.deleteOne({ job: id });
    await Applicant.deleteMany({ job: id });

    res.status(200).json({ success: true, message: 'Job deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const publishJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const job = await Job.findOneAndUpdate(
      { _id: id, company },
      { status: 'published', postedDate: new Date() },
      { new: true }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.status(200).json({ success: true, data: job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const closeJob = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const job = await Job.findOneAndUpdate(
      { _id: id, company },
      { status: 'closed', closingDate: new Date() },
      { new: true }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.status(200).json({ success: true, data: job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobApplicants = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const applicants = await Applicant.find({ job: id, company })
      .populate('job', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: applicants });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPublicJobs = async (req: Request, res: Response) => {
  try {
    const { department } = req.query;

    let query: any = { status: 'published' };
    if (department) query.department = department;

    const jobs = await Job.find(query)
      .populate('department', 'name')
      .select('-createdBy -isTemplate')
      .sort({ postedDate: -1 });

    res.status(200).json({ success: true, data: jobs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

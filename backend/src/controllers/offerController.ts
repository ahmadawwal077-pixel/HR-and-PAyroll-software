import { Request, Response } from 'express';
import Offer from '../models/Offer';
import Applicant from '../models/Applicant';
import Employee from '../models/Employee';
import Pipeline from '../models/Pipeline';

export const createOffer = async (req: Request, res: Response) => {
  try {
    const { applicant, job, salary, benefits, startDate, employmentType } = req.body;
    const company = (req as any).user.company;
    const createdBy = (req as any).user._id;

    const offer = new Offer({
      applicant,
      job,
      salary,
      benefits,
      startDate,
      employmentType,
      status: 'draft',
      createdBy,
      company
    });

    await offer.save();
    await offer.populate(['applicant', 'job', 'createdBy']);

    // Update applicant status to offer
    await Applicant.findByIdAndUpdate(applicant, { status: 'offer' });

    // Update pipeline: first pull, then push
    await Pipeline.updateOne({ job }, { $pull: { applicants: { applicant } } });
    await Pipeline.updateOne(
      { job },
      { $push: { applicants: { applicant, stage: 'offer', movedAt: new Date() } } }
    );

    res.status(201).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOffers = async (req: Request, res: Response) => {
  try {
    const company = (req as any).user.company;
    const { status, applicant } = req.query;

    let query: any = { company };
    if (status) query.status = status;
    if (applicant) query.applicant = applicant;

    const offers = await Offer.find(query)
      .populate('applicant', 'firstName lastName email')
      .populate('job', 'title')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: offers });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOfferById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const offer = await Offer.findOne({ _id: id, company })
      .populate('applicant')
      .populate('job')
      .populate('createdBy', 'firstName lastName');

    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    res.status(200).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const offer = await Offer.findOneAndUpdate(
      { _id: id, company },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );

    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    res.status(200).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { expiryDate } = req.body;
    const company = (req as any).user.company;

    const offer = await Offer.findOneAndUpdate(
      { _id: id, company },
      {
        status: 'sent',
        sentDate: new Date(),
        expiryDate: new Date(expiryDate) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      },
      { new: true }
    );

    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    res.status(200).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const acceptOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const offer = await Offer.findOneAndUpdate(
      { _id: id, company },
      {
        status: 'accepted',
        responseDate: new Date()
      },
      { new: true }
    );

    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    // Update applicant status to hired
    await Applicant.findByIdAndUpdate(offer.applicant, { status: 'hired' });

    // Update pipeline: first pull, then push
    await Pipeline.updateOne(
      { job: offer.job },
      { $pull: { applicants: { applicant: offer.applicant } } }
    );
    await Pipeline.updateOne(
      { job: offer.job },
      {
        $push: { applicants: { applicant: offer.applicant, stage: 'hired', movedAt: new Date() } },
        $inc: { hiredCount: 1 }
      }
    );

    res.status(200).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const offer = await Offer.findOneAndUpdate(
      { _id: id, company },
      {
        status: 'rejected',
        responseDate: new Date()
      },
      { new: true }
    );

    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    // Update applicant status to rejected
    await Applicant.findByIdAndUpdate(offer.applicant, { status: 'rejected' });

    // Update pipeline: first pull, then push
    await Pipeline.updateOne(
      { job: offer.job },
      { $pull: { applicants: { applicant: offer.applicant } } }
    );
    await Pipeline.updateOne(
      { job: offer.job },
      {
        $push: { applicants: { applicant: offer.applicant, stage: 'rejected', movedAt: new Date() } },
        $inc: { rejectedCount: 1 }
      }
    );

    res.status(200).json({ success: true, data: offer });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company = (req as any).user.company;

    const offer = await Offer.findOneAndDelete({ _id: id, company });
    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });

    res.status(200).json({ success: true, message: 'Offer deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

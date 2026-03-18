"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOffer = exports.rejectOffer = exports.acceptOffer = exports.sendOffer = exports.updateOffer = exports.getOfferById = exports.getOffers = exports.createOffer = void 0;
const Offer_1 = __importDefault(require("../models/Offer"));
const Applicant_1 = __importDefault(require("../models/Applicant"));
const Pipeline_1 = __importDefault(require("../models/Pipeline"));
const createOffer = async (req, res) => {
    try {
        const { applicant, job, salary, benefits, startDate, employmentType } = req.body;
        const company = req.user.company;
        const createdBy = req.user._id;
        const offer = new Offer_1.default({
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
        await Applicant_1.default.findByIdAndUpdate(applicant, { status: 'offer' });
        // Update pipeline: first pull, then push
        await Pipeline_1.default.updateOne({ job }, { $pull: { applicants: { applicant } } });
        await Pipeline_1.default.updateOne({ job }, { $push: { applicants: { applicant, stage: 'offer', movedAt: new Date() } } });
        res.status(201).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createOffer = createOffer;
const getOffers = async (req, res) => {
    try {
        const company = req.user.company;
        const { status, applicant } = req.query;
        let query = { company };
        if (status)
            query.status = status;
        if (applicant)
            query.applicant = applicant;
        const offers = await Offer_1.default.find(query)
            .populate('applicant', 'firstName lastName email')
            .populate('job', 'title')
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: offers });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getOffers = getOffers;
const getOfferById = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const offer = await Offer_1.default.findOne({ _id: id, company })
            .populate('applicant')
            .populate('job')
            .populate('createdBy', 'firstName lastName');
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        res.status(200).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getOfferById = getOfferById;
const updateOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const offer = await Offer_1.default.findOneAndUpdate({ _id: id, company }, { ...req.body, updatedAt: new Date() }, { new: true });
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        res.status(200).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateOffer = updateOffer;
const sendOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const { expiryDate } = req.body;
        const company = req.user.company;
        const offer = await Offer_1.default.findOneAndUpdate({ _id: id, company }, {
            status: 'sent',
            sentDate: new Date(),
            expiryDate: new Date(expiryDate) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }, { new: true });
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        res.status(200).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.sendOffer = sendOffer;
const acceptOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const offer = await Offer_1.default.findOneAndUpdate({ _id: id, company }, {
            status: 'accepted',
            responseDate: new Date()
        }, { new: true });
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        // Update applicant status to hired
        await Applicant_1.default.findByIdAndUpdate(offer.applicant, { status: 'hired' });
        // Update pipeline: first pull, then push
        await Pipeline_1.default.updateOne({ job: offer.job }, { $pull: { applicants: { applicant: offer.applicant } } });
        await Pipeline_1.default.updateOne({ job: offer.job }, {
            $push: { applicants: { applicant: offer.applicant, stage: 'hired', movedAt: new Date() } },
            $inc: { hiredCount: 1 }
        });
        res.status(200).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.acceptOffer = acceptOffer;
const rejectOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const offer = await Offer_1.default.findOneAndUpdate({ _id: id, company }, {
            status: 'rejected',
            responseDate: new Date()
        }, { new: true });
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        // Update applicant status to rejected
        await Applicant_1.default.findByIdAndUpdate(offer.applicant, { status: 'rejected' });
        // Update pipeline: first pull, then push
        await Pipeline_1.default.updateOne({ job: offer.job }, { $pull: { applicants: { applicant: offer.applicant } } });
        await Pipeline_1.default.updateOne({ job: offer.job }, {
            $push: { applicants: { applicant: offer.applicant, stage: 'rejected', movedAt: new Date() } },
            $inc: { rejectedCount: 1 }
        });
        res.status(200).json({ success: true, data: offer });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.rejectOffer = rejectOffer;
const deleteOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const company = req.user.company;
        const offer = await Offer_1.default.findOneAndDelete({ _id: id, company });
        if (!offer)
            return res.status(404).json({ success: false, message: 'Offer not found' });
        res.status(200).json({ success: true, message: 'Offer deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteOffer = deleteOffer;

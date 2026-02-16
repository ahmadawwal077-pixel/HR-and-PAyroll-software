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
const mongoose_1 = __importStar(require("mongoose"));
const EducationSchema = new mongoose_1.Schema({
    institution: String,
    degree: String,
    field: String,
    startDate: Date,
    endDate: Date,
    isCurrentlyStudying: Boolean
}, { _id: false });
const NoteSchema = new mongoose_1.Schema({
    content: String,
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });
const ApplicantSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    location: {
        type: String,
        trim: true
    },
    resume: {
        filename: String,
        url: String,
        uploadedAt: Date
    },
    coverLetter: String,
    portfolio: String,
    linkedin: String,
    github: String,
    experience: {
        type: Number,
        default: 0
    },
    currentCompany: String,
    currentPosition: String,
    education: [EducationSchema],
    skills: [String],
    source: {
        type: String,
        enum: ['linkedin', 'indeed', 'company-site', 'referral', 'other'],
        default: 'company-site'
    },
    referredBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Employee'
    },
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    company: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    status: {
        type: String,
        enum: ['applied', 'screened', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'],
        default: 'applied'
    },
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    rejectionReason: String,
    tags: [String],
    notes: [NoteSchema]
}, { timestamps: true });
// Index for better query performance
ApplicantSchema.index({ company: 1, job: 1 });
ApplicantSchema.index({ email: 1, company: 1 });
ApplicantSchema.index({ status: 1 });
exports.default = mongoose_1.default.model('Applicant', ApplicantSchema);

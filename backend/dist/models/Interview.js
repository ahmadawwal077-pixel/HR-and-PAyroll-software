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
const FeedbackSchema = new mongoose_1.Schema({
    interviewer: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
    },
    strengths: String,
    weaknesses: String,
    notes: String,
    recommendation: {
        type: String,
        enum: ['hire', 'reject', 'next-round'],
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });
const InterviewSchema = new mongoose_1.Schema({
    applicant: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Applicant',
        required: true
    },
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    type: {
        type: String,
        enum: ['phone', 'video', 'technical', 'hr', 'final'],
        required: true
    },
    scheduledBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    interviewers: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Employee'
        }
    ],
    dateTime: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        default: 60 // minutes
    },
    location: {
        type: String,
        required: true
    },
    meetingLink: String,
    status: {
        type: String,
        enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
        default: 'scheduled'
    },
    feedback: [FeedbackSchema],
    company: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    }
}, { timestamps: true });
// Index for better query performance
InterviewSchema.index({ company: 1, dateTime: 1 });
InterviewSchema.index({ applicant: 1 });
InterviewSchema.index({ status: 1 });
exports.default = mongoose_1.default.model('Interview', InterviewSchema);

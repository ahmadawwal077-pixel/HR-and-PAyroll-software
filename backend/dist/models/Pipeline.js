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
const PipelineApplicantSchema = new mongoose_1.Schema({
    applicant: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Applicant',
        required: true
    },
    stage: {
        type: String,
        enum: ['applied', 'screened', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'],
        required: true,
        default: 'applied'
    },
    addedAt: {
        type: Date,
        default: Date.now
    },
    movedAt: {
        type: Date,
        default: Date.now
    },
    notes: String,
    nextAction: String
}, { _id: false });
const PipelineSchema = new mongoose_1.Schema({
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
        unique: true
    },
    applicants: [PipelineApplicantSchema],
    totalApplicants: {
        type: Number,
        default: 0
    },
    appliedCount: {
        type: Number,
        default: 0
    },
    screenedCount: {
        type: Number,
        default: 0
    },
    shortlistedCount: {
        type: Number,
        default: 0
    },
    interviewCount: {
        type: Number,
        default: 0
    },
    offerCount: {
        type: Number,
        default: 0
    },
    hiredCount: {
        type: Number,
        default: 0
    },
    rejectedCount: {
        type: Number,
        default: 0
    },
    company: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    }
}, { timestamps: true });
// Index for better query performance
PipelineSchema.index({ company: 1, job: 1 });
exports.default = mongoose_1.default.model('Pipeline', PipelineSchema);

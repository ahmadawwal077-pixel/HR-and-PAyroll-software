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
const JobSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true,
        maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    department: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true
    },
    employmentType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship'],
        default: 'full-time'
    },
    experience: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        level: {
            type: String,
            enum: ['entry', 'mid', 'senior', 'lead', 'manager'],
            default: 'entry'
        }
    },
    description: {
        type: String,
        required: [true, 'Job description is required']
    },
    requirements: [String],
    responsibilities: [String],
    skills: [String],
    salary: {
        min: Number,
        max: Number,
        currency: { type: String, default: 'USD' },
        isVisible: { type: Boolean, default: false }
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'closed', 'on-hold'],
        default: 'draft'
    },
    postedDate: {
        type: Date,
        default: Date.now
    },
    closingDate: Date,
    openPositions: {
        type: Number,
        required: true,
        min: 1
    },
    hiringManager: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    company: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    isTemplate: {
        type: Boolean,
        default: false
    },
    templateName: String
}, { timestamps: true });
// Index for better query performance
JobSchema.index({ company: 1, status: 1 });
JobSchema.index({ department: 1 });
JobSchema.index({ hiringManager: 1 });
exports.default = mongoose_1.default.model('Job', JobSchema);

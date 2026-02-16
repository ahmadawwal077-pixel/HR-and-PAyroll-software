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
const CompanySchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        index: true
    },
    email: {
        type: String,
        lowercase: true,
        sparse: true
    },
    phone: String,
    website: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    registrationNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    taxId: String,
    documents: {
        certificateOfIncorporation: { type: String },
        validID: { type: String },
        logo: { type: String }
    },
    plan: { type: String, enum: ['Free', 'Premium'], default: 'Free' },
    // Multi-tenancy settings
    settings: {
        salaryPaymentDay: { type: Number, default: 1, min: 1, max: 31 },
        currency: { type: String, default: 'USD' },
        workWeekDays: { type: [String], default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
        workHoursPerDay: { type: Number, default: 8, min: 1, max: 12 },
        passwordExpiryDays: { type: Number, default: 90 },
        sessionTimeoutMinutes: { type: Number, default: 60 },
        twoFactorAuthRequired: { type: Boolean, default: false },
        defaultAnnualLeaveBalance: { type: Number, default: 20 },
        leaveApprovalRequired: { type: Boolean, default: true },
        carryOverAllowedDays: { type: Number, default: 5 },
        attendanceTrackingEnabled: { type: Boolean, default: true },
        lateArrivalThresholdMinutes: { type: Number, default: 15 },
        companyEmail: String,
        emailSMTPEnabled: { type: Boolean, default: false },
        customFields: { type: mongoose_1.Schema.Types.Mixed, default: {} },
        auditLoggingEnabled: { type: Boolean, default: true },
        dataRetentionMonths: { type: Number, default: 84 } // 7 years default
    },
    isActive: {
        type: Boolean,
        default: true,
        index: true
    }
}, {
    timestamps: true,
    indexes: [
        { name: 1, company: 1 } // Unique company names not enforced globally (multi-tenant)
    ]
});
// Compound index for multi-tenancy
CompanySchema.index({ name: 1, isActive: 1 });
exports.default = mongoose_1.default.model('Company', CompanySchema);

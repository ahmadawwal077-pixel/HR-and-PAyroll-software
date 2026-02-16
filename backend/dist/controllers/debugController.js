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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixLeavesManager = exports.getEmployees = exports.getRecentLeaves = void 0;
const LeaveRequest_1 = __importDefault(require("../models/LeaveRequest"));
const Employee_1 = __importDefault(require("../models/Employee"));
// Temporary debug endpoint: GET /api/debug/leaves?limit=20
const getRecentLeaves = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit || '20');
        const leaves = await LeaveRequest_1.default.find({})
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
        // Fetch employee documents for mapping
        const employeeIds = Array.from(new Set(leaves.map((l) => l.employee).filter(Boolean)));
        const employees = await Employee_1.default.find({ _id: { $in: employeeIds } }).select('firstName lastName email manager').lean();
        const empMap = {};
        employees.forEach((e) => { empMap[e._id] = e; });
        // Attach employee info to leaves for inspection
        const enriched = leaves.map((l) => ({
            ...l,
            employeeInfo: empMap[l.employee] || null
        }));
        return res.status(200).json({ success: true, data: enriched });
    }
    catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
exports.getRecentLeaves = getRecentLeaves;
// GET /api/debug/employees?limit=50
const getEmployees = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit || '50');
        const employees = await (await Promise.resolve().then(() => __importStar(require('../models/Employee')))).default.find({}).limit(limit).lean();
        return res.status(200).json({ success: true, data: employees });
    }
    catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
exports.getEmployees = getEmployees;
// POST /api/debug/fix-leaves?employeeId=...&managerId=...
const fixLeavesManager = async (req, res) => {
    try {
        const { employeeId, managerId } = req.query;
        if (!employeeId || !managerId)
            return res.status(400).json({ success: false, message: 'employeeId and managerId are required' });
        const result = await LeaveRequest_1.default.updateMany({ employee: employeeId }, { $set: { manager: managerId } });
        return res.status(200).json({ success: true, result });
    }
    catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
exports.fixLeavesManager = fixLeavesManager;

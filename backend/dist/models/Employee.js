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
const EmergencyContactSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    phone: { type: String, required: true },
    email: String
}, { _id: false });
const EmployeeSchema = new mongoose_1.Schema({
    // ==================== PERSONAL INFORMATION ====================
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        minlength: [2, 'First name must be at least 2 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        minlength: [2, 'Last name must be at least 2 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
        index: true
    },
    phone: {
        type: String,
        match: [/^[\d\s\-\+\(\)]*$/, 'Please provide a valid phone number']
    },
    alternatePhone: String,
    dob: Date,
    gender: {
        type: String,
        enum: ['MALE', 'FEMALE', 'OTHER'],
        uppercase: true
    },
    address: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    maritalStatus: {
        type: String,
        enum: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'],
        uppercase: true
    },
    bloodType: String,
    profilePhoto: String,
    // ==================== EMPLOYMENT DETAILS ====================
    employeeId: {
        type: String,
        required: [true, 'Employee ID is required'],
        unique: true,
        index: true,
        sparse: true
    },
    position: {
        type: String,
        index: true
    },
    department: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        index: true
    },
    manager: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    employmentType: {
        type: String,
        enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY'],
        default: 'FULL_TIME',
        uppercase: true
    },
    startDate: {
        type: Date,
        index: true
    },
    endDate: Date,
    jobTitle: String,
    reportsTo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Employee'
    },
    workLocation: String,
    salary: Number,
    // ==================== EMERGENCY CONTACTS ====================
    emergencyContacts: [EmergencyContactSchema],
    // ==================== DOCUMENTS & FILES ====================
    documents: [{ type: mongoose_1.Schema.Types.ObjectId, ref: 'Document' }],
    // ==================== ORGANIZATION ====================
    company: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true
    },
    isArchived: {
        type: Boolean,
        default: false,
        index: true
    },
    isDepartmentHead: {
        type: Boolean,
        default: false,
        index: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
// ==================== VIRTUALS ====================
EmployeeSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});
// ==================== COMPOUND INDEXES ====================
EmployeeSchema.index({ company: 1, isArchived: 1 });
EmployeeSchema.index({ company: 1, department: 1 });
EmployeeSchema.index({ company: 1, manager: 1 });
EmployeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text', employeeId: 'text' });
EmployeeSchema.index({ email: 1, company: 1 });
EmployeeSchema.index({ startDate: -1 });
EmployeeSchema.index({ departmentId: 1, isArchived: 1 });
// ==================== PRE-SAVE HOOKS ====================
// Validate email is unique within company
EmployeeSchema.pre('save', async function (next) {
    try {
        // Only validate email uniqueness for new documents or if email changed
        if (this.isNew || this.isModified('email')) {
            const existing = await mongoose_1.default.model('Employee').findOne({
                email: this.email,
                company: this.company,
                _id: { $ne: this._id }
            });
            if (existing) {
                throw new Error(`Email ${this.email} already exists in this company`);
            }
        }
        next();
    }
    catch (error) {
        next(error);
    }
});
// Validate emergency contact data
EmployeeSchema.pre('save', function (next) {
    if (this.emergencyContacts && this.emergencyContacts.length > 0) {
        this.emergencyContacts.forEach((contact, index) => {
            if (!contact.name || !contact.phone || !contact.relationship) {
                throw new Error(`Emergency contact ${index + 1} is missing required fields (name, phone, relationship)`);
            }
        });
    }
    next();
});
// Ensure endDate is after startDate
EmployeeSchema.pre('save', function (next) {
    if (this.startDate && this.endDate && this.endDate <= this.startDate) {
        throw new Error('End date must be after start date');
    }
    next();
});
// Ensure archived employees cannot have future end dates
EmployeeSchema.pre('save', function (next) {
    if (this.isArchived && (!this.endDate || this.endDate > new Date())) {
        this.endDate = new Date();
    }
    next();
});
// Trim string fields
EmployeeSchema.pre('save', function (next) {
    const stringFields = ['firstName', 'lastName', 'position', 'jobTitle', 'city', 'state', 'country', 'address', 'zipCode', 'workLocation'];
    stringFields.forEach(field => {
        if (this[field] && typeof this[field] === 'string') {
            this[field] = this[field].trim();
        }
    });
    next();
});
// ==================== POST-FIND HOOKS ====================
// Automatically populate department and manager on find
EmployeeSchema.post('find', async function (docs) {
    if (docs && docs.length > 0) {
        for (let doc of docs) {
            // Only attempt to populate if this is a Mongoose document (has populate)
            if (typeof doc.populate === 'function') {
                if (!doc.department || typeof doc.department === 'string') {
                    await doc.populate('department');
                }
                if (!doc.manager || typeof doc.manager === 'string') {
                    await doc.populate('manager');
                }
            }
        }
    }
});
// ==================== INSTANCE METHODS ====================
// Method to get employee's age
EmployeeSchema.methods.getAge = function () {
    if (!this.dob)
        return null;
    const today = new Date();
    let age = today.getFullYear() - this.dob.getFullYear();
    const monthDiff = today.getMonth() - this.dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < this.dob.getDate())) {
        age--;
    }
    return age;
};
// Method to get years of employment
EmployeeSchema.methods.getYearsOfEmployment = function () {
    if (!this.startDate)
        return 0;
    const today = new Date();
    const years = today.getFullYear() - this.startDate.getFullYear();
    const monthDiff = today.getMonth() - this.startDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < this.startDate.getDate())) {
        return years - 1;
    }
    return years;
};
// Method to check if employee is active
EmployeeSchema.methods.isActive = function () {
    return !this.isArchived && (!this.endDate || this.endDate > new Date());
};
// Method to add emergency contact
EmployeeSchema.methods.addEmergencyContact = function (name, relationship, phone, email) {
    if (!this.emergencyContacts) {
        this.emergencyContacts = [];
    }
    this.emergencyContacts.push({ name, relationship, phone, email });
};
// Method to remove emergency contact by index
EmployeeSchema.methods.removeEmergencyContact = function (index) {
    if (this.emergencyContacts && index >= 0 && index < this.emergencyContacts.length) {
        this.emergencyContacts.splice(index, 1);
    }
};
// Static method to find employees by department
EmployeeSchema.statics.findByDepartment = function (departmentId, company) {
    return this.find({ department: departmentId, company, isArchived: false });
};
// Static method to find employees by manager
EmployeeSchema.statics.findByManager = function (managerId, company) {
    return this.find({ manager: managerId, company, isArchived: false });
};
// Static method for advanced search
EmployeeSchema.statics.searchEmployees = function (company, query, options = {}) {
    const filter = { company, isArchived: false };
    if (query) {
        filter.$or = [
            { firstName: new RegExp(query, 'i') },
            { lastName: new RegExp(query, 'i') },
            { email: new RegExp(query, 'i') },
            { employeeId: new RegExp(query, 'i') }
        ];
    }
    if (options.department) {
        filter.department = options.department;
    }
    if (options.employmentType) {
        filter.employmentType = options.employmentType;
    }
    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;
    return this.find(filter)
        .skip(skip)
        .limit(limit)
        .populate('department')
        .populate('manager')
        .sort({ createdAt: -1 });
};
exports.default = mongoose_1.default.model('Employee', EmployeeSchema);

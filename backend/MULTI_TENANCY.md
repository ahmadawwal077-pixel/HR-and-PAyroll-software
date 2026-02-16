# Multi-Tenancy Security Implementation

## Overview
This HR Payroll system implements strict multi-tenancy isolation to prevent cross-company data access. All database queries and operations are scoped to the authenticated user's company.

## Architecture

### 1. Authentication Layer (`middleware/auth.ts`)
- Verifies JWT token signature and expiry
- Loads user from database
- **Validates company ownership**: Ensures company_id in token matches user's assigned company
- Prevents token hijacking across companies

```typescript
// Example: Token verification includes company check
if (decoded.company !== user.company._id.toString()) {
  // REJECTED: Cross-company token
  return res.status(403).json({ message: 'Company access violation' });
}
```

### 2. Tenant Context Middleware (`middleware/multiTenancy.ts`)
- Attaches company context to all requests after authentication
- Exposes helper functions for company-scoped queries
- Validates tenant access for individual resources

**Key Functions:**
```typescript
attachTenantContext      // Middleware: attaches req.company and req.companyId
validateTenantAccess()   // Check if resource belongs to user's company
getCompanyFilter()       // Query filter: { company: companyId }
extendWithCompanyFilter()// Merge company filter into existing filters
```

### 3. Database Query Layer (Controllers)
All controllers MUST filter database queries by company:

```typescript
// ✅ CORRECT: Filters by company
const employees = await Employee.find({
  company: req.user.company,
  firstName: /search/i
});

// ❌ WRONG: No company filter (cross-tenant leak!)
const employees = await Employee.find({
  firstName: /search/i
});
```

## Implementation Pattern

### Middleware Stack
All protected routes must include:
1. `authenticate` - Verify JWT and load user
2. `attachTenantContext` - Attach company context
3. `authorize()` - Check user role permissions

```typescript
// In route files
router.use(authenticate);              // Step 1
router.use(attachTenantContext);       // Step 2
router.post('/', authorize([...]), ctrl.create); // Step 3
```

### Query Filter Template
```typescript
export const getResource = async (req: TenantRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { companyId } = req;  // From attachTenantContext middleware

    // ✅ Filter includes company
    const resource = await Model.findOne({
      _id: id,
      company: companyId  // REQUIRED
    });

    // ✅ Verify ownership before returning
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json({ success: true, data: resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
```

## Company Settings (`models/Company.ts`)

Global settings for all company employees:

```typescript
interface CompanySettings {
  // Payroll
  salaryPaymentDay: number;          // Day of month to pay salaries
  currency: string;                  // Default: 'USD'
  workHoursPerDay: number;          // Standard work hours
  
  // Security
  passwordExpiryDays: number;        // Force password change after N days
  twoFactorAuthRequired: boolean;    // MFA enforcement
  
  // Leave Management
  defaultAnnualLeaveBalance: number; // Default leave days per employee
  leaveApprovalRequired: boolean;    // Manager approval process
  
  // Attendance
  attendanceTrackingEnabled: boolean;
  lateArrivalThresholdMinutes: number;
  
  // Compliance
  auditLoggingEnabled: boolean;      // Log all data access
  dataRetentionMonths: number;       // How long to keep inactive records
}
```

Access company settings:
```typescript
const company = req.company;  // Populated by attachTenantContext
const salaryDay = company.settings?.salaryPaymentDay || 1;
const currencyCode = company.settings?.currency || 'USD';
```

## Security Checklist

### ✅ DO
- [ ] Filter all `.find()`, `.findOne()`, `.updateOne()`, `.deleteOne()` by `company: companyId`
- [ ] Use `attachTenantContext` middleware on ALL protected routes
- [ ] Validate resource ownership before returning/modifying
- [ ] Log data access when `auditLoggingEnabled` is true
- [ ] Use company settings for payroll, leave, security policies
- [ ] Sanitize user input to prevent query injection

### ❌ DON'T
- [ ] Query without company filter (data leak!)
- [ ] Skip `attachTenantContext` middleware
- [ ] Trust client-sent company_id (use only from authenticated user)
- [ ] Skip authorization checks based on role
- [ ] Log sensitive data (salaries, personal info)
- [ ] Cache data across different companies

## Testing Multi-Tenancy

### Test Case 1: Cross-Company Access Prevention
```bash
# Company A User tries to access Company B's employee
GET /api/employees/COMPANY_B_EMP_ID
Authorization: Bearer COMPANY_A_TOKEN

# Result: Should return 404 or 403 (not found/forbidden)
```

### Test Case 2: Company Filter in List Query
```bash
# Company A gets employee list
GET /api/employees?limit=100
Authorization: Bearer COMPANY_A_TOKEN

# Verify: All returned employees have company = Company A's ID
```

### Test Case 3: Settings Isolation
```typescript
// Company A changes salary payment day to 15th
PATCH /api/company/settings
{ salaryPaymentDay: 15 }

// Should NOT affect Company B's settings
// Verify in DB: Each company has independent settings
```

## API Response Examples

### Success: Authorized Access
```json
{
  "success": true,
  "data": {
    "_id": "emp123",
    "firstName": "John",
    "company": "comp_A_id",
    "startDate": "2024-01-15"
  }
}
```

### Failure: Cross-Company Access Attempt
```json
{
  "success": false,
  "message": "Resource not found",
  "code": "TENANT_ISOLATION_VIOLATION"
}
```

### Failure: Invalid Token Company
```json
{
  "success": false,
  "message": "Company access violation",
  "code": "TOKEN_COMPANY_MISMATCH"
}
```

## Monitoring & Logging

Enable audit logging to track:
- Who accessed what data
- When data was modified
- Cross-company access attempts (security threats)

```typescript
// In controllers when auditLoggingEnabled = true
if (req.company.settings.auditLoggingEnabled) {
  logger.info(`[AUDIT] User ${req.user._id} accessed Employee ${id}`, {
    company: req.companyId,
    action: 'read_employee',
    timestamp: new Date()
  });
}
```

## Migration Guide

### Updating Existing Controllers
1. Add `req: TenantRequest` parameter (includes companyId)
2. All queries add `.find({ company: req.companyId, ... })`
3. All creates add `company: req.companyId` to document
4. Test with two companies to verify isolation

### Example Migration
```typescript
// BEFORE (vulnerable to data leak)
export const getEmployee = async (req: any, res: Response) => {
  const employee = await Employee.findById(req.params.id);
  res.json(employee);
};

// AFTER (secure multi-tenant)
export const getEmployee = async (req: TenantRequest, res: Response) => {
  const employee = await Employee.findOne({
    _id: req.params.id,
    company: req.companyId  // Added company filter
  });
  if (!employee) return res.status(404).json({ message: 'Not found' });
  res.json(employee);
};
```

## Conclusion
This multi-tenancy implementation ensures:
- ✓ Complete data isolation between companies
- ✓ No cross-company access possible
- ✓ Consistent security across all endpoints
- ✓ Configurable company-level policies
- ✓ Audit trail for compliance

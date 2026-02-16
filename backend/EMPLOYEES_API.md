# Employee Management API Documentation

## Overview

The Employee Management API provides complete CRUD operations for managing employees with advanced features including search, filtering, pagination, bulk import, and file uploads.

---

## Quick Reference

All endpoints require authentication via JWT token in `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth Role | Purpose |
|--------|----------|-----------|---------|
| POST | `/api/employees` | COMPANY_ADMIN, MANAGER | Create employee |
| GET | `/api/employees` | COMPANY_ADMIN, MANAGER, EMPLOYEE | List employees |
| GET | `/api/employees/:id` | COMPANY_ADMIN, MANAGER, EMPLOYEE | Get single employee |
| PUT | `/api/employees/:id` | COMPANY_ADMIN, MANAGER | Update employee |
| DELETE | `/api/employees/:id` | COMPANY_ADMIN | Soft delete employee |
| POST | `/api/employees/:id/documents` | COMPANY_ADMIN, MANAGER, EMPLOYEE | Upload document |
| POST | `/api/employees/import/csv` | COMPANY_ADMIN | Bulk import from CSV |

---

## Detailed Endpoints

### 1. Create Employee

**POST** `/api/employees`

Create a new employee. Only users with COMPANY_ADMIN or MANAGER role can create employees.

**Authentication:** Required (Bearer token)  
**Authorization:** COMPANY_ADMIN, MANAGER  
**Content-Type:** application/json

#### Request Body

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "employeeId": "EMP-001",
  "phone": "+1-555-0123",
  "position": "Senior Developer",
  "department": "507f1f77bcf86cd799439012",
  "manager": "507f1f77bcf86cd799439013",
  "employmentType": "FULL_TIME",
  "startDate": "2024-01-15",
  "dob": "1990-05-20",
  "gender": "MALE",
  "address": "123 Main St",
  "city": "San Francisco",
  "state": "CA",
  "zipCode": "94105",
  "country": "USA",
  "maritalStatus": "MARRIED",
  "emergencyContacts": [
    {
      "name": "Jane Doe",
      "relationship": "Spouse",
      "phone": "+1-555-0124",
      "email": "jane.doe@company.com"
    }
  ]
}
```

**Required Fields:**
- `firstName` (string, 2-50 chars)
- `lastName` (string, 2-50 chars)
- `email` (string, valid email)
- `employeeId` (string, 2-20 chars, uppercase/numbers/hyphens only, unique per company)

**Optional Fields:**
- `phone` (string)
- `position` (string, max 100 chars)
- `department` (MongoDB ObjectId)
- `manager` (MongoDB ObjectId)
- `employmentType` (FULL_TIME, PART_TIME, CONTRACT, TEMPORARY) - default: FULL_TIME
- `startDate` (ISO8601 date) - default: today
- `dob` (ISO8601 date) - validated: employee must be 18+
- `gender` (MALE, FEMALE, OTHER)
- `address`, `city`, `state`, `zipCode`, `country` (strings)
- `maritalStatus` (SINGLE, MARRIED, DIVORCED, WIDOWED)
- `emergencyContacts` (array of objects with name, relationship, phone, email)

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Employee created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "email": "john.doe@company.com",
    "employeeId": "EMP-001",
    "phone": "+1-555-0123",
    "position": "Senior Developer",
    "department": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Engineering"
    },
    "manager": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Jane Manager"
    },
    "employmentType": "FULL_TIME",
    "startDate": "2024-01-15T00:00:00.000Z",
    "company": "507f1f77bcf86cd799439010",
    "isArchived": false,
    "createdAt": "2026-02-08T10:30:00.000Z",
    "updatedAt": "2026-02-08T10:30:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Missing or invalid fields
```json
{
  "success": false,
  "message": "Missing required fields: firstName, lastName, email, employeeId"
}
```

**409 Conflict** - Email or Employee ID already exists
```json
{
  "success": false,
  "message": "Email 'john.doe@company.com' already registered in this company"
}
```

---

### 2. List Employees

**GET** `/api/employees`

Retrieve paginated list of employees with optional search, filtering, and sorting.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN, MANAGER, EMPLOYEE  
**Content-Type:** application/json

#### Query Parameters

| Parameter | Type | Default | Max | Description |
|-----------|------|---------|-----|-------------|
| `q` | string | - | 100 | Search query (firstName, lastName, email, employeeId, position) |
| `department` | ObjectId | - | - | Filter by department ID |
| `employmentType` | string | - | - | Filter by FULL_TIME, PART_TIME, CONTRACT, or TEMPORARY |
| `page` | number | 1 | - | Page number |
| `limit` | number | 20 | 100 | Items per page |

#### Example Requests

```bash
# Get first page with default limit
GET /api/employees

# Search by name
GET /api/employees?q=john

# Filter by department
GET /api/employees?department=507f1f77bcf86cd799439012

# Filter by employment type
GET /api/employees?employmentType=FULL_TIME

# Combined filters with pagination
GET /api/employees?q=developer&department=507f1f77bcf86cd799439012&employmentType=FULL_TIME&page=2&limit=50

# Search with pagination
GET /api/employees?q=john&page=3&limit=25
```

#### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "firstName": "John",
      "lastName": "Doe",
      "fullName": "John Doe",
      "email": "john.doe@company.com",
      "employeeId": "EMP-001",
      "position": "Senior Developer",
      "department": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Engineering"
      },
      "employmentType": "FULL_TIME",
      "isArchived": false,
      "createdAt": "2026-02-08T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8,
    "hasMore": true
  }
}
```

---

### 3. Get Single Employee

**GET** `/api/employees/:id`

Retrieve detailed information for a specific employee.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN, MANAGER, EMPLOYEE  
**Parameters:**
- `id` (MongoDB ObjectId) - Employee ID

#### Example Request

```bash
GET /api/employees/507f1f77bcf86cd799439014
```

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "email": "john.doe@company.com",
    "phone": "+1-555-0123",
    "employeeId": "EMP-001",
    "position": "Senior Developer",
    "department": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Engineering",
      "manager": "507f1f77bcf86cd799439013"
    },
    "manager": {
      "_id": "507f1f77bcf86cd799439013",
      "firstName": "Jane",
      "lastName": "Manager"
    },
    "employmentType": "FULL_TIME",
    "startDate": "2024-01-15T00:00:00.000Z",
    "dob": "1990-05-20T00:00:00.000Z",
    "gender": "MALE",
    "address": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zipCode": "94105",
    "country": "USA",
    "maritalStatus": "MARRIED",
    "emergencyContacts": [
      {
        "name": "Jane Doe",
        "relationship": "Spouse",
        "phone": "+1-555-0124"
      }
    ],
    "documents": [
      {
        "_id": "607f1f77bcf86cd799439015",
        "filename": "resume.pdf",
        "size": 245000,
        "mimetype": "application/pdf",
        "uploadedAt": "2026-02-08T09:00:00.000Z"
      }
    ],
    "isArchived": false,
    "createdAt": "2026-02-08T10:30:00.000Z",
    "updatedAt": "2026-02-08T10:30:00.000Z"
  }
}
```

#### Error Response

**404 Not Found**
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

### 4. Update Employee

**PUT** `/api/employees/:id`

Update employee information. Cannot update: `employeeId`, `company`, `isArchived`.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN, MANAGER  
**Parameters:**
- `id` (MongoDB ObjectId) - Employee ID
**Content-Type:** application/json

#### Request Body

Any fields can be updated (except immutable fields):

```json
{
  "firstName": "Jonathan",
  "position": "Lead Developer",
  "department": "507f1f77bcf86cd799439011",
  "phone": "+1-555-0125"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Employee updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "firstName": "Jonathan",
    "lastName": "Doe",
    "fullName": "Jonathan Doe",
    "email": "john.doe@company.com",
    "employeeId": "EMP-001",
    "phone": "+1-555-0125",
    "position": "Lead Developer",
    "department": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Engineering Leadership"
    },
    "updatedAt": "2026-02-08T11:00:00.000Z"
  }
}
```

#### Error Responses

**400 Bad Request** - Invalid field values
```json
{
  "success": false,
  "message": "Invalid department ID"
}
```

**409 Conflict** - Email already in use
```json
{
  "success": false,
  "message": "Email 'another@company.com' already registered in this company"
}
```

---

### 5. Delete Employee (Soft Delete)

**DELETE** `/api/employees/:id`

Archive an employee (soft delete). Sets `isArchived` to true and records `endDate`.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN only  
**Parameters:**
- `id` (MongoDB ObjectId) - Employee ID

#### Example Request

```bash
DELETE /api/employees/507f1f77bcf86cd799439014
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Employee archived successfully"
}
```

#### Error Response

**404 Not Found**
```json
{
  "success": false,
  "message": "Employee not found"
}
```

---

### 6. Upload Employee Document

**POST** `/api/employees/:id/documents`

Upload a document (file) for an employee.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN, MANAGER, EMPLOYEE  
**Parameters:**
- `id` (MongoDB ObjectId) - Employee ID
**Content-Type:** multipart/form-data

#### Request

```bash
curl -X POST http://localhost:5000/api/employees/507f1f77bcf86cd799439014/documents \
  -H "Authorization: Bearer <token>" \
  -F "file=@resume.pdf"
```

**Allowed File Types:** PDF, Word, Excel, CSV, JPG, PNG, GIF  
**Max File Size:** 50MB

#### Response (201 Created)

```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "data": {
    "_id": "607f1f77bcf86cd799439015",
    "filename": "resume.pdf",
    "path": "uploads/1707400800000-resume.pdf",
    "mimetype": "application/pdf",
    "size": 245000,
    "employee": "507f1f77bcf86cd799439014",
    "company": "507f1f77bcf86cd799439010",
    "uploadedBy": "507f1f77bcf86cd799439011",
    "createdAt": "2026-02-08T10:30:00.000Z"
  }
}
```

#### Error Response

**400 Bad Request**
```json
{
  "success": false,
  "message": "File type application/exe not allowed"
}
```

---

### 7. Bulk Import Employees

**POST** `/api/employees/import/csv`

Import multiple employees from a CSV file.

**Authentication:** Required  
**Authorization:** COMPANY_ADMIN only  
**Content-Type:** multipart/form-data

#### Request

```bash
curl -X POST http://localhost:5000/api/employees/import/csv \
  -H "Authorization: Bearer <token>" \
  -F "file=@employees.csv"
```

#### CSV Format

**Required Columns** (at least one naming variation):
- `firstName` / `first_name` / `First_Name`
- `lastName` / `last_name` / `Last_Name`
- `email` / `Email`
- `employeeId` / `employee_id` / `Employee_ID`

**Optional Columns:**
- `phone` / `Phone`
- `position` / `Position`
- `department` / `Department` (accepts department name or ID)
- `startDate` / `start_date` / `Start_Date`
- `employmentType` / `employment_type` / `Employment_Type`

**Example CSV:**

```csv
firstName,lastName,email,employeeId,phone,position,department,employmentType
John,Doe,john.doe@company.com,EMP-001,555-0123,Senior Developer,Engineering,FULL_TIME
Jane,Smith,jane.smith@company.com,EMP-002,555-0124,Product Manager,Product,FULL_TIME
Bob,Johnson,bob.johnson@company.com,EMP-003,555-0125,Designer,Design,PART_TIME
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Import complete: 50 employees created",
  "data": {
    "imported": 50,
    "failed": 2,
    "total": 52,
    "failedRows": [
      {
        "row": 10,
        "error": "Missing required fields: firstName, lastName, email, employeeId"
      },
      {
        "row": 35,
        "error": "Email already exists in this company"
      }
    ]
  }
}
```

#### Error Responses

**400 Bad Request** - No file provided
```json
{
  "success": false,
  "message": "CSV file is required"
}
```

**400 Bad Request** - Empty CSV
```json
{
  "success": false,
  "message": "CSV file is empty"
}
```

---

## Response Structure

All endpoints follow a consistent response structure:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}  // or [] for list endpoints
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

### List Response
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "hasMore": true
  }
}
```

---

## Error Handling

All errors follow HTTP status codes:

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | OK | Successful GET request |
| 201 | Created | Successful POST request |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Employee doesn't exist |
| 409 | Conflict | Duplicate email/employeeId |
| 500 | Server Error | Internal server error |

---

## Multi-Tenancy & Security

- All employees are scoped to the authenticated user's company
- Users cannot access employees from other companies
- Archived employees can only be viewed by COMPANY_ADMIN
- Soft deletes preserve data history

---

## Filtering & Search Examples

**Search by name:**
```
GET /api/employees?q=john
```

**Filter by department:**
```
GET /api/employees?department=507f1f77bcf86cd799439012
```

**Filter by employment type:**
```
GET /api/employees?employmentType=FULL_TIME
```

**Multiple filters:**
```
GET /api/employees?q=developer&employmentType=FULL_TIME&page=2&limit=50
```

---

## Validation Rules

| Field | Rules |
|-------|-------|
| `firstName` | 2-50 chars, required |
| `lastName` | 2-50 chars, required |
| `email` | Valid email format, unique per company |
| `employeeId` | 2-20 chars, uppercase/numbers/hyphens, unique per company, required |
| `phone` | Valid phone format (optional) |
| `position` | Max 100 chars |
| `dob` | Valid date, employee must be 18+, not future date |
| `employmentType` | One of: FULL_TIME, PART_TIME, CONTRACT, TEMPORARY |
| `gender` | One of: MALE, FEMALE, OTHER |
| `maritalStatus` | One of: SINGLE, MARRIED, DIVORCED, WIDOWED |
| `emergencyContacts` | Must have name, phone, relationship |

---

## Rate Limits

Not currently implemented. Recommended for production:
- 100 requests per minute for most endpoints
- 10 requests per minute for import endpoint
- 500 requests per minute for list endpoint

---

## Pagination Best Practices

1. Default limit is 20, maximum is 100
2. Always check `hasMore` to implement infinite scroll
3. Request size should match UI display (avoid over-fetching)
4. For large datasets (10K+ records), use indexed search fields

---

## CSV Import Best Practices

1. Validate CSV format before uploading
2. Match expected column headers exactly (case-sensitive for optional variations)
3. Test with small batches before importing large datasets
4. Check API response for `failedRows` to identify problematic data
5. Handle duplicates before import
6. Ensure date formats are consistent (ISO8601)

---

## Testing

See `../test-employees-api.sh` for comprehensive testing script covering all endpoints.


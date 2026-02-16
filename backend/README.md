# HR_PAYROLL APP - Backend (Phase 1)

Node.js + Express + TypeScript + MongoDB REST API for the HR Payroll system.

## Quick Start

```bash
cp .env.example .env
# Edit .env with your values (MONGO_URI, JWT_SECRET, etc.)
npm install
npm run dev
```

API runs on http://localhost:5000 by default.

## Features

- **Multi-tenant Architecture**: Each company has isolated data
- **Authentication**: JWT-based user login with 4 roles (SUPER_ADMIN, COMPANY_ADMIN, MANAGER, EMPLOYEE)
- **Employee Management**: Full CRUD + document upload + CSV import
- **Department Management**: Full CRUD
- **Password Reset**: Email-based token reset
- **File Upload**: Store employee documents with Multer
- **Logging**: Winston logger for requests and errors
- **Validation**: Input validation with express-validator
- **Error Handling**: Centralized error handler middleware

## Folder Structure

```
src/
├── index.ts              # Express app setup + routes
├── config/
│   └── db.ts             # MongoDB connection
├── models/
│   ├── User.ts           # User schema + roles
│   ├── Company.ts        # Company schema
│   ├── Employee.ts       # Employee schema (full HR data)
│   ├── Department.ts     # Department schema
│   └── Document.ts       # File reference schema
├── controllers/
│   ├── authController.ts      # Register, login
│   ├── passwordController.ts  # Password reset
│   ├── employeeController.ts  # Employee CRUD + upload + CSV import
│   └── departmentController.ts# Department CRUD
├── routes/
│   ├── auth.ts           # /api/auth routes
│   ├── password.ts       # /api/password routes
│   ├── employees.ts      # /api/employees routes
│   └── departments.ts    # /api/departments routes
├── middleware/
│   ├── auth.ts           # JWT authentication
│   ├── roles.ts          # Role-based authorization
│   └── validate.ts       # Input validation
└── utils/
    ├── logger.ts         # Winston logger
    └── errorHandler.ts   # Global error handler
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register company admin + create company
- `POST /api/auth/login` - User login

### Password Reset
- `POST /api/password/request` - Request reset (sends email)
- `POST /api/password/reset` - Reset password with token

### Employees
- `GET /api/employees?q=...&page=1&limit=20` - List employees (search & pagination)
- `POST /api/employees` - Create employee
- `GET /api/employees/:id` - Get employee detail
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Archive employee
- `POST /api/employees/:id/documents` - Upload document
- `POST /api/employees/import/csv` - Bulk import from CSV

### Departments
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `GET /api/departments/:id` - Get department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

## Database Schemas

### User
```typescript
{
  name: string
  email: string (unique)
  password: string (hashed)
  role: 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE'
  company: ObjectId (ref: Company)
  resetPasswordToken?: string
  resetPasswordExpires?: Date
}
```

### Company
```typescript
{
  name: string
  address?: string
  settings?: object
}
```

### Employee
```typescript
{
  firstName: string
  lastName: string
  email: string
  phone?: string
  dob?: Date
  gender?: string
  address?: string
  employeeId?: string
  position?: string
  department?: ObjectId (ref: Department)
  manager?: ObjectId (ref: User)
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT'
  startDate?: Date
  emergencyContacts?: [{name, relationship, phone}]
  documents?: ObjectId[] (ref: Document)
  company: ObjectId (ref: Company)
  isArchived?: boolean (default: false)
}
```

### Department
```typescript
{
  name: string
  company: ObjectId (ref: Company)
  manager?: ObjectId (ref: User)
}
```

### Document
```typescript
{
  filename: string
  path: string
  mimetype: string
  size: number
  employee?: ObjectId (ref: Employee)
  company: ObjectId (ref: Company)
  uploadedBy?: ObjectId (ref: User)
}
```

## Authentication & Authorization

All protected endpoints require:
- `Authorization: Bearer <JWT_TOKEN>` header
- Token contains: `{id, role, company}`

Role-based access control (middleware):
- `SUPER_ADMIN`: Full access
- `COMPANY_ADMIN`: Manage own company data
- `MANAGER`: Manage team
- `EMPLOYEE`: View own data

Multi-tenancy enforced: all queries include `company` filter.

## Environment Variables

```
MONGO_URI=mongodb://localhost:27017/hr_payroll
JWT_SECRET=your-long-secret-key
PORT=5000
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=info

# Email config for password reset
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=no-reply@yourapp.com
```

## Scripts

```bash
npm run dev      # Start with ts-node-dev (hot reload)
npm run build    # Compile TypeScript to dist/
npm start        # Run production build
```

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing
- **multer**: File upload handling
- **nodemailer**: Email for password reset
- **express-validator**: Input validation
- **morgan**: HTTP request logger
- **winston**: Application logger
- **cors**: Cross-origin requests
- **csv-parser**: CSV import support

## Database Setup

Ensure MongoDB is running:
```bash
mongod
```

Or set MONGO_URI to a remote MongoDB instance (e.g., MongoDB Atlas).

## Next Steps

1. Configure `.env` with your values
2. Ensure MongoDB is accessible at MONGO_URI
3. Run `npm install && npm run dev`
4. Test endpoints with Postman or the React frontend
5. Configure email service for password reset

For more details, see [PROJECT_README.md](../PROJECT_README.md)


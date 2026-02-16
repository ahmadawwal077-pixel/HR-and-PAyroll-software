# HR_PAYROLL APP - Phase 1 Core HR Management System

Complete backend (Node.js/Express/MongoDB) and frontend (React/TypeScript/Tailwind) scaffolding for a multi-tenant HR system.

## Project Structure

```
HR_PAYROLL APP/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── index.ts              # Main app entry
│   │   ├── config/db.ts          # MongoDB connection
│   │   ├── models/               # Mongoose schemas (User, Company, Employee, Department, Document)
│   │   ├── controllers/          # Business logic
│   │   ├── routes/               # API routes (auth, employees, departments, password)
│   │   ├── middleware/           # Auth, roles, validation
│   │   └── utils/                # Logger, error handler
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── README.md
│
└── frontend/          # React + TypeScript + Vite + Tailwind
    ├── src/
    │   ├── main.tsx              # React entry + router
    │   ├── App.tsx               # Routes and layout
    │   ├── pages/                # Login, Register, Dashboard, Employees, Departments
    │   ├── components/           # ProtectedRoute, FileUpload, OrgChart
    │   ├── context/              # AuthContext for state
    │   ├── api/                  # axios client with interceptors
    │   └── styles/               # Tailwind CSS
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.cjs
    ├── postcss.config.cjs
    ├── package.json
    ├── tsconfig.json
    └── README.md
```

## Tech Stack

### Backend
- **Runtime**: Node.js (TypeScript)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with role-based access (SUPER_ADMIN, COMPANY_ADMIN, MANAGER, EMPLOYEE)
- **File Upload**: Multer
- **Email**: Nodemailer (password reset)
- **Logging**: Winston
- **Admin**: CORS, Morgan

### Frontend
- **Framework**: React 18 (TypeScript)
- **Bundler**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios with token interceptors
- **State**: React Context (Auth)

## Core Features (Phase 1)

### 1. Authentication & User Management ✅
- User registration (company admin signup with company creation)
- User login with JWT token
- Password reset via email (token-based)
- Profile management
- Four roles: Super Admin, Company Admin, Manager, Employee
- Role-based access control (RBAC)

### 2. Company & Department Structure ✅
- Company creation during registration
- Department management (create, edit, delete)
- Multi-tenant isolation (data separated by company)
- Department CRUD endpoints and UI

### 3. Employee Management ✅
- Add/edit employee profiles with:
  - Personal info: Full name, email, phone, DOB, gender, address
  - Employment info: Employee ID, position, department, manager, employment type, start date
  - Emergency contacts
  - Documents (upload profile photo, CV, certificates)
- Employee directory with search/filter and pagination
- View individual employee profile
- Soft delete/archive employees
- Document upload and management
- Bulk import employees via CSV

### 4. Organization Chart ✅
- Placeholder component for org chart visualization
- Ready for d3-org-chart integration

### 5. Dashboard & Reporting ✅
- Admin dashboard with company statistics (headcount, department count)
- Quick access links
- Basic reports prep

### 6. Employee Self-Service (ESS) ✅
- Employees view their own profile
- Limited field updates
- Company directory search

## Getting Started

### Prerequisites
- Node.js 16+ and npm
- MongoDB running locally (or configure MONGO_URI)

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm install
npm run dev
```

Backend runs on http://localhost:5000 by default.

API routes:
- `POST /api/auth/register` - Company admin signup
- `POST /api/auth/login` - User login
- `POST /api/password/request` - Request password reset
- `POST /api/password/reset` - Reset password
- `GET/POST /api/employees` - List/create employees
- `GET/PUT/DELETE /api/employees/:id` - Get/update/archive employee
- `POST /api/employees/:id/documents` - Upload document
- `POST /api/employees/import/csv` - Bulk import
- `GET/POST /api/departments` - List/create departments
- `GET/PUT/DELETE /api/departments/:id` - Get/update/delete department

### Frontend Setup

```bash
cd frontend
npm install
npm run start
```

Frontend runs on http://localhost:5173 by default.
Vite proxy routes `/api` requests to http://localhost:5000.

Pages:
- `/login` - User login
- `/register` - Company admin registration
- `/` - Dashboard (protected)
- `/employees` - Employee list with search/pagination
- `/employees/new` - Add employee
- `/employees/:id` - Employee detail with document upload
- `/employees/:id/edit` - Edit employee
- `/departments` - Department list
- `/departments/new` - Add department
- `/departments/:id/edit` - Edit department

## Environment Variables

### Backend (.env)
```
MONGO_URI=mongodb://localhost:27017/hr_payroll
JWT_SECRET=your_secure_secret
PORT=5000
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=info
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=no-reply@yourapp.com
```

### Frontend
- Configured for development with Vite proxy

## Features Implemented

**Phase 1 Core (Complete)**
- ✅ Multi-tenant user/company isolation
- ✅ Role-based access control (4 roles)
- ✅ Employee CRUD with pagination/search
- ✅ Department CRUD
- ✅ File upload (documents)
- ✅ Email-based password reset (scaffolded)
- ✅ JWT token authentication
- ✅ Dashboard with statistics
- ✅ Protected routes and auth context
- ✅ Responsive UI with Tailwind

## Next Steps (Future Phases)

**Phase 2 Options:**
- Implement org-chart visualization (d3-org-chart)
- Add advanced reporting and analytics
- Implement salary/payroll module
- Add attendance tracking
- Integrate document storage (S3, etc.)
- Implement audit logs
- Add email notifications
- Calendar and time-off management
- Performance reviews

**DevOps:**
- Docker containerization
- CI/CD pipeline (GitHub Actions, etc.)
- Production database setup
- Deployment guides

## Troubleshooting

**Backend won't connect to MongoDB:**
- Ensure MongoDB is running: `mongod`
- Check MONGO_URI in .env

**Frontend can't reach API:**
- Ensure backend is running on port 5000
- Check CORS origin in backend/src/index.ts
- Vite proxy should handle `/api` routes automatically

**Token expires:**
- JWT set to 7 days validity; login again to renew

**Password reset emails not sending:**
- Configure EMAIL_* variables in .env
- For Gmail, use app-specific password

## Notes

- Multi-tenancy enforced at data level: `company` field on every document
- Middleware ensures requests only access their tenant's data
- Password hashing with bcryptjs
- Validation with express-validator
- Logging with Winston
- Development uses ts-node-dev for hot reload

---

**Ready to use!** All models, routes, and UI components are in place for Phase 1. Customize as needed.

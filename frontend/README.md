# HR_PAYROLL APP - Frontend (Phase 1)

React + TypeScript + Vite + Tailwind CSS web application for the HR Payroll system.

## Quick Start

```bash
npm install
npm run start
```

App runs on http://localhost:5173 (Vite default port).

Vite is configured to proxy `/api` requests to http://localhost:5000 (backend API).

## Features

- **Authentication**: Login/Register with JWT tokens
- **Dashboard**: Company statistics and quick actions
- **Employee Management**: CRUD operations with pagination, search, and file uploads
- **Department Management**: Create/edit/delete departments
- **Protected Routes**: Role-based access control
- **Responsive Design**: Mobile-friendly Tailwind CSS

## Folder Structure

```
src/
├── main.tsx              # React app entry + Router setup
├── App.tsx               # Routes, navigation, layout
├── pages/
│   ├── Login.tsx         # Login form
│   ├── Register.tsx      # Company registration
│   ├── Dashboard.tsx     # Dashboard with stats
│   ├── EmployeeList.tsx  # Employee table with search/pagination
│   ├── EmployeeForm.tsx  # Add/Edit employee
│   ├── EmployeeDetail.tsx# View employee + document upload
│   ├── DepartmentList.tsx# Department table
│   └── DepartmentForm.tsx# Add/Edit department
├── components/
│   ├── ProtectedRoute.tsx# Wrapper for protected pages
│   ├── FileUpload.tsx    # File upload component
│   └── OrgChart.tsx      # Placeholder org chart
├── context/
│   └── AuthContext.tsx   # Auth state (user, token, logout)
├── api/
│   └── client.ts         # Axios instance with token interceptor
└── styles/
    └── main.css          # Tailwind + global styles
```

## Available Routes

| Route | Component | Protected |
|-------|-----------|-----------|
| `/login` | Login | No |
| `/register` | Register | No |
| `/` | Dashboard | Yes |
| `/employees` | EmployeeList | Yes |
| `/employees/new` | EmployeeForm | Yes |
| `/employees/:id` | EmployeeDetail | Yes |
| `/employees/:id/edit` | EmployeeForm | Yes |
| `/departments` | DepartmentList | Yes |
| `/departments/new` | DepartmentForm | Yes |
| `/departments/:id/edit` | DepartmentForm | Yes |

## Authentication

- Login/register creates a JWT token stored in localStorage
- `AuthContext` provides `useAuth()` hook to access user, token, and logout
- `ProtectedRoute` component ensures only logged-in users access protected pages
- Axios interceptor automatically adds token to all API requests

## Build & Preview

```bash
npm run build    # Create optimized production build
npm run preview  # Preview production build locally
```

## Backend Compatibility

- Expects backend API on http://localhost:5000 (in dev)
- Uses axios with automatic token injection for all requests
- All endpoints expect JWT in `Authorization: Bearer <token>` header

For more info, see [PROJECT_README.md](../PROJECT_README.md)


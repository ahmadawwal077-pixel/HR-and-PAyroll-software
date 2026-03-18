import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import EmployeeList from './pages/EmployeeList'
import EmployeeForm from './pages/EmployeeForm'
import EmployeeDetail from './pages/EmployeeDetail'
import DepartmentList from './pages/DepartmentList'
import DepartmentForm from './pages/DepartmentForm'
import DepartmentHeads from './pages/DepartmentHeads'
import SalaryManagement from './pages/SalaryManagement'
import DeductionDashboard from './pages/DeductionDashboard'
import ReportingDashboard from './pages/ReportingDashboard'
import ManagerDashboard from './pages/ManagerDashboard'
import TeamDirectory from './pages/TeamDirectory'
import ApprovalCenter from './pages/ApprovalCenter'
import TeamCalendar from './pages/TeamCalendar'
import TeamReports from './pages/TeamReports'
import Performance from './pages/Performance'
import ManagerSettings from './pages/ManagerSettings'
import ManagerProfilePage from './pages/ManagerProfilePage'
import EmployeeDashboard from './pages/EmployeeDashboard'
import EmployeeProfilePage from './pages/EmployeeProfilePage'
import PayslipViewer from './pages/PayslipViewer'
import LeaveApplication from './pages/LeaveApplication'
import DocumentManager from './pages/DocumentManager'
import ColleaguesDirectory from './pages/ColleaguesDirectory'
import EmployeeSettings from './pages/EmployeeSettings'
import Messages from './pages/Messages'
import UserProfilePage from './pages/UserProfilePage'
import HRSettings from './pages/HRSettings'
import JobsList from './pages/JobsList'
import ApplicantsList from './pages/ApplicantsList'
import CareersPage from './pages/CareersPage'
import RecruitmentPipeline from './pages/RecruitmentPipeline'
import PipelineStageApplicants from './pages/PipelineStageApplicants'
import RecruitmentPipelineIndex from './pages/RecruitmentPipelineIndex'
import RecruitmentDashboard from './pages/RecruitmentDashboard'
import InterviewScheduler from './pages/InterviewScheduler'
import ProtectedRoute from './components/ProtectedRoute'
// Navbar removed per design request
// Employee top navigation removed per design request

function AppContent(){
  const { token } = useAuth()
  const location = useLocation()
  
  // Check if current route is a manager or employee route
  const isManagerRoute = location.pathname.startsWith('/manager/')
  const isEmployeeRoute = location.pathname.startsWith('/employee/')

  if (!token && !window.location.pathname.includes('register')) {
    return <Routes><Route path="*" element={<Login/>}/></Routes>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* employee top navigation removed */}
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/" element={<ProtectedRoute><Dashboard/></ProtectedRoute>} />
        <Route path="/employees" element={<ProtectedRoute><EmployeeList/></ProtectedRoute>} />
        <Route path="/employees/new" element={<ProtectedRoute><EmployeeForm/></ProtectedRoute>} />
        <Route path="/employees/:id" element={<ProtectedRoute><EmployeeDetail/></ProtectedRoute>} />
        <Route path="/employees/:id/edit" element={<ProtectedRoute><EmployeeForm/></ProtectedRoute>} />
        <Route path="/departments" element={<ProtectedRoute><DepartmentList/></ProtectedRoute>} />
        <Route path="/departments/new" element={<ProtectedRoute><DepartmentForm/></ProtectedRoute>} />
        <Route path="/departments/:id/edit" element={<ProtectedRoute><DepartmentForm/></ProtectedRoute>} />
        <Route path="/department-heads" element={<ProtectedRoute><DepartmentHeads/></ProtectedRoute>} />
        <Route path="/salary" element={<ProtectedRoute><SalaryManagement/></ProtectedRoute>} />
        <Route path="/deductions" element={<ProtectedRoute><DeductionDashboard/></ProtectedRoute>} />
        {/* Org Chart removed */}
        <Route path="/reports" element={<ProtectedRoute><ReportingDashboard/></ProtectedRoute>} />
        
        {/* Manager Routes */}
        <Route path="/manager/dashboard" element={<ProtectedRoute><ManagerDashboard/></ProtectedRoute>} />
        <Route path="/manager/team" element={<ProtectedRoute><TeamDirectory/></ProtectedRoute>} />
        <Route path="/manager/employees/:id" element={<ProtectedRoute><EmployeeDetail/></ProtectedRoute>} />
        <Route path="/manager/approvals" element={<ProtectedRoute><ApprovalCenter/></ProtectedRoute>} />
        <Route path="/manager/calendar" element={<ProtectedRoute><TeamCalendar/></ProtectedRoute>} />
        <Route path="/manager/reports" element={<ProtectedRoute><TeamReports/></ProtectedRoute>} />
        <Route path="/manager/performance" element={<ProtectedRoute><Performance/></ProtectedRoute>} />
        <Route path="/manager/profile" element={<ProtectedRoute><ManagerProfilePage/></ProtectedRoute>} />
        <Route path="/manager/settings" element={<ProtectedRoute><ManagerSettings/></ProtectedRoute>} />

        {/* Employee Self-Service Routes */}
        <Route path="/employee/dashboard" element={<ProtectedRoute><EmployeeDashboard/></ProtectedRoute>} />
        <Route path="/employee/profile" element={<ProtectedRoute><EmployeeProfilePage/></ProtectedRoute>} />
        <Route path="/employee/payslips" element={<ProtectedRoute><PayslipViewer/></ProtectedRoute>} />
        <Route path="/employee/leave" element={<ProtectedRoute><LeaveApplication/></ProtectedRoute>} />
        <Route path="/employee/documents" element={<ProtectedRoute><DocumentManager/></ProtectedRoute>} />
        <Route path="/employee/colleagues" element={<ProtectedRoute><ColleaguesDirectory/></ProtectedRoute>} />
        <Route path="/employee/messages" element={<ProtectedRoute><Messages/></ProtectedRoute>} />
        <Route path="/employee/settings" element={<ProtectedRoute><EmployeeSettings/></ProtectedRoute>} />

        {/* HR/Company Admin Routes */}
        <Route path="/profile" element={<ProtectedRoute><UserProfilePage/></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><HRSettings/></ProtectedRoute>} />
        
        {/* Recruitment/ATS Routes */}
        <Route path="/recruitment/dashboard" element={<ProtectedRoute><RecruitmentDashboard/></ProtectedRoute>} />
        <Route path="/recruitment/jobs" element={<ProtectedRoute><JobsList/></ProtectedRoute>} />
        <Route path="/recruitment/applicants" element={<ProtectedRoute><ApplicantsList/></ProtectedRoute>} />
        <Route path="/recruitment/pipeline" element={<ProtectedRoute><RecruitmentPipelineIndex/></ProtectedRoute>} />
        <Route path="/recruitment/pipeline/:jobId" element={<ProtectedRoute><RecruitmentPipeline/></ProtectedRoute>} />
        <Route path="/recruitment/pipeline/:jobId/stage/:stage" element={<ProtectedRoute><PipelineStageApplicants/></ProtectedRoute>} />
        <Route path="/recruitment/interviews" element={<ProtectedRoute><InterviewScheduler/></ProtectedRoute>} />
        
        {/* Public Routes */}
        <Route path="/careers" element={<CareersPage/>} />
      </Routes>
    </div>
  )
}

export default function App(){
  return (
    <AuthProvider>
      <AppContent/>
    </AuthProvider>
  )
}

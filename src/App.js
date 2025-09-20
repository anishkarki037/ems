import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import EmployeeLayout from './layouts/EmployeeLayout';
import Login from './pages/Login';
import { Employees, Departments, Positions, Reports, LeaveManagement, AttendanceManagement } from './pages/admin';
import AdminDashboard from './pages/admin/Dashboard';
import { Dashboard, Attendance, LeaveApplications, SalaryInfo, Profile, Calendar } from './pages/employee';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="departments" element={<Departments />} />
            <Route path="positions" element={<Positions />} />
            <Route path="leave" element={<LeaveManagement />} />
            <Route path="attendance" element={<AttendanceManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route index element={<Navigate to="dashboard" />} />
          </Route>

          {/* Employee Routes */}
          <Route
            path="/employee"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="leave" element={<LeaveApplications />} />
            <Route path="salary" element={<SalaryInfo />} />
            <Route path="profile" element={<Profile />} />
            <Route index element={<Navigate to="dashboard" />} />
          </Route>

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

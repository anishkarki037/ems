import React, { useState, useEffect } from 'react';
import { 
  Grid, 
  Paper, 
  Typography, 
  List, 
  ListItem, 
  ListItemText, 
  Box,
  Chip,
  CircularProgress
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { employeeService } from '../../services/employeeService';
import { leaveService } from '../../services/leaveService';
import { attendanceService } from '../../services/attendanceService';
import { departmentService } from '../../services/departmentService';
import { LoadingState, ErrorState } from '../../components/common';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    employees: [],
    pendingLeaves: [],
    todayAttendance: [],
    departments: [],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];

        // Fetch all required data in parallel
        const [
          employeesData,
          pendingLeavesData,
          todayAttendanceData,
          departmentsData
        ] = await Promise.all([
          employeeService.getAllEmployees(),
          leaveService.getLeaveApplications({ status: 'pending' }),
          attendanceService.getAttendanceRecords(today, today),
          departmentService.getAllDepartments()
        ]);

        setStats({
          employees: employeesData,
          pendingLeaves: pendingLeavesData,
          todayAttendance: todayAttendanceData,
          departments: departmentsData
        });

        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const { employees, pendingLeaves, todayAttendance, departments } = stats;

  // Calculate statistics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'active').length;
  const presentToday = todayAttendance.filter(a => a.status === 'present').length;
  const lateToday = todayAttendance.filter(a => a.status === 'late').length;

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.firstName}!
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Employee Overview
            </Typography>
            <List>
              <ListItem>
                <ListItemText 
                  primary="Total Employees" 
                  secondary={totalEmployees}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Active Employees" 
                  secondary={activeEmployees}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Leave Requests
            </Typography>
            {pendingLeaves.length > 0 ? (
              <List>
                {pendingLeaves.slice(0, 3).map(leave => {
                  const employee = employees.find(e => e.id === leave.EmployeeId);
                  return (
                    <ListItem key={leave.id}>
                      <ListItemText
                        primary={`${employee?.firstName} ${employee?.lastName}`}
                        secondary={`${leave.type} Leave: ${leave.startDate} to ${leave.endDate}`}
                      />
                      <Chip label="Pending" color="warning" size="small" />
                    </ListItem>
                  );
                })}
              </List>
            ) : (
              <Typography variant="body2">No pending leave requests</Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Today's Attendance
            </Typography>
            <List>
              <ListItem>
                <ListItemText 
                  primary="Present" 
                  secondary={presentToday}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Late" 
                  secondary={lateToday}
                />
              </ListItem>
              <ListItem>
                <ListItemText 
                  primary="Absent" 
                  secondary={totalEmployees - presentToday - lateToday}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Department Overview
            </Typography>
            <List>
              {departments.map(dept => {
                const deptEmployees = employees.filter(e => e.DepartmentId === dept.id);
                return (
                  <ListItem key={dept.id}>
                    <ListItemText
                      primary={dept.name}
                      secondary={`${deptEmployees.length} employees`}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activities
            </Typography>
            <List>
              {pendingLeaves.slice(0, 5).map(leave => {
                const employee = employees.find(e => e.id === leave.EmployeeId);
                return (
                  <ListItem key={leave.id}>
                    <ListItemText
                      primary={`Leave Request: ${employee?.firstName} ${employee?.lastName}`}
                      secondary={new Date(leave.createdAt).toLocaleDateString()}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}
import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  Grid,
  Alert
} from '@mui/material';
import { DataTable, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { attendanceService } from '../../services/attendanceService';
import { useAuth } from '../../contexts/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const currentDate = new Date().toISOString().split('T')[0];
  const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  useEffect(() => {
    fetchAttendanceRecords();
  }, [user.id]);

  const fetchAttendanceRecords = async () => {
    try {
      setLoading(true);
      // Get attendance records for the current month
      const startDate = new Date();
      startDate.setDate(1); // First day of current month
      const endDate = new Date();
      
      const records = await attendanceService.getAttendanceRecords(
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      );
      setData(records);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching attendance records:', err);
      setError('Failed to load attendance records');
      setLoading(false);
    }
  };

  const todayAttendance = data.find(
    a => a.EmployeeId === user.id && a.date === currentDate
  );

  const columns = [
    { id: 'date', label: 'Date', minWidth: 100 },
    { id: 'checkIn', label: 'Check In', minWidth: 100 },
    { id: 'checkOut', label: 'Check Out', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 100 },
  ];

  const handleCheckIn = async () => {
    try {
      setActionError(null);
      await attendanceService.checkIn();
      await fetchAttendanceRecords(); // Refresh the attendance records
    } catch (err) {
      console.error('Error checking in:', err);
      setActionError(err.response?.data?.message || 'Failed to check in');
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionError(null);
      await attendanceService.checkOut();
      await fetchAttendanceRecords(); // Refresh the attendance records
    } catch (err) {
      console.error('Error checking out:', err);
      setActionError(err.response?.data?.message || 'Failed to check out');
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <>
      <PageHeader title="Attendance" />
      
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Today's Attendance
            </Typography>
            {actionError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {actionError}
              </Alert>
            )}
            <Box sx={{ mt: 2 }}>
              {!todayAttendance ? (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleCheckIn}
                >
                  Check In
                </Button>
              ) : !todayAttendance.checkOut ? (
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleCheckOut}
                >
                  Check Out
                </Button>
              ) : (
                <Typography>
                  Checked in at {todayAttendance.checkIn} and checked out at {todayAttendance.checkOut}
                </Typography>
              )}
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="body1">
              Current Date: {currentDate}
            </Typography>
            <Typography variant="body1">
              Current Time: {currentTime}
            </Typography>
            {todayAttendance && (
              <Typography variant="body1" sx={{ mt: 1 }}>
                Status: {todayAttendance.status.charAt(0).toUpperCase() + todayAttendance.status.slice(1)}
              </Typography>
            )}
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Attendance History
      </Typography>
      <DataTable
        columns={columns}
        data={data.filter(a => a.EmployeeId === user.id)}
      />
    </>
  );
}
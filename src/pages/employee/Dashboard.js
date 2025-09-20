import { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Chip,
  Card,
  CardContent,
  LinearProgress
} from '@mui/material';
import { 
  AccessTime as AccessTimeIcon,
  Event as EventIcon,
  Announcement as AnnouncementIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { PageHeader, LoadingState, ErrorState } from '../../components/common';
import { leaveService } from '../../services/leaveService';
import { attendanceService } from '../../services/attendanceService';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for announcements and holidays
const announcements = [
  { id: 1, title: 'Company Picnic', date: '2023-10-15', content: 'Annual company picnic at Central Park' },
  { id: 2, title: 'New Office Policy', date: '2023-09-25', content: 'Updated work from home guidelines' },
];

const holidays = [
  { id: 1, date: '2023-10-02', name: 'Labor Day' },
  { id: 2, date: '2023-10-31', name: 'Halloween' },
  { id: 3, date: '2023-11-23', name: 'Thanksgiving' },
];

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [monthAttendance, setMonthAttendance] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [currentMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Calculate start and end dates for attendance
        const startDate = new Date();
        startDate.setDate(1); // First day of current month
        const endDate = new Date();
        
        // Fetch attendance and leave data
        const [attendanceResponse, leaveResponse] = await Promise.all([
          attendanceService.getAttendanceRecords(
            startDate.toISOString().split('T')[0],
            endDate.toISOString().split('T')[0]
          ),
          leaveService.getLeaveApplications({ status: 'pending' })
        ]);

        setMonthAttendance(attendanceResponse);
        setPendingLeaves(leaveResponse);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.id]);

  // Calculate attendance statistics
  const totalDays = monthAttendance.length;
  const presentDays = monthAttendance.filter(a => a.status === 'present').length;
  const attendancePercentage = totalDays ? (presentDays / totalDays) * 100 : 0;

  // Get upcoming holidays
  const upcomingHolidays = holidays.filter(h => {
    const holidayDate = new Date(h.date);
    const today = new Date();
    return holidayDate >= today;
  }).slice(0, 3);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <>
      <PageHeader title="Dashboard" />
      
      <Grid container spacing={3}>
        {/* Attendance Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AccessTimeIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Monthly Attendance</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Attendance Rate
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={attendancePercentage} 
                sx={{ height: 10, borderRadius: 5, mt: 1 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {presentDays} days present out of {totalDays} working days
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Late Days: {monthAttendance.filter(a => a.status === 'late').length}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Leave Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <EventIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Leave Status</Typography>
            </Box>
            {pendingLeaves.length > 0 ? (
              <List>
                {pendingLeaves.map(leave => (
                  <ListItem key={leave.id}>
                    <ListItemText
                      primary={`${leave.type.charAt(0).toUpperCase() + leave.type.slice(1)} Leave`}
                      secondary={`${leave.startDate} to ${leave.endDate}`}
                    />
                    <Chip label="Pending" color="warning" size="small" />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No pending leave applications
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Upcoming Holidays */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <EventIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Upcoming Holidays</Typography>
            </Box>
            <List>
              {upcomingHolidays.map(holiday => (
                <ListItem key={holiday.id}>
                  <ListItemText
                    primary={holiday.name}
                    secondary={new Date(holiday.date).toLocaleDateString()}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Announcements */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AnnouncementIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Announcements</Typography>
            </Box>
            <List>
              {announcements.map(announcement => (
                <ListItem key={announcement.id}>
                  <Card sx={{ width: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {announcement.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {new Date(announcement.date).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body1">
                        {announcement.content}
                      </Typography>
                    </CardContent>
                  </Card>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
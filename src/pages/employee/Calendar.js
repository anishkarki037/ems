import { useState, useEffect } from 'react';
import {
  Paper,
  Box,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip
} from '@mui/material';
import { PageHeader, LoadingState, ErrorState } from '../../components/common';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAuth } from '../../contexts/AuthContext';
import { leaveService } from '../../services/leaveService';
import { attendanceService } from '../../services/attendanceService';
import { employeeService } from '../../services/employeeService';
import { holidayService } from '../../services/holidayService';

export default function Calendar() {
  const { user } = useAuth();
  const [selectedView, setSelectedView] = useState('all');
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [leaveData, setLeaveData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [employeesData, setEmployeesData] = useState([]);
  const [holidaysData, setHolidaysData] = useState([]);
  
  // Fetch leave, attendance, employee and holiday data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 1); // Last month
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 2); // Next 2 months
        
        // Get basic employee data that's accessible to all users
        const employees = await employeeService.getBasicEmployeeList();
        
        const [leaveResponse, attendanceResponse, holidaysResponse] = await Promise.all([
          leaveService.getLeaveApplications(),
          attendanceService.getAttendanceRecords(
            startDate.toISOString().split('T')[0],
            endDate.toISOString().split('T')[0]
          ),
          holidayService.getHolidaysByDateRange(
            startDate.toISOString().split('T')[0],
            endDate.toISOString().split('T')[0]
          )
        ]);

        setLeaveData(leaveResponse);
        setAttendanceData(attendanceResponse);
        setEmployeesData(employees); // Use the basic employee data we already fetched
        setHolidaysData(holidaysResponse);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching calendar data:', err);
        setError('Failed to load calendar data');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Convert leave applications to calendar events
  const leaveEvents = leaveData.map(leave => {
    return {
      title: `${leave.Employee?.firstName || 'Employee'} ${leave.Employee?.lastName || ''} - ${leave.type} Leave`,
      start: leave.startDate,
      end: leave.endDate,
      color: leave.status === 'approved' ? '#4caf50' : 
             leave.status === 'rejected' ? '#f44336' : '#ff9800',
      extendedProps: {
        type: 'leave',
        status: leave.status,
        employeeId: leave.EmployeeId,
        reason: leave.reason
      }
    };
  });

  // Convert attendance records to calendar events
  const attendanceEvents = attendanceData.map(record => {
    const employee = employeesData.find(e => e.id === record.EmployeeId);
    return {
      title: `${employee?.firstName || 'Employee'} ${employee?.lastName || ''} - ${record.status}`,
      date: record.date,
      color: record.status === 'present' ? '#4caf50' : 
             record.status === 'late' ? '#ff9800' : '#f44336',
      extendedProps: {
        type: 'attendance',
        employeeId: record.EmployeeId,
        checkIn: record.checkIn,
        checkOut: record.checkOut,
        status: record.status
      }
    };
  });

  // Convert holidays to calendar events
  const holidayEvents = holidaysData.map(holiday => ({
    title: holiday.title,
    date: holiday.date,
    color: holiday.color || '#ff9f89',
    extendedProps: {
      type: 'holiday',
      description: holiday.description
    }
  }));

  // Combine all events based on filters
  const getEvents = () => {
    let events = [...holidayEvents];

    if (selectedView === 'all' || selectedView === 'leave') {
      let filteredLeaves = leaveEvents;
      if (selectedTeam !== 'all') {
        filteredLeaves = leaveEvents.filter(event => event.extendedProps.employeeId === user.id);
      }
      events = [...events, ...filteredLeaves];
    }

    if (selectedView === 'all' || selectedView === 'attendance') {
      let filteredAttendance = attendanceEvents;
      if (selectedTeam !== 'all') {
        // In a real app, you would filter by team
        filteredAttendance = attendanceEvents.filter(event => event.extendedProps.employeeId === user.id);
      }
      events = [...events, ...filteredAttendance];
    }

    return events;
  };

  const handleEventClick = (info) => {
    const { event } = info;
    const { type, reason, checkIn, checkOut, status } = event.extendedProps;
    
    let details = '';
    if (type === 'leave') {
      details = `Type: ${event.extendedProps.type} Leave\nStatus: ${event.extendedProps.status}\nReason: ${reason}`;
    } else if (type === 'attendance') {
      details = `Status: ${status}\nCheck In: ${checkIn || 'N/A'}\nCheck Out: ${checkOut || 'N/A'}`;
    } else {
      details = event.title;
    }
    
    alert(details);
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <>
      <PageHeader title="Calendar" />
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Filters
            </Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>View</InputLabel>
              <Select
                value={selectedView}
                label="View"
                onChange={(e) => setSelectedView(e.target.value)}
              >
                <MenuItem value="all">All Events</MenuItem>
                <MenuItem value="leave">Leave Only</MenuItem>
                <MenuItem value="attendance">Attendance Only</MenuItem>
              </Select>
            </FormControl>
            {user.role === 'admin' && (
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  value={selectedTeam}
                  label="Department"
                  onChange={(e) => setSelectedTeam(e.target.value)}
                >
                  <MenuItem value="all">All Departments</MenuItem>
                  {departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Legend
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Chip label="Holiday" sx={{ backgroundColor: '#ff9f89' }} />
              <Chip label="Approved Leave" color="success" />
              <Chip label="Pending Leave" color="warning" />
              <Chip label="Rejected Leave" color="error" />
              <Chip label="Present" color="success" />
              <Chip label="Absent" color="error" />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 2 }}>
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              events={getEvents()}
              eventClick={handleEventClick}
              height="auto"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,dayGridWeek'
              }}
            />
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
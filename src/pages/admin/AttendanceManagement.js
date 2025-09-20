import { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  Chip,
  Box
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { DataTable, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { attendanceService } from '../../services/attendanceService';
import { employeeService } from '../../services/employeeService';

export default function AttendanceManagement() {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState('all');

  useEffect(() => {
    fetchData();
  }, [selectedDate, selectedEmployee]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attendanceData, employeesData] = await Promise.all([
        attendanceService.getAttendanceRecords(
          selectedDate.toISOString().split('T')[0],
          selectedDate.toISOString().split('T')[0],
          selectedEmployee !== 'all' ? selectedEmployee : null
        ),
        employeeService.getAllEmployees()
      ]);
      setData(attendanceData);
      setEmployees(employeesData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching attendance data:', err);
      setError('Failed to load attendance data');
      setLoading(false);
    }
  };

  const columns = [
    { 
      id: 'Employee',
      label: 'Employee',
      minWidth: 170,
      format: (value) => value ? `${value.firstName} ${value.lastName}` : 'N/A'
    },
    { id: 'date', label: 'Date', minWidth: 100 },
    { id: 'checkIn', label: 'Check In', minWidth: 100 },
    { id: 'checkOut', label: 'Check Out', minWidth: 100 },
    { 
      id: 'status',
      label: 'Status',
      minWidth: 100,
      format: (value) => (
        <Chip
          label={value.charAt(0).toUpperCase() + value.slice(1)}
          color={
            value === 'present' ? 'success' :
            value === 'late' ? 'warning' :
            'error'
          }
          size="small"
        />
      )
    }
  ];

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
  };

  const handleEmployeeChange = (event) => {
    setSelectedEmployee(event.target.value);
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <>
      <PageHeader title="Attendance Management" />

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <DatePicker
              label="Select Date"
              value={selectedDate}
              onChange={handleDateChange}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              select
              label="Employee"
              value={selectedEmployee}
              onChange={handleEmployeeChange}
            >
              <MenuItem value="all">All Employees</MenuItem>
              {employees.map((employee) => (
                <MenuItem key={employee.id} value={employee.id}>
                  {`${employee.firstName} ${employee.lastName}`}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Box>

      <DataTable
        columns={columns}
        data={data}
      />
    </>
  );
}
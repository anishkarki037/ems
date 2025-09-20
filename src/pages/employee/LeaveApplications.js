import { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  Chip,
} from '@mui/material';
import { DataTable, FormDialog, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { leaveService } from '../../services/leaveService';
import { useAuth } from '../../contexts/AuthContext';

export default function LeaveApplications() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLeaveApplications();
  }, [user.id]);

  const fetchLeaveApplications = async () => {
    try {
      setLoading(true);
      const response = await leaveService.getLeaveApplications();
      setData(response);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching leave applications:', err);
      setError('Failed to load leave applications');
      setLoading(false);
    }
  };

  const leaveTypes = [
    { value: 'annual', label: 'Annual Leave' },
    { value: 'sick', label: 'Sick Leave' },
    { value: 'personal', label: 'Personal Leave' },
    { value: 'unpaid', label: 'Unpaid Leave' },
  ];

  const columns = [
    { id: 'startDate', label: 'Start Date', minWidth: 100 },
    { id: 'endDate', label: 'End Date', minWidth: 100 },
    { 
      id: 'type', 
      label: 'Leave Type', 
      minWidth: 130,
      format: (value) => value.charAt(0).toUpperCase() + value.slice(1)
    },
    { 
      id: 'status', 
      label: 'Status', 
      minWidth: 100,
      format: (value) => (
        <Chip
          label={value.charAt(0).toUpperCase() + value.slice(1)}
          color={
            value === 'approved' ? 'success' :
            value === 'rejected' ? 'error' :
            'warning'
          }
          size="small"
        />
      )
    },
    { id: 'reason', label: 'Reason', minWidth: 200 }
  ];

  const handleAdd = () => {
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const leaveData = {
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
      type: formData.get('type'),
      reason: formData.get('reason'),
    };

    try {
      await leaveService.submitLeave(leaveData);
      await fetchLeaveApplications(); // Refresh the list
      setOpen(false);
    } catch (err) {
      console.error('Error submitting leave application:', err);
      // You might want to show an error message to the user here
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
      <PageHeader title="Leave Applications" onAdd={handleAdd} />
      
      <DataTable
        columns={columns}
        data={data.filter(l => l.EmployeeId === user.id)}
      />

      <FormDialog
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title="Apply for Leave"
      >
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="Start Date"
            name="startDate"
            type="date"
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="End Date"
            name="endDate"
            type="date"
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            select
            label="Leave Type"
            name="type"
            defaultValue=""
          >
            {leaveTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                {type.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            label="Reason"
            name="reason"
            multiline
            rows={3}
          />
        </Grid>
      </FormDialog>
    </>
  );
}
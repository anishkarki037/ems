import { useState, useEffect } from 'react';
import {
  Button,
  ButtonGroup,
  Chip,
  Box,
  Tabs,
  Tab
} from '@mui/material';
import { DataTable, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { leaveService } from '../../services/leaveService';

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

export default function LeaveManagement() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchLeaveApplications();
  }, []);

  useEffect(() => {
      let filtered = data;
      if (tabValue === 1) {
          filtered = data.filter(item => item.status === 'pending');
      } else if (tabValue === 2) {
          filtered = data.filter(item => item.status === 'approved');
      } else if (tabValue === 3) {
          filtered = data.filter(item => item.status === 'rejected');
      }
      setFilteredData(filtered);
  }, [data, tabValue]);


  const fetchLeaveApplications = async () => {
    try {
      setLoading(true);
      const response = await leaveService.getLeaveApplications();
      setData(response);
      setFilteredData(response);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching leave applications:', err);
      setError('Failed to load leave applications');
      setLoading(false);
    }
  };
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const columns = [
    {
      id: 'Employee',
      label: 'Employee',
      minWidth: 170,
      format: (value) => value ? `${value.firstName} ${value.lastName}` : 'N/A'
    },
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
    { id: 'reason', label: 'Reason', minWidth: 200 },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 200,
      align: 'right',
      format: (_, row) => row.status === 'pending' ? (
        <ButtonGroup size="small">
          <Button
            variant="contained"
            color="success"
            onClick={() => handleStatusChange(row.id, 'approved')}
          >
            Approve
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => handleStatusChange(row.id, 'rejected')}
          >
            Reject
          </Button>
        </ButtonGroup>
      ) : null
    }
  ];

  const handleStatusChange = async (leaveId, newStatus) => {
    try {
      await leaveService.updateLeaveStatus(leaveId, { status: newStatus });
      await fetchLeaveApplications(); // Refresh the list
    } catch (err) {
      console.error('Error updating leave status:', err);
      setError('Failed to update leave status');
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader title="Leave Applications Management" />
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="leave status tabs">
          <Tab label="All" {...a11yProps(0)} />
          <Tab label="Pending" {...a11yProps(1)} />
          <Tab label="Approved" {...a11yProps(2)} />
          <Tab label="Rejected" {...a11yProps(3)} />
        </Tabs>
      </Box>
      <DataTable
        columns={columns}
        data={filteredData}
      />
    </>
  );
}

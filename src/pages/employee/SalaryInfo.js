import { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Grid,
  Box,
  Divider
} from '@mui/material';
import { PageHeader, LoadingState } from '../../components/common';
import { employees } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';

export default function SalaryInfo() {
  const { user } = useAuth();
  const [employeeData, setEmployeeData] = useState(null);

  useEffect(() => {
    // Simulate API call to get employee data
    const employee = employees.find(e => e.id === user.id);
    setEmployeeData(employee);
  }, [user.id]);

  if (!employeeData) {
    return <LoadingState />;
  }

  // Calculate mock deductions and net salary
  const deductions = {
    tax: employeeData.salary * 0.2,
    insurance: 200,
    pension: employeeData.salary * 0.05
  };

  const totalDeductions = Object.values(deductions).reduce((a, b) => a + b, 0);
  const netSalary = employeeData.salary - totalDeductions;

  const SalaryItem = ({ label, value, isTotal }) => (
    <Box sx={{ py: 1 }}>
      <Grid container justifyContent="space-between">
        <Grid item>
          <Typography color={isTotal ? 'primary' : 'textPrimary'} variant={isTotal ? 'h6' : 'body1'}>
            {label}
          </Typography>
        </Grid>
        <Grid item>
          <Typography color={isTotal ? 'primary' : 'textPrimary'} variant={isTotal ? 'h6' : 'body1'}>
            ${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );

  return (
    <>
      <PageHeader title="Salary Information" />
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Salary Breakdown
            </Typography>
            <SalaryItem label="Basic Salary" value={employeeData.salary} />
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" gutterBottom>
              Deductions
            </Typography>
            <SalaryItem label="Tax (20%)" value={deductions.tax} />
            <SalaryItem label="Insurance" value={deductions.insurance} />
            <SalaryItem label="Pension (5%)" value={deductions.pension} />
            <Divider sx={{ my: 2 }} />
            <SalaryItem label="Total Deductions" value={totalDeductions} />
            <Divider sx={{ my: 2 }} />
            <SalaryItem label="Net Salary" value={netSalary} isTotal />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                Payment Method: Direct Deposit
              </Typography>
              <Typography variant="body1" gutterBottom>
                Payment Date: Last working day of each month
              </Typography>
              <Typography variant="body1">
                Payment Status: Processed
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
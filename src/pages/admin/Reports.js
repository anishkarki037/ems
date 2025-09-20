import { Grid, Paper, Typography } from '@mui/material';
import { PageHeader } from '../../components/common';
import { employees, departments, attendance } from '../../data/mockData';

export default function Reports() {
  const totalEmployees = employees.length;
  const totalDepartments = departments.length;
  const presentToday = attendance.filter(a => 
    a.date === new Date().toISOString().split('T')[0] && 
    a.status === 'present'
  ).length;

  const cards = [
    { title: 'Total Employees', value: totalEmployees },
    { title: 'Total Departments', value: totalDepartments },
    { title: 'Present Today', value: presentToday },
    { title: 'On Leave', value: totalEmployees - presentToday },
  ];

  return (
    <>
      <PageHeader title="Reports Dashboard" />
      
      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Paper
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography variant="h3" component="div">
                {card.value}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {card.title}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </>
  );
}
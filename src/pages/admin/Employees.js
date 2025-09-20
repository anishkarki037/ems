import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import { DataTable, FormDialog, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';

export default function Employees() {
  const [data, setData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [employeesData, departmentsData] = await Promise.all([
        employeeService.getAllEmployees(),
        departmentService.getAllDepartments()
      ]);
      setData(employeesData);
      setDepartments(departmentsData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load employees data');
      setLoading(false);
    }
  };

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'firstName', label: 'First Name', minWidth: 100 },
    { id: 'lastName', label: 'Last Name', minWidth: 100 },
    { id: 'email', label: 'Email', minWidth: 170 },
    {
      id: 'Department',
      label: 'Department',
      minWidth: 130,
      format: (value) => value?.name || 'N/A'
    },
    { id: 'position', label: 'Position', minWidth: 130 },
    { id: 'joinDate', label: 'Join Date', minWidth: 100 },
    {
      id: 'salary',
      label: 'Salary',
      minWidth: 100,
      format: (value) => value?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || 'N/A'
    },
  ];

  const handleAdd = () => {
    setEditingEmployee(null);
    setOpen(true);
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setOpen(true);
  };

  const handleDelete = async (employee) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.deleteEmployee(employee.id);
        await fetchData(); // Refresh the list
      } catch (err) {
        console.error('Error deleting employee:', err);
        // You might want to show an error message to the user here
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const employeeData = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      DepartmentId: Number(formData.get('department')),
      position: formData.get('position'),
      joinDate: formData.get('joinDate'),
      salary: Number(formData.get('salary')),
      password: formData.get('password') // For new employees
    };

    try {
      if (editingEmployee) {
        await employeeService.updateEmployee(editingEmployee.id, employeeData);
      } else {
        await employeeService.createEmployee(employeeData);
      }
      await fetchData(); // Refresh the list
      setOpen(false);
    } catch (err) {
      console.error('Error saving employee:', err);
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
      <PageHeader title="Employees" onAdd={handleAdd} />
      
      <DataTable
        columns={columns}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <FormDialog
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
      >
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="First Name"
            name="firstName"
            defaultValue={editingEmployee?.firstName}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="Last Name"
            name="lastName"
            defaultValue={editingEmployee?.lastName}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            label="Email"
            name="email"
            type="email"
            defaultValue={editingEmployee?.email}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            select
            label="Department"
            name="department"
            defaultValue={editingEmployee?.department || ''}
          >
            {departments.map((dept) => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        {!editingEmployee && (
  <Grid item xs={12}>
    <TextField
      fullWidth
      required
      label="Password"
      name="password"
      type="password"
    />
  </Grid>
)}
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="Position"
            name="position"
            defaultValue={editingEmployee?.position || ''}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="Join Date"
            name="joinDate"
            type="date"
              defaultValue={editingEmployee?.joinDate?.split('T')[0] || new Date().toISOString().split('T')[0]}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            required
            label="Salary"
            name="salary"
            type="number"
            defaultValue={editingEmployee?.salary}
          />
        </Grid>
      </FormDialog>
    </>
  );
}
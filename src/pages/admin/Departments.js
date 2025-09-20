import { useState, useEffect } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import { DataTable, FormDialog, PageHeader, LoadingState, ErrorState } from '../../components/common';
import { departmentService } from '../../services/departmentService';
import { employeeService } from '../../services/employeeService';

export default function Departments() {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [departmentsData, employeesData] = await Promise.all([
        departmentService.getAllDepartments(),
        employeeService.getAllEmployees()
      ]);
      setData(departmentsData);
      setEmployees(employeesData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load departments data');
      setLoading(false);
    }
  };

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Name', minWidth: 170 },
    { id: 'description', label: 'Description', minWidth: 230 },
    {
      id: 'manager',
      label: 'Manager',
      minWidth: 170,
      format: (value) => value ? `${value.firstName} ${value.lastName}` : 'N/A'
    }
  ];

  const handleAdd = () => {
    setEditingDepartment(null);
    setOpen(true);
  };

  const handleEdit = (department) => {
    setEditingDepartment(department);
    setOpen(true);
  };

  const handleDelete = async (department) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentService.deleteDepartment(department.id);
        await fetchData(); // Refresh the list
      } catch (err) {
        console.error('Error deleting department:', err);
        setError('Failed to delete department');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const departmentData = {
      name: formData.get('name'),
      description: formData.get('description'),
      managerId: formData.get('managerId')
    };

    try {
      if (editingDepartment) {
        await departmentService.updateDepartment(editingDepartment.id, departmentData);
      } else {
        await departmentService.createDepartment(departmentData);
      }
      await fetchData(); // Refresh the list
      setOpen(false);
    } catch (err) {
      console.error('Error saving department:', err);
      setError('Failed to save department');
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader title="Departments" onAdd={handleAdd} />
      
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
        title={editingDepartment ? 'Edit Department' : 'Add Department'}
      >
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            label="Name"
            name="name"
            defaultValue={editingDepartment?.name}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            label="Description"
            name="description"
            multiline
            rows={3}
            defaultValue={editingDepartment?.description}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            select
            required
            label="Department Manager"
            name="managerId"
            defaultValue={editingDepartment?.managerId || ''}
          >
            {employees.map((employee) => (
              <MenuItem key={employee.id} value={employee.id}>
                {`${employee.firstName} ${employee.lastName}`}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </FormDialog>
    </>
  );
}
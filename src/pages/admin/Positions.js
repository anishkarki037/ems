import { useState } from 'react';
import { Grid, TextField, MenuItem } from '@mui/material';
import { DataTable, FormDialog, PageHeader } from '../../components/common';
import { positions, departments } from '../../data/mockData';

export default function Positions() {
  const [data, setData] = useState(positions);
  const [open, setOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'title', label: 'Title', minWidth: 170 },
    {
      id: 'department',
      label: 'Department',
      minWidth: 130,
      format: (value) => departments.find(d => d.id === value)?.name
    },
  ];

  const handleAdd = () => {
    setEditingPosition(null);
    setOpen(true);
  };

  const handleEdit = (position) => {
    setEditingPosition(position);
    setOpen(true);
  };

  const handleDelete = (position) => {
    if (window.confirm('Are you sure you want to delete this position?')) {
      setData(data.filter(p => p.id !== position.id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const positionData = {
      id: editingPosition ? editingPosition.id : data.length + 1,
      title: formData.get('title'),
      department: Number(formData.get('department')),
    };

    if (editingPosition) {
      setData(data.map(p => p.id === positionData.id ? positionData : p));
    } else {
      setData([...data, positionData]);
    }
    setOpen(false);
  };

  return (
    <>
      <PageHeader title="Positions" onAdd={handleAdd} />
      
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
        title={editingPosition ? 'Edit Position' : 'Add Position'}
      >
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            label="Title"
            name="title"
            defaultValue={editingPosition?.title}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            select
            label="Department"
            name="department"
            defaultValue={editingPosition?.department || ''}
          >
            {departments.map((dept) => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </FormDialog>
    </>
  );
}
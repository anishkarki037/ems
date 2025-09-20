import { Alert, AlertTitle } from '@mui/material';

export default function ErrorAlert({ error }) {
  if (!error) return null;

  return (
    <Alert severity="error" sx={{ mb: 2 }}>
      <AlertTitle>Error</AlertTitle>
      {error.response?.data?.message || error.message || 'An error occurred'}
    </Alert>
  );
}
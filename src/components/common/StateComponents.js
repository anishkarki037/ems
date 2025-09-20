import { Box, CircularProgress, Alert } from '@mui/material';

export function LoadingState() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
      <CircularProgress />
    </Box>
  );
}

export function ErrorState({ message }) {
  return (
    <Box sx={{ my: 4 }}>
      <Alert severity="error">{message}</Alert>
    </Box>
  );
}
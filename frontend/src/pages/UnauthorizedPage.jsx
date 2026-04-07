import { Box, Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

const UnauthorizedPage = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
      }}
    >
      <Stack spacing={1.5} textAlign="center" alignItems="center">
        <Typography variant="h3">403</Typography>
        <Typography variant="h5">Access denied</Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 460 }}>
          Your account role does not have permission to open this page.
        </Typography>
        <Button component={Link} to="/" variant="contained" sx={{ mt: 1 }}>
          Back to Dashboard
        </Button>
      </Stack>
    </Box>
  );
};

export default UnauthorizedPage;

import { useState } from 'react';
import { LockPersonRounded } from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuth from '../auth/useAuth';
import { getErrorMessage } from '../utils/errorMessage';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onFieldChange = (field) => (event) => {
    setCredentials((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!credentials.email.trim() || !credentials.password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        email: credentials.email.trim(),
        password: credentials.password,
      });

      toast.success('Welcome back.');
      const redirectPath = location.state?.from?.pathname || '/';
      navigate(redirectPath, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to login.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 430 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={2.5} component="form" onSubmit={onSubmit}>
            <Stack spacing={1} alignItems="center" textAlign="center">
              <LockPersonRounded color="primary" sx={{ fontSize: 36 }} />
              <Typography variant="h5">Admin and Staff Login</Typography>
              <Typography color="text.secondary">
                Sign in to manage inventory, exports, and barcode sales.
              </Typography>
            </Stack>

            <TextField
              label="Email"
              type="email"
              value={credentials.email}
              onChange={onFieldChange('email')}
              autoComplete="email"
              fullWidth
              required
            />
            <TextField
              label="Password"
              type="password"
              value={credentials.password}
              onChange={onFieldChange('password')}
              autoComplete="current-password"
              fullWidth
              required
            />

            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>

            <Typography variant="body2" color="text.secondary" textAlign="center">
              Default seeded admin from env: admin@cooldrinks.local / admin123
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;

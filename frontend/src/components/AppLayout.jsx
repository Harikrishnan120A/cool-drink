import {
  Brightness4Rounded,
  Brightness7Rounded,
  LocalDrinkRounded,
  LogoutRounded,
} from '@mui/icons-material';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { Link, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import { USER_ROLES } from '../constants/roles';

const AppLayout = ({ mode, onToggleColorMode }) => {
  const location = useLocation();
  const { user, hasRole, logout } = useAuth();

  const navItems = [
    {
      label: 'Dashboard',
      path: '/',
      visible: true,
    },
    {
      label: 'Sales',
      path: '/sales',
      visible: true,
    },
    {
      label: 'Add Product',
      path: '/products/new',
      visible: hasRole(USER_ROLES.ADMIN),
    },
    {
      label: 'Brands',
      path: '/brands',
      visible: hasRole(USER_ROLES.ADMIN),
    },
    {
      label: 'Users',
      path: '/users',
      visible: hasRole(USER_ROLES.ADMIN),
    },
  ].filter((item) => item.visible);

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }

    return location.pathname.startsWith(path);
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar
        elevation={0}
        position="sticky"
        color="transparent"
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          backdropFilter: 'blur(10px)',
          backgroundColor: (theme) => `${theme.palette.background.default}cc`,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 2, py: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexGrow: 1 }}>
              <Box className="logo-bubble">
                <LocalDrinkRounded />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
                  Cool Drinks Inventory Manager
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Keep shelves full and brands organized.
                </Typography>
              </Box>
            </Stack>

            <Chip
              label="Live Stock Tracking"
              color="primary"
              variant="outlined"
              sx={{ display: { xs: 'none', md: 'inline-flex' }, fontWeight: 600 }}
            />

            {user && (
              <Chip
                label={`${user.name} (${user.role})`}
                color="secondary"
                variant="outlined"
                sx={{ display: { xs: 'none', lg: 'inline-flex' }, fontWeight: 700 }}
              />
            )}

            <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', sm: 'flex' } }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  color={isActive(item.path) ? 'secondary' : 'inherit'}
                  variant={isActive(item.path) ? 'contained' : 'text'}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>

            <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              <IconButton onClick={onToggleColorMode} color="inherit">
                {mode === 'dark' ? <Brightness7Rounded /> : <Brightness4Rounded />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Logout">
              <IconButton onClick={logout} color="inherit" component={Link} to="/login">
                <LogoutRounded />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
};

export default AppLayout;

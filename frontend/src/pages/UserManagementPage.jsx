import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import { createUser, getUsers, updateUser } from '../api/authApi';
import { getErrorMessage } from '../utils/errorMessage';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
  });

  const loadUsers = async () => {
    setLoading(true);

    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load users.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateNewUserField = (field) => (event) => {
    setNewUser((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    const payload = {
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      password: newUser.password,
      role: newUser.role,
    };

    if (!payload.name || !payload.email || !payload.password) {
      toast.error('Please provide name, email and password.');
      return;
    }

    setCreating(true);

    try {
      await createUser(payload);
      toast.success('User created.');
      setNewUser({
        name: '',
        email: '',
        password: '',
        role: 'staff',
      });
      await loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create user.'));
    } finally {
      setCreating(false);
    }
  };

  const handleUserUpdate = async (userId, patch) => {
    try {
      await updateUser(userId, patch);
      await loadUsers();
      toast.success('User updated.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update user.'));
    }
  };

  return (
    <Box className="page-shell">
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        User and Role Management
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Create staff/admin accounts and control role-based access.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '420px 1fr' },
          alignItems: 'start',
        }}
      >
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Create User
            </Typography>

            <Stack component="form" spacing={2} onSubmit={handleCreateUser}>
              <TextField label="Name" value={newUser.name} onChange={updateNewUserField('name')} />
              <TextField label="Email" type="email" value={newUser.email} onChange={updateNewUserField('email')} />
              <TextField
                label="Password"
                type="password"
                value={newUser.password}
                onChange={updateNewUserField('password')}
                helperText="Minimum 6 characters"
              />
              <FormControl>
                <InputLabel id="user-role-label">Role</InputLabel>
                <Select
                  labelId="user-role-label"
                  label="Role"
                  value={newUser.role}
                  onChange={updateNewUserField('role')}
                >
                  <MenuItem value="staff">Staff</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <Button type="submit" variant="contained" disabled={creating}>
                {creating ? 'Creating...' : 'Create User'}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>
              Existing Users ({users.length})
            </Typography>

            {loading ? (
              <Stack alignItems="center" sx={{ py: 5 }}>
                <CircularProgress size={28} />
              </Stack>
            ) : users.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell align="center">Active</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <Select
                            value={user.role}
                            onChange={(event) =>
                              handleUserUpdate(user._id, {
                                role: event.target.value,
                              })
                            }
                          >
                            <MenuItem value="staff">Staff</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell align="center">
                        <Switch
                          checked={Boolean(user.isActive)}
                          onChange={(_event, checked) =>
                            handleUserUpdate(user._id, {
                              isActive: checked,
                            })
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography color="text.secondary">No users found.</Typography>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default UserManagementPage;

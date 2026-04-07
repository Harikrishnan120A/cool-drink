import { useEffect, useState } from 'react';
import {
  DeleteOutlineRounded,
  EditRounded,
  LocalOfferRounded,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import {
  createBrand,
  deleteBrand,
  getBrands,
  updateBrand,
} from '../api/brandApi';
import { getErrorMessage } from '../utils/errorMessage';

const BrandManagementPage = () => {
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [editingBrand, setEditingBrand] = useState(null);
  const [editValue, setEditValue] = useState('');

  const loadBrands = async () => {
    setIsLoading(true);

    try {
      const data = await getBrands();
      setBrands(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load brands.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();

    const name = newBrandName.trim();

    if (!name) {
      toast.error('Please enter a brand name.');
      return;
    }

    setIsSaving(true);

    try {
      await createBrand({ name });
      toast.success('Brand added successfully.');
      setNewBrandName('');
      await loadBrands();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to add brand.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (brand) => {
    const confirmed = window.confirm(`Delete ${brand.name}?`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteBrand(brand._id);
      toast.success('Brand deleted.');
      await loadBrands();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to delete brand.'));
    }
  };

  const openEditDialog = (brand) => {
    setEditingBrand(brand);
    setEditValue(brand.name);
  };

  const closeEditDialog = () => {
    setEditingBrand(null);
    setEditValue('');
  };

  const handleUpdate = async () => {
    if (!editingBrand) {
      return;
    }

    const name = editValue.trim();

    if (!name) {
      toast.error('Brand name cannot be empty.');
      return;
    }

    setIsSaving(true);

    try {
      await updateBrand(editingBrand._id, { name });
      toast.success('Brand updated.');
      closeEditDialog();
      await loadBrands();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to update brand.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box className="page-shell">
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        Brand Management
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Add, edit, and maintain drink brands that products can link to.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
          alignItems: 'start',
        }}
      >
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Add New Brand
            </Typography>

            <Box component="form" onSubmit={handleCreate}>
              <Stack spacing={2}>
                <TextField
                  label="Brand Name"
                  value={newBrandName}
                  onChange={(event) => setNewBrandName(event.target.value)}
                  placeholder="Coca-Cola"
                />
                <Button type="submit" variant="contained" disabled={isSaving}>
                  Add Brand
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Existing Brands ({brands.length})
            </Typography>

            {isLoading ? (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress size={28} />
              </Stack>
            ) : brands.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                No brands added yet.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {brands.map((brand) => (
                  <Stack
                    key={brand._id}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      px: 1.5,
                      py: 1,
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <LocalOfferRounded color="primary" fontSize="small" />
                      <Typography>{brand.name}</Typography>
                    </Stack>

                    <Stack direction="row" spacing={0.5}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => openEditDialog(brand)}
                        aria-label={`Edit ${brand.name}`}
                      >
                        <EditRounded fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(brand)}
                        aria-label={`Delete ${brand.name}`}
                      >
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>

      <Dialog open={Boolean(editingBrand)} onClose={closeEditDialog} fullWidth maxWidth="xs">
        <DialogTitle>Edit Brand</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            fullWidth
            label="Brand Name"
            value={editValue}
            onChange={(event) => setEditValue(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeEditDialog}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained" disabled={isSaving}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BrandManagementPage;

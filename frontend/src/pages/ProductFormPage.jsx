import { useEffect, useMemo, useState } from 'react';
import { ImageRounded, SaveRounded, UploadRounded } from '@mui/icons-material';
import {
  Alert,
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
  TextField,
  Typography,
} from '@mui/material';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBrands } from '../api/brandApi';
import { createProduct, getProductById, updateProduct } from '../api/productApi';
import StockStatusChip from '../components/StockStatusChip';
import { DRINK_CATEGORIES } from '../constants/categories';
import { getErrorMessage } from '../utils/errorMessage';
import { resolveImageUrl } from '../utils/imageUrl';
import { getStockStatus } from '../utils/stockStatus';

const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brands, setBrands] = useState([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formValues, setFormValues] = useState({
    name: '',
    brandId: '',
    category: DRINK_CATEGORIES[0],
    barcode: '',
    price: '',
    quantity: '',
    imageFile: null,
    existingImageUrl: '',
    removeImage: false,
  });

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);

      try {
        const [brandData, productData] = await Promise.all([
          getBrands(),
          isEditMode ? getProductById(id) : Promise.resolve(null),
        ]);

        if (!active) {
          return;
        }

        setBrands(brandData);

        if (productData) {
          setFormValues((previous) => ({
            ...previous,
            name: productData.name || '',
            brandId: productData.brandId?._id || '',
            category: productData.category || DRINK_CATEGORIES[0],
            barcode: productData.barcode || '',
            price: String(productData.price ?? ''),
            quantity: String(productData.quantity ?? ''),
            existingImageUrl: productData.imageUrl || '',
            imageFile: null,
            removeImage: false,
          }));
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Unable to load product form data.'));
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  useEffect(() => {
    if (formValues.imageFile) {
      const objectUrl = URL.createObjectURL(formValues.imageFile);
      setPreviewUrl(objectUrl);

      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }

    if (formValues.removeImage) {
      setPreviewUrl('');
      return undefined;
    }

    setPreviewUrl(resolveImageUrl(formValues.existingImageUrl));
    return undefined;
  }, [formValues.imageFile, formValues.existingImageUrl, formValues.removeImage]);

  const stockStatusPreview = useMemo(() => {
    const quantity = Number(formValues.quantity || 0);
    return getStockStatus(quantity);
  }, [formValues.quantity]);

  const updateField = (field) => (event) => {
    setFormValues((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleImageSelection = (event) => {
    const file = event.target.files?.[0] || null;

    setFormValues((previous) => ({
      ...previous,
      imageFile: file,
      removeImage: false,
    }));
  };

  const handleRemoveImage = () => {
    setFormValues((previous) => ({
      ...previous,
      imageFile: null,
      removeImage: true,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formValues.name.trim();
    const barcode = formValues.barcode.trim();
    const price = Number(formValues.price);
    const quantity = Number(formValues.quantity);

    if (!name) {
      toast.error('Product name is required.');
      return;
    }

    if (!formValues.brandId) {
      toast.error('Please select a brand.');
      return;
    }

    if (!formValues.category) {
      toast.error('Please select a category.');
      return;
    }

    if (!barcode) {
      toast.error('Barcode is required.');
      return;
    }

    if (Number.isNaN(price) || price < 0) {
      toast.error('Please enter a valid non-negative price.');
      return;
    }

    if (Number.isNaN(quantity) || quantity < 0) {
      toast.error('Please enter a valid non-negative quantity.');
      return;
    }

    const payload = new FormData();
    payload.append('name', name);
    payload.append('brandId', formValues.brandId);
    payload.append('category', formValues.category);
    payload.append('barcode', barcode);
    payload.append('price', String(price));
    payload.append('quantity', String(quantity));

    if (isEditMode) {
      payload.append('removeImage', String(formValues.removeImage));
    }

    if (formValues.imageFile) {
      payload.append('image', formValues.imageFile);
    }

    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await updateProduct(id, payload);
        toast.success('Product updated successfully.');
      } else {
        await createProduct(payload);
        toast.success('Product created successfully.');
      }

      navigate('/');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to save product.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Stack alignItems="center" sx={{ py: 10 }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Box className="page-shell">
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        {isEditMode ? 'Edit Product' : 'Add Product'}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Capture drink details, quantity, price, and brand with an image preview.
      </Typography>

      {brands.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You need at least one brand before creating products. Add one in the{' '}
          <Button component={Link} to="/brands" size="small" sx={{ ml: 1 }}>
            Brand Management page
          </Button>
          .
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' },
              }}
            >
              <Stack spacing={2}>
                <TextField
                  label="Product Name"
                  value={formValues.name}
                  onChange={updateField('name')}
                  required
                />

                <FormControl required>
                  <InputLabel id="brand-label">Brand</InputLabel>
                  <Select
                    labelId="brand-label"
                    label="Brand"
                    value={formValues.brandId}
                    onChange={updateField('brandId')}
                  >
                    {brands.map((brand) => (
                      <MenuItem key={brand._id} value={brand._id}>
                        {brand.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl required>
                  <InputLabel id="category-label">Category</InputLabel>
                  <Select
                    labelId="category-label"
                    label="Category"
                    value={formValues.category}
                    onChange={updateField('category')}
                  >
                    {DRINK_CATEGORIES.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Barcode"
                  value={formValues.barcode}
                  onChange={updateField('barcode')}
                  required
                  helperText="Use scanner-compatible code format"
                />

                <Box
                  sx={{
                    display: 'grid',
                    gap: 2,
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  }}
                >
                  <TextField
                    label="Price"
                    type="number"
                    value={formValues.price}
                    onChange={updateField('price')}
                    inputProps={{ min: 0, step: 0.01 }}
                    required
                  />
                  <TextField
                    label="Quantity"
                    type="number"
                    value={formValues.quantity}
                    onChange={updateField('quantity')}
                    inputProps={{ min: 0, step: 1 }}
                    required
                  />
                </Box>

                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Stock Status Preview
                  </Typography>
                  <StockStatusChip status={stockStatusPreview} />
                </Stack>
              </Stack>

              <Stack spacing={2}>
                <Box
                  sx={{
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: 3,
                    overflow: 'hidden',
                    minHeight: 240,
                    backgroundColor: 'background.default',
                  }}
                >
                  {previewUrl ? (
                    <Box
                      component="img"
                      src={previewUrl}
                      alt="Preview"
                      sx={{ width: '100%', height: 240, objectFit: 'cover' }}
                    />
                  ) : (
                    <Stack alignItems="center" justifyContent="center" sx={{ height: 240 }} spacing={1}>
                      <ImageRounded color="primary" sx={{ fontSize: 42 }} />
                      <Typography color="text.secondary">Image preview will appear here</Typography>
                    </Stack>
                  )}
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<UploadRounded />}
                  >
                    Upload Image
                    <input hidden type="file" accept="image/*" onChange={handleImageSelection} />
                  </Button>

                  {(formValues.imageFile || (formValues.existingImageUrl && !formValues.removeImage)) && (
                    <Button color="error" variant="outlined" onClick={handleRemoveImage}>
                      Remove Image
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Box>

            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              spacing={1.5}
              justifyContent="flex-end"
              sx={{ mt: 3 }}
            >
              <Button variant="text" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="secondary"
                disabled={isSubmitting || brands.length === 0}
                startIcon={<SaveRounded />}
              >
                {isSubmitting ? 'Saving...' : isEditMode ? 'Update Product' : 'Create Product'}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProductFormPage;

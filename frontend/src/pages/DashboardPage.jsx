import { useEffect, useMemo, useState } from 'react';
import {
  AddRounded,
  FileDownloadRounded,
  PointOfSaleRounded,
  SearchRounded,
  WarningAmberRounded,
} from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuth from '../auth/useAuth';
import { getBrands } from '../api/brandApi';
import {
  deleteProduct,
  exportProductsCsv,
  getLowStockAlerts,
  getProducts,
} from '../api/productApi';
import ProductCard from '../components/ProductCard';
import { DRINK_CATEGORIES } from '../constants/categories';
import { USER_ROLES } from '../constants/roles';
import { getErrorMessage } from '../utils/errorMessage';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isAdmin = hasRole(USER_ROLES.ADMIN);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [alerts, setAlerts] = useState({
    totalLowStock: 0,
    totalOutOfStock: 0,
    items: [],
  });

  const [filters, setFilters] = useState({
    search: '',
    brand: '',
    category: '',
  });

  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    let active = true;

    const loadBrands = async () => {
      try {
        const brandData = await getBrands();

        if (active) {
          setBrands(brandData);
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Unable to load brands.'));
      }
    };

    loadBrands();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const [productData, alertData] = await Promise.all([
          getProducts(filters),
          getLowStockAlerts(),
        ]);

        if (!active) {
          return;
        }

        setProducts(productData);
        setAlerts(alertData);
      } catch (error) {
        if (active) {
          toast.error(getErrorMessage(error, 'Failed to load inventory.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, refreshToken]);

  const categoryOptions = useMemo(() => {
    const fromProducts = products.map((product) => product.category).filter(Boolean);
    return [...new Set([...DRINK_CATEGORIES, ...fromProducts])];
  }, [products]);

  const handleFilterChange = (field) => (event) => {
    setFilters((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Delete ${product.name}? This action cannot be undone.`);

    if (!confirmed) {
      return;
    }

    try {
      await deleteProduct(product._id);
      toast.success('Product deleted.');
      setRefreshToken((value) => value + 1);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to delete product.'));
    }
  };

  const handleExportCsv = async () => {
    try {
      const response = await exportProductsCsv(filters);
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const disposition = response.headers['content-disposition'] || '';
      const filenameMatch = disposition.match(/filename="?([^"]+)"?/i);
      const filename = filenameMatch?.[1] || 'inventory-export.csv';

      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Inventory CSV exported.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to export inventory CSV.'));
    }
  };

  return (
    <Box className="page-shell">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">Inventory Dashboard</Typography>
          <Typography variant="body1" color="text.secondary">
            Manage cool drinks, monitor quantity, and react before stock runs dry.
          </Typography>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
          <Button
            variant="outlined"
            startIcon={<PointOfSaleRounded />}
            onClick={() => navigate('/sales')}
          >
            Sales Tracking
          </Button>

          {isAdmin && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<FileDownloadRounded />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
          )}

          {isAdmin && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={<AddRounded />}
              onClick={() => navigate('/products/new')}
            >
              Add Drink Product
            </Button>
          )}
        </Stack>
      </Stack>

      {(alerts.totalLowStock > 0 || alerts.totalOutOfStock > 0) && (
        <Alert
          icon={<WarningAmberRounded fontSize="inherit" />}
          severity="warning"
          sx={{ mb: 2 }}
        >
          {alerts.totalLowStock} low stock and {alerts.totalOutOfStock} out-of-stock products need restocking.
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Search and Filter
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' },
            }}
          >
            <TextField
              label="Search by product name"
              value={filters.search}
              onChange={handleFilterChange('search')}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl>
              <InputLabel id="brand-filter-label">Brand</InputLabel>
              <Select
                labelId="brand-filter-label"
                label="Brand"
                value={filters.brand}
                onChange={handleFilterChange('brand')}
              >
                <MenuItem value="">All Brands</MenuItem>
                {brands.map((brand) => (
                  <MenuItem key={brand._id} value={brand._id}>
                    {brand.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <InputLabel id="category-filter-label">Category</InputLabel>
              <Select
                labelId="category-filter-label"
                label="Category"
                value={filters.category}
                onChange={handleFilterChange('category')}
              >
                <MenuItem value="">All Categories</MenuItem>
                {categoryOptions.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      {loading ? (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      ) : products.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              No products found
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Add your first cool drink to start tracking inventory.
            </Typography>
            {isAdmin && (
              <Button variant="contained" onClick={() => navigate('/products/new')}>
                Create Product
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              xl: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {products.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              index={index}
              onEdit={() => navigate(`/products/${product._id}/edit`)}
              onDelete={handleDelete}
              showActions={isAdmin}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default DashboardPage;

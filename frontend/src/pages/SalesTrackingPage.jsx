import { useEffect, useMemo, useState } from 'react';
import {
  QrCodeScannerRounded,
  ReceiptLongRounded,
  SellRounded,
  ShoppingCartRounded,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import { getSales, getSalesSummary, scanSale } from '../api/salesApi';
import { getErrorMessage } from '../utils/errorMessage';

const metricCards = [
  {
    key: 'totalTransactions',
    label: 'Transactions',
    icon: <ReceiptLongRounded color="primary" />,
  },
  {
    key: 'totalUnitsSold',
    label: 'Units Sold',
    icon: <ShoppingCartRounded color="primary" />,
  },
  {
    key: 'totalRevenue',
    label: 'Revenue',
    icon: <SellRounded color="primary" />,
  },
];

const SalesTrackingPage = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalUnitsSold: 0,
    totalRevenue: 0,
    topProducts: [],
    recentSales: [],
  });
  const [sales, setSales] = useState([]);
  const [scanForm, setScanForm] = useState({
    barcode: '',
    quantity: 1,
    note: '',
  });

  const loadSalesData = async () => {
    setLoading(true);

    try {
      const [summaryData, salesData] = await Promise.all([
        getSalesSummary(),
        getSales(80),
      ]);

      setSummary(summaryData);
      setSales(salesData);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load sales data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalesData();
  }, []);

  const metrics = useMemo(() => {
    return metricCards.map((card) => {
      let value = summary[card.key] || 0;

      if (card.key === 'totalRevenue') {
        value = `$${Number(value).toFixed(2)}`;
      }

      return {
        ...card,
        value,
      };
    });
  }, [summary]);

  const updateScanField = (field) => (event) => {
    setScanForm((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleScanSubmit = async (event) => {
    event.preventDefault();

    const barcode = scanForm.barcode.trim();
    const quantity = Number(scanForm.quantity);

    if (!barcode) {
      toast.error('Enter or scan a barcode.');
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error('Quantity must be a positive whole number.');
      return;
    }

    setSubmitting(true);

    try {
      await scanSale({
        barcode,
        quantity,
        note: scanForm.note.trim(),
      });

      toast.success('Sale recorded from barcode scan.');
      setScanForm((previous) => ({
        ...previous,
        barcode: '',
        note: '',
      }));
      await loadSalesData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to record sale.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="page-shell">
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        Barcode Sales Tracking
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Scan barcode values and automatically deduct sold quantity from inventory.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack component="form" onSubmit={handleScanSubmit} spacing={2}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <QrCodeScannerRounded color="primary" />
              Scan Product Barcode
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: '1fr', md: '2fr 0.8fr 1.2fr auto' },
              }}
            >
              <TextField
                label="Barcode"
                value={scanForm.barcode}
                onChange={updateScanField('barcode')}
                autoFocus
                placeholder="Scan or type barcode"
              />
              <TextField
                label="Quantity"
                type="number"
                value={scanForm.quantity}
                onChange={updateScanField('quantity')}
                inputProps={{ min: 1, step: 1 }}
              />
              <TextField
                label="Note"
                value={scanForm.note}
                onChange={updateScanField('note')}
                placeholder="Optional"
              />
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? 'Saving...' : 'Record Sale'}
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {loading ? (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
              mb: 3,
            }}
          >
            {metrics.map((metric) => (
              <Card key={metric.key}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                    <Typography color="text.secondary">{metric.label}</Typography>
                    {metric.icon}
                  </Stack>
                  <Typography variant="h5">{metric.value}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', xl: '1fr 1.2fr' },
            }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1.5 }}>
                  Top Products Sold
                </Typography>

                {summary.topProducts?.length ? (
                  <Stack spacing={1.2}>
                    {summary.topProducts.map((item) => (
                      <Stack
                        key={`${item.productId || item.barcode}`}
                        direction="row"
                        justifyContent="space-between"
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                          px: 1.5,
                          py: 1,
                        }}
                      >
                        <Box>
                          <Typography fontWeight={600}>{item.productName}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.barcode}
                          </Typography>
                        </Box>
                        <Box textAlign="right">
                          <Typography fontWeight={700}>{item.unitsSold} units</Typography>
                          <Typography variant="caption" color="text.secondary">
                            ${Number(item.revenue).toFixed(2)}
                          </Typography>
                        </Box>
                      </Stack>
                    ))}
                  </Stack>
                ) : (
                  <Typography color="text.secondary">No sales yet.</Typography>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1.5 }}>
                  Recent Sales
                </Typography>

                {sales.length ? (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell>Barcode</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sales.slice(0, 12).map((sale) => (
                        <TableRow key={sale._id}>
                          <TableCell>{sale.productId?.name || 'Unknown'}</TableCell>
                          <TableCell>{sale.barcode}</TableCell>
                          <TableCell align="right">{sale.quantity}</TableCell>
                          <TableCell align="right">${Number(sale.totalPrice).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <Typography color="text.secondary">No sales recorded yet.</Typography>
                )}
              </CardContent>
            </Card>
          </Box>
        </>
      )}
    </Box>
  );
};

export default SalesTrackingPage;

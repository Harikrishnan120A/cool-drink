import { Chip } from '@mui/material';
import { stockColorByStatus } from '../utils/stockStatus';

const StockStatusChip = ({ status }) => {
  const normalizedStatus = status || 'Out of Stock';

  return (
    <Chip
      size="small"
      label={normalizedStatus}
      color={stockColorByStatus[normalizedStatus] || 'default'}
      sx={{
        fontWeight: 700,
        letterSpacing: '0.01em',
      }}
    />
  );
};

export default StockStatusChip;

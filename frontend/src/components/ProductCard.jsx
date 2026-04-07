import {
  DeleteOutlineRounded,
  EditRounded,
  LocalDrinkRounded,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Stack,
  Typography,
} from '@mui/material';
import StockStatusChip from './StockStatusChip';
import { resolveImageUrl } from '../utils/imageUrl';

const ProductCard = ({ product, index, onEdit, onDelete, showActions = true }) => {
  const imageSrc = resolveImageUrl(product.imageUrl);

  return (
    <Card
      className="lift-card"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        opacity: 0,
        animation: 'cardRise 480ms ease forwards',
        animationDelay: `${Math.min(index * 65, 420)}ms`,
      }}
    >
      <Box sx={{ position: 'relative' }}>
        {imageSrc ? (
          <CardMedia component="img" image={imageSrc} alt={product.name} sx={{ height: 180 }} />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1}
            sx={{
              height: 180,
              background:
                'linear-gradient(120deg, rgba(0,121,107,0.2), rgba(239,108,0,0.2), rgba(3,169,244,0.2))',
            }}
          >
            <LocalDrinkRounded sx={{ fontSize: 48 }} color="primary" />
            <Typography variant="body2" color="text.secondary">
              No image uploaded
            </Typography>
          </Stack>
        )}

        <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
          <StockStatusChip status={product.stockStatus} />
        </Box>
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          {product.name}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {product.brandId?.name || 'Unknown Brand'} • {product.category}
        </Typography>

        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Barcode
          </Typography>
          <Typography variant="body2" fontWeight={700}>
            {product.barcode || '-'}
          </Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Quantity
          </Typography>
          <Typography variant="body1" fontWeight={700}>
            {product.quantity}
          </Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography variant="body2" color="text.secondary">
            Price
          </Typography>
          <Typography variant="body1" fontWeight={700}>
            ${Number(product.price || 0).toFixed(2)}
          </Typography>
        </Stack>
      </CardContent>

      {showActions && (
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<EditRounded />}
            onClick={() => onEdit(product)}
          >
            Edit
          </Button>
          <Button
            fullWidth
            color="error"
            variant="outlined"
            startIcon={<DeleteOutlineRounded />}
            onClick={() => onDelete(product)}
          >
            Delete
          </Button>
        </CardActions>
      )}
    </Card>
  );
};

export default ProductCard;

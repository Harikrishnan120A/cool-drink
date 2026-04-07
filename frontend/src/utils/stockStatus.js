export const getStockStatus = (quantity) => {
  const parsedQuantity = Number(quantity);

  if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
    return 'Out of Stock';
  }

  if (parsedQuantity > 20) {
    return 'In Stock';
  }

  if (parsedQuantity >= 5) {
    return 'Low Stock';
  }

  return 'Out of Stock';
};

export const stockColorByStatus = {
  'In Stock': 'success',
  'Low Stock': 'warning',
  'Out of Stock': 'error',
};

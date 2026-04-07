const STOCK_STATUS = {
  IN_STOCK: 'In Stock',
  LOW_STOCK: 'Low Stock',
  OUT_OF_STOCK: 'Out of Stock',
};

const getStockStatus = (quantity) => {
  const parsedQuantity = Number(quantity);

  if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
    return STOCK_STATUS.OUT_OF_STOCK;
  }

  if (parsedQuantity > 20) {
    return STOCK_STATUS.IN_STOCK;
  }

  if (parsedQuantity >= 5) {
    return STOCK_STATUS.LOW_STOCK;
  }

  return STOCK_STATUS.OUT_OF_STOCK;
};

module.exports = {
  STOCK_STATUS,
  getStockStatus,
};

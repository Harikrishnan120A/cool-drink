const express = require('express');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const { USER_ROLES } = require('../models/User');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { getStockStatus } = require('../utils/stockStatus');

const router = express.Router();

const toPositiveInteger = (value) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
};

const buildMatchByRole = (user) => {
  if (user.role === USER_ROLES.ADMIN) {
    return {};
  }

  return {
    soldBy: user.userId,
  };
};

const executeSale = async ({ product, quantity, soldBy, note = '' }) => {
  if (product.quantity < quantity) {
    return {
      error: {
        status: 409,
        message: `Insufficient stock. Available quantity is ${product.quantity}.`,
      },
    };
  }

  product.quantity -= quantity;
  product.stockStatus = getStockStatus(product.quantity);
  await product.save();

  const sale = await Sale.create({
    productId: product._id,
    soldBy,
    quantity,
    unitPrice: product.price,
    totalPrice: product.price * quantity,
    barcode: product.barcode,
    note,
  });

  await sale.populate('productId', 'name barcode category price');
  await sale.populate('soldBy', 'name email role');

  return { sale };
};

router.use(authenticate);
router.use(authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.STAFF));

router.get('/summary', async (request, response, next) => {
  try {
    const match = buildMatchByRole(request.user);
    const sales = await Sale.find(match)
      .populate('productId', 'name barcode')
      .sort({ createdAt: -1 });

    const overview = {
      totalTransactions: sales.length,
      totalUnitsSold: 0,
      totalRevenue: 0,
    };

    const byProduct = new Map();

    for (const sale of sales) {
      overview.totalUnitsSold += sale.quantity;
      overview.totalRevenue += sale.totalPrice;

      const productKey = sale.productId?._id?.toString() || sale.barcode;
      const productLabel = sale.productId?.name || `Barcode ${sale.barcode}`;
      const current = byProduct.get(productKey) || {
        productId: sale.productId?._id || null,
        productName: productLabel,
        barcode: sale.barcode,
        unitsSold: 0,
        revenue: 0,
      };

      current.unitsSold += sale.quantity;
      current.revenue += sale.totalPrice;
      byProduct.set(productKey, current);
    }

    const topProducts = [...byProduct.values()]
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    response.json({
      ...overview,
      topProducts,
      recentSales: sales.slice(0, 12),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (request, response, next) => {
  try {
    const match = buildMatchByRole(request.user);
    const parsedLimit = Number(request.query.limit || 50);
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), 200)
      : 50;

    const sales = await Sale.find(match)
      .populate('productId', 'name barcode category price')
      .populate('soldBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(limit);

    response.json(sales);
  } catch (error) {
    next(error);
  }
});

router.post('/scan', async (request, response, next) => {
  try {
    const barcode = request.body.barcode?.trim();
    const quantity = toPositiveInteger(request.body.quantity || 1);
    const note = request.body.note?.trim() || '';

    if (!barcode) {
      response.status(400).json({ message: 'Barcode is required.' });
      return;
    }

    if (!quantity) {
      response.status(400).json({ message: 'Quantity must be a positive integer.' });
      return;
    }

    const product = await Product.findOne({ barcode });

    if (!product) {
      response.status(404).json({ message: 'No product found for this barcode.' });
      return;
    }

    const { sale, error } = await executeSale({
      product,
      quantity,
      soldBy: request.user.userId,
      note,
    });

    if (error) {
      response.status(error.status).json({ message: error.message });
      return;
    }

    response.status(201).json(sale);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (request, response, next) => {
  try {
    const productId = request.body.productId;
    const quantity = toPositiveInteger(request.body.quantity || 1);
    const note = request.body.note?.trim() || '';

    if (!productId) {
      response.status(400).json({ message: 'productId is required.' });
      return;
    }

    if (!quantity) {
      response.status(400).json({ message: 'Quantity must be a positive integer.' });
      return;
    }

    const product = await Product.findById(productId);

    if (!product) {
      response.status(404).json({ message: 'Product not found.' });
      return;
    }

    const { sale, error } = await executeSale({
      product,
      quantity,
      soldBy: request.user.userId,
      note,
    });

    if (error) {
      response.status(error.status).json({ message: error.message });
      return;
    }

    response.status(201).json(sale);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

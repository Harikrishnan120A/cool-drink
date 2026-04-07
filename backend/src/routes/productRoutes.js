const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Brand = require('../models/Brand');
const { USER_ROLES } = require('../models/User');
const upload = require('../middleware/upload');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { getStockStatus } = require('../utils/stockStatus');
const { removeUploadedFileByName, removeUploadedFileByUrl } = require('../utils/imageFiles');

const router = express.Router();

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const normalizeCategory = (value) => value?.trim();

const cleanupUploadedFile = (request) => {
  if (request.file?.filename) {
    removeUploadedFileByName(request.file.filename);
  }
};

const escapeCsvValue = (value) => {
  if (value === null || value === undefined) {
    return '""';
  }

  const stringValue = String(value).replace(/"/g, '""');
  return `"${stringValue}"`;
};

const buildFiltersFromQuery = (query) => {
  const { search = '', brand = '', category = '', stockStatus = '' } = query;
  const filters = {};

  if (search) {
    const searchRegex = { $regex: search, $options: 'i' };
    filters.$or = [{ name: searchRegex }, { barcode: searchRegex }];
  }

  if (brand && mongoose.isValidObjectId(brand)) {
    filters.brandId = brand;
  }

  if (category) {
    filters.category = category;
  }

  if (stockStatus) {
    filters.stockStatus = stockStatus;
  }

  return filters;
};

router.use(authenticate);
router.use(authorizeRoles(USER_ROLES.ADMIN, USER_ROLES.STAFF));

router.get('/alerts/low-stock', async (_request, response, next) => {
  try {
    const items = await Product.find({ quantity: { $lte: 20 } })
      .populate('brandId', 'name')
      .sort({ quantity: 1, name: 1 });

    const lowStock = items.filter((item) => item.quantity >= 5);
    const outOfStock = items.filter((item) => item.quantity < 5);

    response.json({
      totalLowStock: lowStock.length,
      totalOutOfStock: outOfStock.length,
      items,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/export/csv', authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const filters = buildFiltersFromQuery(request.query);
    const products = await Product.find(filters)
      .populate('brandId', 'name')
      .sort({ createdAt: -1 });

    const headers = [
      'Product Name',
      'Barcode',
      'Brand',
      'Category',
      'Price',
      'Quantity',
      'Stock Status',
      'Image URL',
      'Last Updated',
    ];

    const rows = products.map((product) => [
      product.name,
      product.barcode,
      product.brandId?.name || '',
      product.category,
      Number(product.price || 0).toFixed(2),
      product.quantity,
      product.stockStatus,
      product.imageUrl || '',
      product.updatedAt?.toISOString?.() || '',
    ]);

    const csvContent = [headers, ...rows]
      .map((columns) => columns.map((value) => escapeCsvValue(value)).join(','))
      .join('\n');

    const timestamp = new Date().toISOString().slice(0, 10);
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', `attachment; filename="inventory-${timestamp}.csv"`);
    response.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (request, response, next) => {
  try {
    const filters = buildFiltersFromQuery(request.query);

    const products = await Product.find(filters)
      .populate('brandId', 'name')
      .sort({ createdAt: -1 });

    response.json(products);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (request, response, next) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ message: 'Invalid product id.' });
      return;
    }

    const product = await Product.findById(id).populate('brandId', 'name');

    if (!product) {
      response.status(404).json({ message: 'Product not found.' });
      return;
    }

    response.json(product);
  } catch (error) {
    next(error);
  }
});

router.post('/', authorizeRoles(USER_ROLES.ADMIN), upload.single('image'), async (request, response, next) => {
  try {
    const { name, brandId, category, barcode, price, quantity } = request.body;
    const normalizedBarcode = barcode?.trim();

    if (!name?.trim() || !brandId || !category?.trim() || !normalizedBarcode) {
      cleanupUploadedFile(request);
      response.status(400).json({ message: 'Name, brand, category, and barcode are required.' });
      return;
    }

    if (!mongoose.isValidObjectId(brandId)) {
      cleanupUploadedFile(request);
      response.status(400).json({ message: 'Invalid brand id.' });
      return;
    }

    const brand = await Brand.findById(brandId);

    if (!brand) {
      cleanupUploadedFile(request);
      response.status(404).json({ message: 'Brand not found.' });
      return;
    }

    const parsedPrice = toNumber(price);
    const parsedQuantity = toNumber(quantity);

    if (parsedPrice === null || parsedPrice < 0) {
      cleanupUploadedFile(request);
      response.status(400).json({ message: 'Price must be a valid positive number.' });
      return;
    }

    if (parsedQuantity === null || parsedQuantity < 0) {
      cleanupUploadedFile(request);
      response.status(400).json({ message: 'Quantity must be a valid positive number.' });
      return;
    }

    const createdProduct = await Product.create({
      name: name.trim(),
      brandId,
      category: normalizeCategory(category),
      barcode: normalizedBarcode,
      price: parsedPrice,
      quantity: parsedQuantity,
      stockStatus: getStockStatus(parsedQuantity),
      imageUrl: request.file ? `/uploads/${request.file.filename}` : '',
    });

    const populatedProduct = await createdProduct.populate('brandId', 'name');

    response.status(201).json(populatedProduct);
  } catch (error) {
    cleanupUploadedFile(request);

    if (error?.code === 11000) {
      response.status(409).json({ message: 'A product with this barcode already exists.' });
      return;
    }

    next(error);
  }
});

router.put('/:id', authorizeRoles(USER_ROLES.ADMIN), upload.single('image'), async (request, response, next) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      if (request.file?.filename) {
        removeUploadedFileByName(request.file.filename);
      }

      response.status(400).json({ message: 'Invalid product id.' });
      return;
    }

    const product = await Product.findById(id);

    if (!product) {
      if (request.file?.filename) {
        removeUploadedFileByName(request.file.filename);
      }

      response.status(404).json({ message: 'Product not found.' });
      return;
    }

    const {
      name,
      brandId,
      category,
      barcode,
      price,
      quantity,
      removeImage = 'false',
    } = request.body;

    if (name !== undefined) {
      const normalizedName = name.trim();

      if (!normalizedName) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Name is required.' });
        return;
      }

      product.name = normalizedName;
    }

    if (brandId !== undefined) {
      if (!mongoose.isValidObjectId(brandId)) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Invalid brand id.' });
        return;
      }

      const brand = await Brand.findById(brandId);

      if (!brand) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(404).json({ message: 'Brand not found.' });
        return;
      }

      product.brandId = brandId;
    }

    if (category !== undefined) {
      const normalizedCategory = normalizeCategory(category);

      if (!normalizedCategory) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Category is required.' });
        return;
      }

      product.category = normalizedCategory;
    }

    if (barcode !== undefined) {
      const normalizedBarcode = barcode.trim();

      if (!normalizedBarcode) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Barcode is required.' });
        return;
      }

      product.barcode = normalizedBarcode;
    }

    if (price !== undefined) {
      const parsedPrice = toNumber(price);

      if (parsedPrice === null || parsedPrice < 0) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Price must be a valid positive number.' });
        return;
      }

      product.price = parsedPrice;
    }

    if (quantity !== undefined) {
      const parsedQuantity = toNumber(quantity);

      if (parsedQuantity === null || parsedQuantity < 0) {
        if (request.file?.filename) {
          removeUploadedFileByName(request.file.filename);
        }

        response.status(400).json({ message: 'Quantity must be a valid positive number.' });
        return;
      }

      product.quantity = parsedQuantity;
      product.stockStatus = getStockStatus(parsedQuantity);
    }

    if (removeImage === 'true' && product.imageUrl) {
      removeUploadedFileByUrl(product.imageUrl);
      product.imageUrl = '';
    }

    if (request.file?.filename) {
      if (product.imageUrl) {
        removeUploadedFileByUrl(product.imageUrl);
      }

      product.imageUrl = `/uploads/${request.file.filename}`;
    }

    await product.save();
    await product.populate('brandId', 'name');

    response.json(product);
  } catch (error) {
    if (request.file?.filename) {
      removeUploadedFileByName(request.file.filename);
    }

    if (error?.code === 11000) {
      response.status(409).json({ message: 'A product with this barcode already exists.' });
      return;
    }

    next(error);
  }
});

router.delete('/:id', authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ message: 'Invalid product id.' });
      return;
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      response.status(404).json({ message: 'Product not found.' });
      return;
    }

    if (product.imageUrl) {
      removeUploadedFileByUrl(product.imageUrl);
    }

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;

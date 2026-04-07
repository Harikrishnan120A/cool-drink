const express = require('express');
const mongoose = require('mongoose');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const { USER_ROLES } = require('../models/User');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', async (_request, response, next) => {
  try {
    const brands = await Brand.find().sort({ name: 1 });
    response.json(brands);
  } catch (error) {
    next(error);
  }
});

router.post('/', authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const name = request.body.name?.trim();

    if (!name) {
      response.status(400).json({ message: 'Brand name is required.' });
      return;
    }

    const createdBrand = await Brand.create({ name });
    response.status(201).json(createdBrand);
  } catch (error) {
    if (error?.code === 11000) {
      response.status(409).json({ message: 'A brand with this name already exists.' });
      return;
    }

    next(error);
  }
});

router.put('/:id', authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const { id } = request.params;
    const name = request.body.name?.trim();

    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ message: 'Invalid brand id.' });
      return;
    }

    if (!name) {
      response.status(400).json({ message: 'Brand name is required.' });
      return;
    }

    const updatedBrand = await Brand.findByIdAndUpdate(
      id,
      { name },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedBrand) {
      response.status(404).json({ message: 'Brand not found.' });
      return;
    }

    response.json(updatedBrand);
  } catch (error) {
    if (error?.code === 11000) {
      response.status(409).json({ message: 'A brand with this name already exists.' });
      return;
    }

    next(error);
  }
});

router.delete('/:id', authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const { id } = request.params;

    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ message: 'Invalid brand id.' });
      return;
    }

    const productLinked = await Product.exists({ brandId: id });

    if (productLinked) {
      response.status(409).json({
        message: 'Cannot delete this brand because products are linked to it.',
      });
      return;
    }

    const deletedBrand = await Brand.findByIdAndDelete(id);

    if (!deletedBrand) {
      response.status(404).json({ message: 'Brand not found.' });
      return;
    }

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;

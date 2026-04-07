const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { User, USER_ROLES } = require('../models/User');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { signAuthToken } = require('../utils/jwt');

const router = express.Router();

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

router.post('/login', async (request, response, next) => {
  try {
    const email = request.body.email?.trim().toLowerCase();
    const password = request.body.password;

    if (!email || !password) {
      response.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const user = await User.findOne({ email }).select('+passwordHash name email role isActive createdAt');

    if (!user || !user.isActive) {
      response.status(401).json({ message: 'Invalid credentials.' });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      response.status(401).json({ message: 'Invalid credentials.' });
      return;
    }

    const token = signAuthToken({
      userId: user._id.toString(),
      role: user.role,
    });

    response.json({
      token,
      user: userResponse(user),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, async (request, response, next) => {
  try {
    const user = await User.findById(request.user.userId).select('name email role isActive createdAt');

    if (!user || !user.isActive) {
      response.status(401).json({ message: 'User not found or inactive.' });
      return;
    }

    response.json(userResponse(user));
  } catch (error) {
    next(error);
  }
});

router.get('/users', authenticate, authorizeRoles(USER_ROLES.ADMIN), async (_request, response, next) => {
  try {
    const users = await User.find().select('name email role isActive createdAt').sort({ createdAt: -1 });
    response.json(users.map((user) => userResponse(user)));
  } catch (error) {
    next(error);
  }
});

router.post('/users', authenticate, authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const name = request.body.name?.trim();
    const email = request.body.email?.trim().toLowerCase();
    const password = request.body.password;
    const role = request.body.role;

    if (!name || !email || !password || !role) {
      response.status(400).json({ message: 'Name, email, password, and role are required.' });
      return;
    }

    if (!Object.values(USER_ROLES).includes(role)) {
      response.status(400).json({ message: 'Invalid role value.' });
      return;
    }

    if (password.length < 6) {
      response.status(400).json({ message: 'Password must be at least 6 characters.' });
      return;
    }

    const exists = await User.exists({ email });

    if (exists) {
      response.status(409).json({ message: 'A user with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUser = await User.create({
      name,
      email,
      passwordHash,
      role,
      isActive: true,
    });

    response.status(201).json(userResponse(createdUser));
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id', authenticate, authorizeRoles(USER_ROLES.ADMIN), async (request, response, next) => {
  try {
    const { id } = request.params;
    const { role, isActive } = request.body;

    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ message: 'Invalid user id.' });
      return;
    }

    const updates = {};

    if (role !== undefined) {
      if (!Object.values(USER_ROLES).includes(role)) {
        response.status(400).json({ message: 'Invalid role value.' });
        return;
      }

      updates.role = role;
    }

    if (isActive !== undefined) {
      updates.isActive = Boolean(isActive);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select('name email role isActive createdAt');

    if (!updatedUser) {
      response.status(404).json({ message: 'User not found.' });
      return;
    }

    response.json(userResponse(updatedUser));
  } catch (error) {
    next(error);
  }
});

module.exports = router;

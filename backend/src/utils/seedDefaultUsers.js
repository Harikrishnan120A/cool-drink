const bcrypt = require('bcryptjs');
const { User, USER_ROLES } = require('../models/User');

const buildSeedUsers = () => {
  const users = [];

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    users.push({
      name: process.env.ADMIN_NAME || 'Admin User',
      email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
      password: process.env.ADMIN_PASSWORD,
      role: USER_ROLES.ADMIN,
    });
  }

  if (process.env.STAFF_EMAIL && process.env.STAFF_PASSWORD) {
    users.push({
      name: process.env.STAFF_NAME || 'Staff User',
      email: process.env.STAFF_EMAIL.trim().toLowerCase(),
      password: process.env.STAFF_PASSWORD,
      role: USER_ROLES.STAFF,
    });
  }

  return users;
};

const seedDefaultUsers = async () => {
  const users = buildSeedUsers();

  if (users.length === 0) {
    console.warn('No seed users configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.');
    return;
  }

  for (const user of users) {
    const existing = await User.findOne({ email: user.email }).select('_id');

    if (existing) {
      continue;
    }

    const passwordHash = await bcrypt.hash(user.password, 10);

    await User.create({
      name: user.name,
      email: user.email,
      passwordHash,
      role: user.role,
      isActive: true,
    });

    console.log(`Seeded default ${user.role} user: ${user.email}`);
  }
};

module.exports = {
  seedDefaultUsers,
};

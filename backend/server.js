const mongoose = require('mongoose');
const app = require('./src/app');
const { seedDefaultUsers } = require('./src/utils/seedDefaultUsers');

const port = Number(process.env.PORT || 5000);

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set in environment variables.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully.');

    await seedDefaultUsers();

    app.listen(port, () => {
      console.log(`Backend API is running on port ${port}.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

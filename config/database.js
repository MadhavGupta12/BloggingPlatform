const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Ensure indexes are created
    mongoose.connection.on('connected', async () => {
      try {
        // Get all models and ensure their indexes
        const models = mongoose.modelNames();
        for (const modelName of models) {
          const model = mongoose.model(modelName);
          await model.syncIndexes();
          console.log(`Indexes synced for ${modelName}`);
        }
      } catch (error) {
        console.error('Error syncing indexes:', error.message);
      }
    });

  } catch (error) {
    console.error('Database connection error:', error.message);
    throw error; // Throw to fail startup if DB connection fails
  }
};

module.exports = connectDB;

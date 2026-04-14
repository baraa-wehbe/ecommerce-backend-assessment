import app from './app.js';
import { env } from './config/env.js';
import { testDatabaseConnection } from './database/sequelize.js';

const startServer = async () => {
  try {
    await testDatabaseConnection();

    app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port}`);
      console.log(`Swagger UI available at http://localhost:${env.port}/api-docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
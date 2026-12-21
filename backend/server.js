const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const config = require('./src/config/env');

const startServer = async () => {
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
  });

  process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error.message);
    server.close(() => process.exit(1));
  });
};

startServer();

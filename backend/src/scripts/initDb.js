const { initializeDatabase } = require('../config/database');
const User = require('../models/User');

const main = async () => {
  try {
    console.log('Initializing MongoDB connection...');
    await initializeDatabase();
    
    // Check if we can perform basic operations
    const userCount = await User.count();
    console.log(`Current user count: ${userCount}`);
    
    console.log('Database initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
};

main();
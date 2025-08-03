const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const initializeDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clear existing data (optional - remove in production)
    // await User.deleteMany({});
    // console.log('🗑️  Cleared existing users');

    // Create sample users
    const sampleUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        age: 30
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        age: 25
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        age: 35,
        role: 'admin'
      }
    ];

    // Check if users already exist
    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Created user: ${userData.name}`);
      } else {
        console.log(`ℹ️  User already exists: ${userData.name}`);
      }
    }

    console.log('🎉 Database initialization completed!');
    console.log('📊 Sample users created with password: "password123"');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

// Run initialization
initializeDatabase();
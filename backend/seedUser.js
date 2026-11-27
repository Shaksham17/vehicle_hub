const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existingUser = await User.findOne({ email: 'demo@vehiclehub.com' });
    
    if (existingUser) {
      console.log('⚠️ User already exists:');
      console.log(`   Email: ${existingUser.email}`);
      console.log(`   Name: ${existingUser.name}`);
      process.exit(0);
    }

    const user = new User({
      name: 'Demo User',
      email: 'demo@vehiclehub.com',
      password: 'Demo@123456'
    });

    await user.save();
    console.log('✅ User created successfully!');
    console.log('📧 Email: demo@vehiclehub.com');
    console.log('🔑 Password: Demo@123456');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating user:', error);
    process.exit(1);
  }
};

createUser();
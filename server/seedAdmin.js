import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import { connectDB } from './config/db.js';

dotenv.config();
connectDB();

const createAdmin = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);

    // Overwrite pre-save hashing here via update or create explicitly bypassed since pre-save handles it.
    // Let's just create naturally to use model pre-save hook.
    
    // Check if admin exists
    let admin = await User.findOne({ email: 'admin@healthyrituals.com' });
    
    if (!admin) {
        admin = await User.create({
            name: 'Master Admin',
            email: 'admin@healthyrituals.com',
            password: 'password123',
            role: 'admin'
        });
        console.log('✅ Admin Account Created Successfully!');
    } else {
        // Force upgrade
        admin.role = 'admin';
        // reset password to default
        admin.password = 'password123'; 
        await admin.save();
        console.log('✅ Existing Admin Account Reset!');
    }

    console.log('-------------------------------');
    console.log('Email   : admin@healthyrituals.com');
    console.log('Password: password123');
    console.log('-------------------------------');

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

createAdmin();

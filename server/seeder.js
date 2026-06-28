import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import { connectDB } from './config/db.js';

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Product.deleteMany();

    const sampleProducts = [
        {
          title: "Mango Exotica",
          description: "Fresh, juicy, organic mango extract.",
          price: 24.99,
          folderPath: "/ezgif-mango-jpg",
          frameCount: 176,
          finalImage: "ezgif-frame-176.jpg"
        },
        {
          title: "Dutch Chocolate",
          description: "Rich, velvety, premium dark chocolate.",
          price: 29.99,
          folderPath: "/ezgif-dutch-chocholate-jpg",
          frameCount: 154, 
          finalImage: "ezgif-frame-154.jpg" 
        },
        {
          title: "Pomegranate Blast",
          description: "Antioxidant rich pure pomegranate.",
          price: 21.99,
          folderPath: "/ezgif-pomegranate-jpg",
          frameCount: 176,
          finalImage: "ezgif-frame-176.jpg"
        }
      ];

    await Product.insertMany(sampleProducts);

    console.log('Data Imported successfully! The Frontend should instantly hydrate.');
    process.exit();
  } catch (error) {
    console.error(`Error with seeder: ${error.message}`);
    process.exit(1);
  }
};

importData();

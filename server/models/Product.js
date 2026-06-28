import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    folderPath: {
      type: String,
      required: true,
    },
    frameCount: {
      type: Number,
      required: true,
    },
    finalImage: {
      type: String, // E.g., 'ezgif-frame-176.jpg'
      required: true,
    },
    specs: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);
export default Product;

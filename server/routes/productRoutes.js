import express from 'express';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  try {
    const { title, description, price, folderPath, frameCount, finalImage, specs } = req.body;

    const product = new Product({
      title,
      description,
      price,
      folderPath,
      frameCount,
      finalImage,
      specs,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { title, description, price, folderPath, frameCount, finalImage, specs } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = title || product.title;
      product.description = description || product.description;
      product.price = price || product.price;
      product.folderPath = folderPath || product.folderPath;
      product.frameCount = frameCount || product.frameCount;
      product.finalImage = finalImage || product.finalImage;
      product.specs = specs || product.specs;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
       await Product.deleteOne({ _id: product._id});
       res.json({ message: 'Product removed' });
    } else {
       res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
      res.status(500).json({ message: error.message });
  }
});

export default router;

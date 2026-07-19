const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    if (products.length === 0) {
      const defaultProducts = [
        {
          name: 'Pro Ultrabook 14"',
          price: 89999,
          description: 'Ultra-thin silver chassis, high power efficiency, 16GB unified memory, and 512GB SSD storage.',
          image: '/images/laptop.png',
          rating: 4.8,
          reviews: 124,
          category: 'Electronics'
        },
        {
          name: 'Studio Wireless Headphones',
          price: 14999,
          description: 'Industry-leading Active Noise Cancelling, personalized spatial audio, and premium memory foam cushioning.',
          image: '/images/headphones.png',
          rating: 4.9,
          reviews: 312,
          category: 'Audio'
        },
        {
          name: 'Custom Mechanical Keyboard',
          price: 7999,
          description: 'Hot-swappable tactile brown switches, colorful doubleshot PBT keycaps, and brilliant custom RGB lighting.',
          image: '/images/keyboard.png',
          rating: 4.7,
          reviews: 88,
          category: 'Peripherals'
        }
      ];
      await Product.insertMany(defaultProducts);
      return res.json(defaultProducts);
    }
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

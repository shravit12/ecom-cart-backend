const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mock_ecom_cart';
const products = [
  { name: 'Vibe Tee', price: 199, description: 'Comfort cotton tee', image: '' },
  { name: 'Vibe Hoodie', price: 899, description: 'Warm hoodie', image: '' },
  { name: 'Vibe Cap', price: 149, description: 'Stylish cap', image: '' },
  { name: 'Vibe Sticker Pack', price: 49, description: '6-piece stickers', image: '' },
  { name: 'Vibe Mug', price: 249, description: 'Ceramic mug', image: '' }
];

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected. Seeding products...');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log('Products seeded.');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

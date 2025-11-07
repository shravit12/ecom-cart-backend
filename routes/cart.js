const express = require('express');
const router = express.Router();
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const mongoose = require('mongoose');

// POST /api/cart  { productId, qty }
router.post('/', async (req, res) => {
  try {
    const { productId, qty = 1 } = req.body;
    if (!mongoose.Types.ObjectId.isValid(productId)) return res.status(400).json({ message: 'Invalid productId' });

    // If item exists, update qty
    let item = await CartItem.findOne({ productId });
    if (item) {
      item.qty += qty;
      await item.save();
    } else {
      item = new CartItem({ productId, qty });
      await item.save();
    }
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/cart/:id
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await CartItem.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/cart  -> returns cart items with product details and total
router.get('/', async (req, res) => {
  try {
    const items = await CartItem.find().populate('productId');
    const cartItems = items.map(i => ({
      id: i._id,
      product: i.productId,
      qty: i.qty,
      lineTotal: i.qty * (i.productId.price || 0)
    }));
    const total = cartItems.reduce((s, it) => s + it.lineTotal, 0);
    res.json({ items: cartItems, total });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

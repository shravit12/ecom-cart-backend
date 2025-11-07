const express = require('express');
const router = express.Router();
const CartItem = require('../models/CartItem');

// POST /api/checkout  { cartItems, name, email }
router.post('/', async (req, res) => {
  try {
    const { cartItems, name, email } = req.body;
    // Basic validation
    if (!Array.isArray(cartItems)) return res.status(400).json({ message: 'cartItems must be an array' });

    // Compute total server-side in case malicious client alters totals
    const items = await CartItem.find({ _id: { $in: cartItems.map(i => i.id) }}).populate('productId');
    let total = 0;
    const receiptItems = items.map(i => {
      const line = i.qty * i.productId.price;
      total += line;
      return {
        product: i.productId.name,
        price: i.productId.price,
        qty: i.qty,
        lineTotal: line
      };
    });

    const receipt = {
      id: new Date().getTime().toString(36),
      name: name || 'Guest',
      email: email || '',
      items: receiptItems,
      total,
      timestamp: new Date().toISOString()
    };

    // For mock: clear cart
    await CartItem.deleteMany({});

    res.json({ success: true, receipt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

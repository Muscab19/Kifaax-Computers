const express = require('express');
const router = express.Router();
const { Inventory, Technician } = require('../models/InventoryModel');

// Get all inventory items
router.get('/inventory', async (req, res) => {
  try {
    const inventory = await Inventory.find();
    res.json(inventory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all technicians
router.get('/technicians', async (req, res) => {
  try {
    const technicians = await Technician.find();
    res.json(technicians);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new technician
router.post('/technicians', async (req, res) => {
  const { name, specialty, contact, status } = req.body;

  try {
    const newTechnician = new Technician({ name, specialty, contact, status });
    await newTechnician.save();
    res.status(201).json(newTechnician);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update technician
router.put('/technicians/:id', async (req, res) => {
  try {
    const technician = await Technician.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(technician);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete technician
router.delete('/technicians/:id', async (req, res) => {
  try {
    await Technician.findByIdAndDelete(req.params.id);
    res.json({ message: "Technician deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Existing inventory routes...
router.put('/inventory/decrease/:name', async (req, res) => {
  try {
    const itemName = req.params.name;
    const item = await Inventory.findOne({ name: itemName });

    if (!item) {
      console.error(`Item with name ${itemName} not found.`);
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.qty <= 0) {
      console.error(`Insufficient stock for item ${item.name}`);
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    item.qty -= 1;
    await item.save();

    console.log(`Item ${item.name} quantity decreased successfully.`);
    res.json(item);
  } catch (err) {
    console.error('Error decreasing item quantity:', err);
    res.status(500).json({ message: err.message });
  }
});

router.post('/newItem', async (req, res) => {
  const { name, qty, cost } = req.body;

  try {
    if (!name || qty == null || cost == null) {
      return res.status(400).json({ message: 'Name, quantity, and cost are required' });
    }

    const newItem = new Inventory({ name, qty, cost });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/inventory/:id', async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/inventory/:id', async (req, res) => {
  try {
    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
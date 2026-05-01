const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  specialty: {
    type: String,
    required: true
  },
  contact: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Busy', 'On Leave'],
    default: 'Available'
  }
}, { timestamps: true });

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  qty: {
    type: Number,
    required: true, 
    default: 0
  },
  cost: {
    type: Number,
    required: true
  }
}, { timestamps: true });

const Inventory = mongoose.model('Inventory', inventorySchema);
const Technician = mongoose.model('Technician', technicianSchema);

module.exports = { Inventory, Technician };
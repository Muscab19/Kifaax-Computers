const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({
  // Customer and Device Information tech
  name: {
    type: String,
    required: true,
    trim: true,
  },
  contact: {
    type: String,
    required: true,
  },
  model: {
    type: String,
    required: true,
  },
  issue: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  
  // Repair Details
  time: {
    type: String,
    required: true,
  },
  technician: {
    type: String,
    required: true,
  },
  item: {
    type: String,
    required: true,
  },
  unsolvedReason: {
    type: String
  },
  unsolvedDescription: {
      type: String
  },
  // Financial Information
  serviceFee: { 
    type: Number, 
    default: 0 
  },
  itemCost: { 
    type: Number, 
    default: 0 
  },
  totalCost: { 
    type: Number,
    default: 0
  },
  itemProfit: { 
    type: Number, 
    default: 0 
  },
  totalPaid: {
    type: Number,
    default: 0
  },
  balanceDue: {
    type: Number,
    default: 0
  },
  
  // Status Tracking
  status: {
    type: String,
    enum: ["Pending", "Solved", "Unsolved", "Partially Paid", "Completed"],
    default: "Pending",
  },
  paymentStatus: {
    type: String,
    enum: ["Unpaid", "Partially Paid", "Fully Paid"],
    default: "Unpaid"
  },
  
  // Payment History
  payments: [{
    amount: {
      type: Number,
      required: true
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    reference: {  // For EVC/eDahab tracking
      type: String
    },
    notes: {
      type: String
    }
  }],
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date
  }
});

// Automatic calculations before saving
customerSchema.pre('save', function(next) {
  // Calculate total cost if not set
  if (this.totalCost === 0) {
    this.totalCost = this.serviceFee + this.itemCost + this.itemProfit;
  }
  
  // Calculate balance due
  this.balanceDue = this.totalCost - this.totalPaid;
  
  // Update payment status
  if (this.totalCost > 0) {
    if (this.totalPaid >= this.totalCost) {
      this.paymentStatus = "Fully Paid";
      this.status = "Completed";
      if (!this.completedAt) {
        this.completedAt = new Date();
      }
    } else if (this.totalPaid > 0) {
      this.paymentStatus = "Partially Paid";
      this.status = "Solved"; // Keep as Solved until fully paid
    } else {
      this.paymentStatus = "Unpaid";
    }
  }
  
  next();
});

module.exports = mongoose.model("Customer", customerSchema);
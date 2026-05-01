const express = require("express");
const Customer = require("../models/Customer");
const router = express.Router();

// Route to add a new customer
router.post("/new-customer", async (req, res) => {
  try {
    const customer = new Customer(req.body);
    const savedCustomer = await customer.save();
    
    // Generate a receipt number (simple timestamp-based)
    const receiptNumber = `RCPT-${Date.now()}`;
    const customerWithReceipt = {
      ...savedCustomer._doc,
      receiptNumber
    }; 
    
    console.log("Customer data saved:", customerWithReceipt);
    res.json({
      success: true,
      message: "Customer added successfully",
      customer: customerWithReceipt,
    });
  } catch (error) {
    console.error("Error adding customer:", error);
    res.json({ 
      success: false,
      error: error.message 
    });
  }
});

// Route to add multiple customers at once
router.post("/new-customers-batch", async (req, res) => {
  try {
    const customers = req.body.customers; // Expect array of customers
    
    if (!Array.isArray(customers) || customers.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid customers data"
      });
    }

    const savedCustomers = await Customer.insertMany(customers);
    
    res.json({
      success: true,
      message: `${savedCustomers.length} customers added successfully`,
      customers: savedCustomers
    });
  } catch (error) {
    console.error("Error adding customers:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
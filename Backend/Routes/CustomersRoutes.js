const express = require('express');
const mongoose = require('mongoose');
const Customer = require('../models/Customer'); // Import the Customer model
const router = express.Router();

// @desc Add a new customer repair entry
router.post('/customers', async (req, res) => {

    console.log("response", req)
    const { name, contact, model, time, issue, serviceFee, itemCost, itemProfit } = req.body;

    try {
        const newCustomer = new Customer({
            name,
            contact,
            model,
            time,
            issue,
            serviceFee,
            itemCost,
            itemProfit,
            status: 'Pending'
        });

        const savedCustomer = await newCustomer.save();
        res.status(201).json(savedCustomer);
    } catch (error) {
        console.log("Error saving to MongoDB:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc Update customer details
router.put('/customers/:id', async (req, res) => {
    console.log("Update request received for ID:", req.params.id);
    console.log("Request Body:", req.body);

    try {
        const customerId = new mongoose.Types.ObjectId(req.params.id); // Convert ID to ObjectId

        const updatedCustomer = await Customer.findByIdAndUpdate(
            customerId,  // Use customerId here
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedCustomer) {
            console.log("Customer not found:", req.params.id);
            return res.status(404).json({ message: "Customer not found" });
        }

        res.status(200).json({ message: "Customer updated successfully", updatedCustomer });
    } catch (error) {
        console.error("Update error:", error); // This will show the actual error in the terminal
        res.status(500).json({ message: 'Error updating customer', error: error.message });
    }
});


// @desc Get all customer repair entries
router.post('/getCustomers', async (req, res) => {
    console.log("response")
    try {
        const customers = await Customer.find();
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc Update a specific customer’s repair status to Solved
router.put('/customers/:id/solve', async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { status: "Solved" },
            { new: true }
        );

        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        res.status(200).json({ message: "Repair marked as solved", customer });
    } catch (error) {
        res.status(500).json({ message: 'Error updating customer', error: error.message });
    }
});

// @desc Update a specific customer’s repair status to Unsolved
router.put('/customers/:id/unsolved', async (req, res) => {
    try {
        const { reason, description } = req.body;
        
        // Convert ID to ObjectId
        const customerId = new mongoose.Types.ObjectId(req.params.id);
        
        const updatedCustomer = await Customer.findByIdAndUpdate(
            customerId,
            { 
                status: 'Unsolved',
                unsolvedReason: reason,
                unsolvedDescription: description,
                technician: req.body.technician || 'Unknown'
            },
            { new: true }
        );

        if (!updatedCustomer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        res.status(200).json({ message: "Repair marked as unsolved", customer: updatedCustomer });
    } catch (error) {
        console.error("Error in unsolved route:", error);
        res.status(500).json({ message: 'Error updating customer', error: error.message });
    }
});

// @desc Delete a customer repair entry
router.delete('/customers/:id', async (req, res) => {
    try {
        await Customer.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Customer deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting customer', error: error.message });
    }
});

module.exports = router;
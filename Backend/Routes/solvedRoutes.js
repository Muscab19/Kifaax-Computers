const express = require("express");
const Customer = require("../models/Customer");
const router = express.Router(); 

// Get all solved customer repairs
// Get all solved customer repairs
router.post('/solved', async (req, res) => {
    console.log("Attempting to fetch solved customer repairs");
    try {
        const solvedRepairs = await Customer.find(
            { status: 'Solved' }, 
            'name contact model issue technician item serviceFee itemCost itemSellingPrice itemProfit totalCost totalPaid balanceDue payments paymentStatus'
        ).lean(); // Add .lean() for better performance
        
        console.log("Found repairs count:", solvedRepairs.length); // Debug log

        // Calculate item profit and total cost for each repair
        const repairsWithCalculations = solvedRepairs.map(repair => {
            // Ensure all numeric fields are numbers
            repair.serviceFee = Number(repair.serviceFee) || 0;
            repair.itemCost = Number(repair.itemCost) || 0;
            repair.itemSellingPrice = Number(repair.itemSellingPrice) || 0;
            repair.totalPaid = Number(repair.totalPaid) || 0;

            // Calculate item profit if not set
            if (typeof repair.itemProfit === 'undefined' || repair.itemProfit === null) {
                repair.itemProfit = repair.itemSellingPrice - repair.itemCost;
            } else {
                repair.itemProfit = Number(repair.itemProfit) || 0;
            }
            
            // Calculate total cost if not set
            if (typeof repair.totalCost === 'undefined' || repair.totalCost === null) {
                repair.totalCost = repair.serviceFee + repair.itemCost + repair.itemProfit;
            } else {
                repair.totalCost = Number(repair.totalCost) || 0;
            }
            
            // Calculate balance due if not set
            if (typeof repair.balanceDue === 'undefined' || repair.balanceDue === null) {
                repair.balanceDue = repair.totalCost - repair.totalPaid;
            } else {
                repair.balanceDue = Number(repair.balanceDue) || 0;
            }
            
            return repair;
        });

        console.log("Processed repairs count:", repairsWithCalculations.length); // Debug log

        res.status(200).json(repairsWithCalculations);
    } catch (error) {
        console.error("Error fetching solved repairs:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Add payment to a repair (partial or full)
router.post('/solved/:id/payments', async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, reference, notes } = req.body;

        const repair = await Customer.findById(id);
        if (!repair) {
            return res.status(404).json({ message: 'Repair not found' });
        }

        // Calculate item profit if not set
        if (typeof repair.itemProfit === 'undefined' || repair.itemProfit === null) {
            repair.itemProfit = (repair.itemSellingPrice || 0) - (repair.itemCost || 0);
        }

        // Calculate total cost if not set
        if (typeof repair.totalCost === 'undefined' || repair.totalCost === null) {
            repair.totalCost = (repair.serviceFee || 0) + (repair.itemCost || 0) + (repair.itemProfit || 0);
        }

        // Add new payment
        repair.payments.push({ 
            amount: parseFloat(amount), 
            reference, 
            notes,
            date: new Date()
        });
        
        repair.totalPaid = (repair.totalPaid || 0) + parseFloat(amount);
        
        // Calculate new balance
        const newBalance = repair.totalCost - repair.totalPaid;
        repair.balanceDue = newBalance;

        // Update status based on payment
        if (newBalance <= 0) {
            repair.status = 'Completed';
            repair.paymentStatus = 'Fully Paid';
            repair.completedAt = new Date();
        } else {
            repair.paymentStatus = 'Partially Paid';
        }

        const updatedRepair = await repair.save();

        res.status(200).json({
            repair: updatedRepair,
            isFullyPaid: newBalance <= 0
        });
    } catch (error) {
        console.error("Error adding payment:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Mark repair as completed (fully paid)
router.put('/solved/complete/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedRepair = await Customer.findByIdAndUpdate(
            id,
            { 
                status: 'Completed',
                paymentStatus: 'Fully Paid',
                completedAt: new Date(),
                balanceDue: 0
            },
            { new: true }
        );

        if (!updatedRepair) {
            return res.status(404).json({ message: 'Repair not found' });
        }

        res.status(200).json(updatedRepair);
    } catch (error) {
        console.error("Error completing repair:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
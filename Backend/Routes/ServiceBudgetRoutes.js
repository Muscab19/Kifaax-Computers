const express = require('express');
const Customer = require('../models/Customer');
const router = express.Router();

// Route to get all repairs marked as "Completed" or "Paid" for Service Budget
router.post('/serviceBudget', async (req, res) => {
    console.log("request")
    try {
        const completedRepairs = await Customer.find(
            { status: { $in: ['Completed', 'Paid'] } },
            'name contact model issue serviceFee technician createdAt' // Ensure serviceFee is included
        );        

        if (completedRepairs.length === 0) {
            return res.status(404).json({ message: 'No completed or paid repairs found for service budget' });
        }

        // Send only the necessary data
        res.status(200).json(completedRepairs);
    } catch (error) {
        console.error("Error in serviceBudget route:", error); // Log the error for debugging
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

module.exports = router;
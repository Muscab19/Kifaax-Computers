const express = require('express');
const Customer = require('../models/Customer');
const router = express.Router();

// Get all fully paid repairs (both from solved and partial payments)
router.post('/taken', async (req, res) => {
  try {
    const completedRepairs = await Customer.aggregate([
      {
        $addFields: {
          calculatedTotal: {
            $sum: [
              { $ifNull: ["$serviceFee", 0] },
              { $ifNull: ["$itemCost", 0] },
              { $ifNull: ["$itemProfit", 0] }
            ]
          },
          totalPaid: { $ifNull: ["$totalPaid", 0] } // Ensure totalPaid exists
        }
      },
      {
        $match: {
          $expr: { $gte: ["$totalPaid", "$calculatedTotal"] },
          status: { $in: ["Completed", "Paid"] }
        }
      },
      {
        $project: {
          name: 1,
          contact: 1,
          model: 1,
          issue: 1,
          technician: 1,
          totalCost: "$calculatedTotal",
          totalPaid: 1,
          status: 1,
          payments: 1,
          createdAt: 1,
          completedAt: 1
        }
      },
      { $sort: { completedAt: -1 } }
    ]);

    console.log("Completed Repairs Found:", completedRepairs); // Debugging output

    if (completedRepairs.length === 0) {
      console.warn("No completed repairs found. Possible cause: totalPaid mismatch.");
    }

    res.status(200).json(completedRepairs);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Delete a completed repair
router.delete('/customers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRepair = await Customer.findByIdAndDelete(id);

    if (!deletedRepair) {
      return res.status(404).json({ 
        success: false, 
        message: 'Repair not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Repair deleted successfully" 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server Error', 
      error: error.message 
    });
  }
});

module.exports = router;
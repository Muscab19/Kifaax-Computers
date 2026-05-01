const express = require("express");
const router = express.Router();
const Repairs = require("../models/Customer");
const { isValidObjectId } = require("mongoose");

/**
 * Calculate total profit (serviceFee + itemProfit) for a given date range
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Promise<number>} Total profit
 */
const calculateProfit = async (startDate, endDate) => {
  try {
    const income = await Repairs.aggregate([
      { 
        $match: { 
          createdAt: { 
            $gte: startDate, 
            $lt: endDate 
          },
          // Optional: Add status filter for completed repairs only
          // status: "completed"
        } 
      },
      {
        $group: {
          _id: null,
          total: { 
            $sum: { 
              $cond: {
                if: { $and: [
                  { $ne: ["$serviceFee", null] },
                  { $ne: ["$itemProfit", null] }
                ]},
                then: { $add: ["$serviceFee", "$itemProfit"] },
                else: 0
              }
            }
          },
          count: { $sum: 1 }
        }
      }
    ]);
    
    return income.length ? income[0].total : 0;
  } catch (error) {
    console.error("Error in calculateProfit:", error);
    throw new Error("Failed to calculate profit");
  }
};

/**
 * @route GET /api/net-income
 * @desc Get net income data for different time periods
 * @access Private
 */
router.get("/net-income", async (req, res) => {
  try {
    const { month, year } = req.query;
    
    // Validate query parameters
    if (!month || !year) {
      return res.status(400).json({ 
        error: "Month and year parameters are required" 
      });
    }

    const monthNum = parseInt(month);
    const yearNum = parseInt(year);
    
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return res.status(400).json({ 
        error: "Invalid month parameter" 
      });
    }
    
    if (isNaN(yearNum) || yearNum < 2000 || yearNum > 2100) {
      return res.status(400).json({ 
        error: "Invalid year parameter" 
      });
    }

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const startOfMonth = new Date(yearNum, monthNum - 1, 1);
    const endOfMonth = new Date(yearNum, monthNum, 0); // Last day of month
    const startOfYear = new Date(yearNum, 0, 1);
    const endOfYear = new Date(yearNum, 11, 31, 23, 59, 59, 999);

    // Execute all calculations in parallel for better performance
    const [
      yearlyIncome,
      monthlyIncome,
      weeklyIncome,
      todaysIncome
    ] = await Promise.all([
      calculateProfit(startOfYear, endOfYear),
      calculateProfit(startOfMonth, endOfMonth),
      calculateProfit(startOfWeek, new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000)),
      calculateProfit(startOfDay, new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000))
    ]);

    res.json({
      success: true,
      data: {
        yearlyIncome,
        monthlyIncome,
        weeklyIncome,
        todaysIncome,
        currency: "USD",
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("Error in net-income endpoint:", error);
    
    const statusCode = error.name === 'ValidationError' ? 400 : 500;
    
    res.status(statusCode).json({ 
      success: false,
      error: error.message || "Internal server error",
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
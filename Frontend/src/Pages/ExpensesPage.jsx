import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaTrashAlt, 
  FaPlusCircle, 
  FaDollarSign, 
  FaReceipt, 
  FaCalendarAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSpinner,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';

function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({ name: '', amount: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [monthlyTotal, setMonthlyTotal] = useState(0);

  // Fetch expenses on initial load
  useEffect(() => {
    fetchExpenses();
  }, []);

  // Filter expenses when month changes or expenses update
  useEffect(() => {
    filterExpensesByMonth();
  }, [currentMonth, expenses]);

  const fetchExpenses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://68.183.31.91:3000/api/expenses');
      console.log('Expenses API Response:', response.data);
      
      const expensesData = Array.isArray(response.data) ? response.data : [];
      
      // Log each expense's date for debugging
      expensesData.forEach((expense, index) => {
        console.log(`Expense ${index}:`, {
          id: expense._id,
          name: expense.name,
          amount: expense.amount,
          createdAt: expense.createdAt,
          date: expense.date,
          parsedDate: expense.createdAt ? new Date(expense.createdAt) : 'No date'
        });
      });
      
      setExpenses(expensesData);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setError('Failed to load expenses. Please try again.');
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const filterExpensesByMonth = () => {
    const month = currentMonth.getMonth();
    const year = currentMonth.getFullYear();
    
    console.log('Filtering for month:', month, 'year:', year);
    console.log('All expenses:', expenses);
    
    const filtered = expenses.filter(expense => {
      // Use createdAt if available, otherwise use current date as fallback
      let expenseDate;
      
      if (expense.createdAt) {
        expenseDate = new Date(expense.createdAt);
      } else if (expense.date) {
        expenseDate = new Date(expense.date);
      } else {
        // If no date field, use current date (but log a warning)
        console.warn('Expense has no date field:', expense);
        expenseDate = new Date(); // Default to current date
      }
      
      // Check if date is valid
      if (isNaN(expenseDate.getTime())) {
        console.error('Invalid date for expense:', expense);
        return false;
      }
      
      const expenseMonth = expenseDate.getMonth();
      const expenseYear = expenseDate.getFullYear();
      
      return expenseMonth === month && expenseYear === year;
    });
    
    console.log('Filtered expenses:', filtered);
    
    setFilteredExpenses(filtered);
    
    // Calculate monthly total
    const total = filtered.reduce((sum, expense) => sum + (expense.amount || 0), 0);
    setMonthlyTotal(total);
  };

  const handleMonthChange = (direction) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const goToCurrentMonth = () => {
    setCurrentMonth(new Date());
  };

  const formatMonthYear = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  // Add new expense
  const handleAddExpense = async () => {
    if (!newExpense.name.trim() || !newExpense.amount || parseFloat(newExpense.amount) <= 0) {
      setError('Please enter a valid expense name and amount');
      return;
    }

    setIsAdding(true);
    setError(null);
    setSuccess('');

    try {
      const response = await axios.post('http://68.183.31.91:3000/api/expenses', {
        name: newExpense.name,
        amount: parseFloat(newExpense.amount)
      });
      
      console.log('New expense response:', response.data);
      
      const newExpenseData = response.data;
      
      // Ensure the new expense has a createdAt date
      if (!newExpenseData.createdAt) {
        newExpenseData.createdAt = new Date().toISOString();
      }
      
      setExpenses(prev => [...prev, newExpenseData]);
      setNewExpense({ name: '', amount: '' });
      setSuccess('Expense added successfully!');
      
      // Stay on current month - new expense will be visible if it's in current month
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error adding expense:', error);
      
      // Better error message
      if (error.response) {
        setError(`Failed to add expense: ${error.response.data.error || error.response.statusText}`);
      } else if (error.request) {
        setError('No response from server. Please check if server is running.');
      } else {
        setError('Failed to add expense. Please try again.');
      }
    } finally {
      setIsAdding(false);
    }
  };

  // Delete an expense
  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    try {
      await axios.delete(`http://68.183.31.91:3000/api/expenses/${id}`);
      setExpenses(prev => prev.filter((expense) => expense._id !== id));
      setSuccess('Expense deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting expense:', error);
      setError('Failed to delete expense. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) {
      return new Date().toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    }
    
    try {
      // Handle MongoDB ISODate strings
      let date;
      
      if (typeof dateString === 'string') {
        // MongoDB returns dates as ISO strings
        date = new Date(dateString);
      } else if (dateString instanceof Date) {
        date = dateString;
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) {
        console.error('Invalid date:', dateString);
        return 'Invalid Date';
      }
      
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Date formatting error:', error, 'for date:', dateString);
      return 'Invalid Date';
    }
  };

  // Check if current month is the actual current month
  const isCurrentMonth = () => {
    const now = new Date();
    return currentMonth.getMonth() === now.getMonth() && 
           currentMonth.getFullYear() === now.getFullYear();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FaReceipt className="text-3xl text-[#1D00F7]" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Expense Management</h1>
          </div>
          <p className="text-gray-600">Track and manage company expenses efficiently</p>
        </div>

        {/* Month Navigation */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <FaCalendarAlt className="text-[#1D00F7] mr-2" />
              <h2 className="text-lg font-semibold text-gray-700">Expenses for:</h2>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => handleMonthChange(-1)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Previous Month"
              >
                <FaChevronLeft className="text-gray-600" />
              </button>
              
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-[#1D00F7]">
                  {formatMonthYear(currentMonth)}
                </span>
                {!isCurrentMonth() && (
                  <button
                    onClick={goToCurrentMonth}
                    className="text-sm bg-[#1D00F7] text-white px-3 py-1 rounded hover:bg-emerald-700 transition-colors"
                  >
                    Current
                  </button>
                )}
              </div>
              
              <button
                onClick={() => handleMonthChange(1)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Next Month"
                disabled={isCurrentMonth()}
              >
                <FaChevronRight className={`${isCurrentMonth() ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Expenses List & Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monthly Expenses</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">${monthlyTotal.toFixed(2)}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-lg">
                    <FaDollarSign className="text-[#1D00F7] text-xl" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Count</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{filteredExpenses.length}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <FaReceipt className="text-blue-600 text-xl" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg. Expense</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      ${filteredExpenses.length > 0 ? (monthlyTotal / filteredExpenses.length).toFixed(2) : '0.00'}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <FaCalendarAlt className="text-purple-600 text-xl" />
                  </div>
                </div>
              </div>
            </div>

            {/* Add Expense Form */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Add New Expense</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expense Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Office Supplies, Software Subscription"
                      value={newExpense.name}
                      onChange={(e) => setNewExpense({ ...newExpense, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount ($)
                    </label>
                    <input
                      type="number"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                    />
                  </div>
                </div>
                <button
                  onClick={handleAddExpense}
                  disabled={isAdding}
                  className="w-full md:w-auto px-6 py-3 bg-[#1D00F7] text-white font-medium rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  {isAdding ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <FaPlusCircle />
                      Add Expense
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">
                  Expenses for {formatMonthYear(currentMonth)}
                </h2>
                <div className="text-sm text-gray-500">
                  {filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}
                </div>
              </div>
              
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <FaSpinner className="animate-spin text-3xl text-[#1D00F7] mb-4" />
                  <p className="text-gray-600">Loading expenses...</p>
                </div>
              ) : error ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <FaExclamationTriangle className="text-3xl text-red-500 mb-4" />
                  <p className="text-gray-800 font-medium">{error}</p>
                  <button
                    onClick={fetchExpenses}
                    className="mt-4 px-4 py-2 bg-[#1D00F7] text-white rounded-lg hover:bg-emerald-700"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredExpenses.length === 0 ? (
                <div className="py-12 text-center">
                  <FaReceipt className="text-4xl text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No expenses for {formatMonthYear(currentMonth)}</p>
                  <p className="text-gray-500 text-sm mt-1">Add your first expense above</p>
                  {!isCurrentMonth() && (
                    <button
                      onClick={goToCurrentMonth}
                      className="mt-4 px-4 py-2 bg-[#1D00F7] text-white rounded-lg hover:bg-emerald-700"
                    >
                      Go to Current Month
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Description</th>
                        <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Date</th>
                        <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Amount</th>
                        <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredExpenses.map((expense) => (
                        <tr key={expense._id} className="hover:bg-gray-50 transition">
                          <td className="py-4 px-6">
                            <div>
                              <p className="font-medium text-gray-800">{expense.name}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-gray-600">
                            {formatDate(expense.createdAt || expense.date)}
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-semibold text-gray-800">
                              ${expense.amount.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleDeleteExpense(expense._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete expense"
                            >
                              <FaTrashAlt />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Summary & Notifications */}
          <div className="space-y-8">
            {/* Total Expense Card */}
            <div className="bg-gradient-to-br from-[#1D00F7] to-emerald-800 rounded-xl shadow-lg p-8 text-white">
              <div className="flex items-center justify-between mb-6">
                <FaDollarSign className="text-4xl opacity-80" />
                <div className="text-right">
                  <p className="text-sm opacity-90">{formatMonthYear(currentMonth)}</p>
                </div>
              </div>
              
              <div className="text-center mb-6">
                <p className="text-sm font-medium opacity-90 mb-2">Monthly Expenses</p>
                <p className="text-5xl font-bold">${monthlyTotal.toFixed(2)}</p>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                <p className="text-sm opacity-90 mb-1">Average per expense</p>
                <p className="text-xl font-semibold">
                  ${filteredExpenses.length > 0 ? (monthlyTotal / filteredExpenses.length).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>

            {/* Notifications/Status */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Status</h3>
              <div className="space-y-4">
                {success && (
                  <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <FaCheckCircle className="text-[#1D00F7] flex-shrink-0" />
                    <p className="text-sm text-emerald-800">{success}</p>
                  </div>
                )}
                
                {error && (
                  <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <FaExclamationTriangle className="text-red-600 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}
                
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">{filteredExpenses.length}</span> expense{filteredExpenses.length !== 1 ? 's' : ''} in {formatMonthYear(currentMonth)}
                  </p>
                </div>

                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-purple-800">
                    <span className="font-semibold">{expenses.length}</span> total expense{expenses.length !== 1 ? 's' : ''} all time
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Highest Expense</span>
                  <span className="font-semibold text-gray-800">
                    ${filteredExpenses.length > 0 ? Math.max(...filteredExpenses.map(e => e.amount)).toFixed(2) : '0.00'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Lowest Expense</span>
                  <span className="font-semibold text-gray-800">
                    ${filteredExpenses.length > 0 ? Math.min(...filteredExpenses.map(e => e.amount)).toFixed(2) : '0.00'}
                  </span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">Compare with:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleMonthChange(-1)}
                      className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-gray-700"
                    >
                      Previous Month
                    </button>
                    <button
                      onClick={goToCurrentMonth}
                      className="text-xs bg-emerald-100 hover:bg-emerald-200 px-2 py-1 rounded text-emerald-700"
                    >
                      Current Month
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExpensesPage;

// const handleAddExpense = async () => {
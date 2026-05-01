import React, { useState, useEffect } from "react";
import { 
  FaCalendarAlt, 
  FaCalendarWeek, 
  FaMoneyBillWave, 
  FaChevronLeft, 
  FaChevronRight,
  FaChartLine,
  FaExclamationCircle,
  FaSync,
  FaReceipt,
  FaBalanceScale
} from "react-icons/fa";
import axios from 'axios';

// Move utility functions outside components to make them globally available
const formatCurrency = (amount) => 
  new Intl.NumberFormat("en-US", { 
    style: "currency", 
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount || 0);

const formatMonthYear = (date) => {
  return date.toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });
};

const formatTime = (isoString) => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
};

const NetIncomeDashboard = () => {
  const [netIncome, setNetIncome] = useState({
    yearlyIncome: 0,
    monthlyIncome: 0,
    weeklyIncome: 0,
    todaysIncome: 0
  });
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchNetIncome = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch income data
      const incomeResponse = await fetch(
        `http://68.183.31.91:3000/api/net-income?month=${currentMonth.getMonth() + 1}&year=${currentMonth.getFullYear()}`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (!incomeResponse.ok) {
        throw new Error(`Server responded with status: ${incomeResponse.status}`);
      }

      const incomeResult = await incomeResponse.json();
      
      // Handle different response structures for income
      let incomeData = {
        yearlyIncome: 0,
        monthlyIncome: 0,
        weeklyIncome: 0,
        todaysIncome: 0
      };

      if (incomeResult && incomeResult.data) {
        incomeData = {
          yearlyIncome: Number(incomeResult.data.yearlyIncome) || 0,
          monthlyIncome: Number(incomeResult.data.monthlyIncome) || 0,
          weeklyIncome: Number(incomeResult.data.weeklyIncome) || 0,
          todaysIncome: Number(incomeResult.data.todaysIncome) || 0,
        };
        setLastUpdated(incomeResult.data.lastUpdated || new Date().toISOString());
      } else if (incomeResult && typeof incomeResult === 'object') {
        incomeData = {
          yearlyIncome: Number(incomeResult.yearlyIncome) || 0,
          monthlyIncome: Number(incomeResult.monthlyIncome) || 0,
          weeklyIncome: Number(incomeResult.weeklyIncome) || 0,
          todaysIncome: Number(incomeResult.todaysIncome) || 0,
        };
        setLastUpdated(incomeResult.lastUpdated || new Date().toISOString());
      }
      
      setNetIncome(incomeData);

      // Fetch expenses for the same month
      try {
        const expensesResponse = await axios.get('http://68.183.31.91:3000/api/expenses');
        const expensesData = Array.isArray(expensesResponse.data) ? expensesResponse.data : [];
        
        // Filter expenses for current month
        const month = currentMonth.getMonth();
        const year = currentMonth.getFullYear();
        
        const monthlyExpensesTotal = expensesData
          .filter(expense => {
            const expenseDate = new Date(expense.createdAt || expense.date);
            return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
          })
          .reduce((sum, expense) => sum + (expense.amount || 0), 0);
        
        setMonthlyExpenses(monthlyExpensesTotal);
        
        // Calculate net profit (Income - Expenses)
        setNetProfit(incomeData.monthlyIncome - monthlyExpensesTotal);
      } catch (expenseError) {
        console.error('Error fetching expenses:', expenseError);
        setMonthlyExpenses(0);
        setNetProfit(incomeData.monthlyIncome);
      }
      
    } catch (err) {
      console.error('Error fetching net income:', err);
      setError(err.message || 'Failed to load financial data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNetIncome();
  }, [currentMonth]);

  const handleMonthChange = (direction) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const handleRefresh = () => {
    fetchNetIncome();
  };

  const isCurrentMonth = () => {
    const now = new Date();
    return currentMonth.getMonth() === now.getMonth() && 
           currentMonth.getFullYear() === now.getFullYear();
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg p-8">
          <div className="flex flex-col items-center text-center">
            <FaExclamationCircle className="text-red-500 text-4xl mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Unable to Load Financial Data
            </h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchNetIncome}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <FaSync />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <FaChartLine className="text-blue-600 text-2xl" />
              <h1 className="text-3xl font-bold text-gray-900">
                Financial Dashboard
              </h1>
            </div>
            <p className="text-gray-600">
              Overview of income, expenses, and net profit
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {lastUpdated && (
              <div className="text-sm text-gray-500">
                Last updated: {formatTime(lastUpdated)}
              </div>
            )}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <FaCalendarAlt className="text-[#1D00F7] mr-2" />
              <h2 className="text-lg font-semibold text-gray-700">Financials for:</h2>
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
                    onClick={() => setCurrentMonth(new Date())}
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

        {/* Dashboard Content */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading financial data...</p>
            </div>
          ) : (
            <>
              {/* Summary Cards - Now with 5 cards including Net Profit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <SummaryCard
                  icon={<FaMoneyBillWave className="text-green-600" />}
                  label="Today's Income"
                  value={formatCurrency(netIncome.todaysIncome)}
                  subtitle="Current day"
                  trend="daily"
                />
                <SummaryCard
                  icon={<FaCalendarWeek className="text-blue-600" />}
                  label="Weekly Income"
                  value={formatCurrency(netIncome.weeklyIncome)}
                  subtitle="Last 7 days"
                  trend="weekly"
                />
                <MonthlySummaryCard
                  icon={<FaCalendarAlt className="text-purple-600" />}
                  label="Monthly Income"
                  value={formatCurrency(netIncome.monthlyIncome)}
                  month={formatMonthYear(currentMonth)}
                />
                <SummaryCard
                  icon={<FaReceipt className="text-orange-600" />}
                  label="Monthly Expenses"
                  value={formatCurrency(monthlyExpenses)}
                  subtitle={formatMonthYear(currentMonth)}
                  trend="expenses"
                />
                <NetProfitCard
                  icon={<FaBalanceScale className="text-[#1D00F7]" />}
                  label="Net Profit"
                  value={formatCurrency(netProfit)}
                  income={netIncome.monthlyIncome}
                  expenses={monthlyExpenses}
                  month={formatMonthYear(currentMonth)}
                />
              </div>

              {/* Profit/Loss Analysis */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Profit/Loss Analysis for {formatMonthYear(currentMonth)}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className={`p-6 rounded-xl ${netProfit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                    <p className="text-sm font-medium text-gray-600 mb-2">Monthly Income</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(netIncome.monthlyIncome)}</p>
                  </div>
                  <div className="p-6 rounded-xl bg-orange-50">
                    <p className="text-sm font-medium text-gray-600 mb-2">Monthly Expenses</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(monthlyExpenses)}</p>
                  </div>
                  <div className={`p-6 rounded-xl ${netProfit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                    <p className="text-sm font-medium text-gray-600 mb-2">Net Result</p>
                    <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(Math.abs(netProfit))}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {netProfit >= 0 ? 'Profit' : 'Loss'}
                    </p>
                  </div>
                </div>

                {/* Profit Margin */}
                {netIncome.monthlyIncome > 0 && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700">Profit Margin:</span>
                      <span className={`text-lg font-bold ${((netProfit / netIncome.monthlyIncome) * 100) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {((netProfit / netIncome.monthlyIncome) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                      <div 
                        className={`h-2.5 rounded-full ${netProfit >= 0 ? 'bg-green-600' : 'bg-red-600'}`}
                        style={{ width: `${Math.min(100, Math.max(0, (netProfit / netIncome.monthlyIncome) * 100))}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Performance Metrics */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Performance Metrics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MetricCard
                    label="Daily Average (Income)"
                    value={formatCurrency(netIncome.yearlyIncome / 365)}
                    description="Based on annual income"
                  />
                  <MetricCard
                    label="Monthly Average (Income)"
                    value={formatCurrency(netIncome.yearlyIncome / 12)}
                    description="Based on annual income"
                  />
                  <MetricCard
                    label="Expense Ratio"
                    value={`${netIncome.monthlyIncome > 0 ? ((monthlyExpenses / netIncome.monthlyIncome) * 100).toFixed(1) : '0'}%`}
                    description="Expenses vs Income"
                  />
                  <MetricCard
                    label="YTD Net Profit"
                    value={formatCurrency(netIncome.yearlyIncome - (monthlyExpenses * (currentMonth.getMonth() + 1)))}
                    description="Year to date"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Data updated in real-time. All figures in USD.</p>
          <p className="mt-1">Net Profit = Income - Expenses for the selected month.</p>
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, subtitle, trend }) => (
  <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
    <div className="flex items-start justify-between mb-4">
      <div className="p-3 bg-gray-100 rounded-lg">
        <div className="text-2xl">{icon}</div>
      </div>
      <span className={`text-xs font-medium px-2 py-1 rounded ${
        trend === 'daily' ? 'bg-green-100 text-green-700' :
        trend === 'weekly' ? 'bg-blue-100 text-blue-700' :
        trend === 'expenses' ? 'bg-orange-100 text-orange-700' :
        'bg-gray-100 text-gray-700'
      }`}>
        {trend}
      </span>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-1">{label}</h3>
    <p className={`text-2xl font-bold mb-2 ${
      trend === 'daily' ? 'text-green-700' :
      trend === 'weekly' ? 'text-blue-700' :
      trend === 'expenses' ? 'text-orange-700' :
      'text-gray-900'
    }`}>
      {value}
    </p>
    {subtitle && (
      <p className="text-sm text-gray-500">{subtitle}</p>
    )}
  </div>
);

const MonthlySummaryCard = ({ icon, label, value, month }) => (
  <div className="bg-gradient-to-br from-white to-purple-50 border border-purple-100 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
    <div className="flex items-start justify-between mb-4">
      <div className="p-3 bg-purple-100 rounded-lg">
        <div className="text-2xl text-purple-600">{icon}</div>
      </div>
      <span className="text-xs font-medium px-2 py-1 bg-purple-100 text-purple-700 rounded">
        monthly
      </span>
    </div>
    
    <h3 className="text-lg font-semibold text-gray-900 mb-1">{label}</h3>
    <p className="text-2xl font-bold text-purple-700 mb-4">{value}</p>
    
    <div className="border-t pt-4">
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">{month}</p>
      </div>
    </div>
  </div>
);

const NetProfitCard = ({ icon, label, value, income, expenses, month }) => {
  const isProfit = income >= expenses;
  const profitColor = isProfit ? 'text-[#1D00F7]' : 'text-red-600';
  const bgColor = isProfit ? 'bg-emerald-50' : 'bg-red-50';
  const borderColor = isProfit ? 'border-emerald-100' : 'border-red-100';
  
  return (
    <div className={`bg-gradient-to-br from-white to-${isProfit ? 'emerald' : 'red'}-50 border ${borderColor} rounded-xl p-6 hover:shadow-lg transition-all duration-200`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 ${bgColor} rounded-lg`}>
          <div className={`text-2xl ${profitColor}`}>{icon}</div>
        </div>
        <span className={`text-xs font-medium px-2 py-1 ${bgColor} ${profitColor} rounded`}>
          {isProfit ? 'profit' : 'loss'}
        </span>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{label}</h3>
      <p className={`text-2xl font-bold ${profitColor} mb-4`}>{value}</p>
      
      <div className="border-t pt-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Income:</span>
            <span className="font-medium text-gray-900">{formatCurrency(income)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Expenses:</span>
            <span className="font-medium text-gray-900">{formatCurrency(expenses)}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold">
            <span className="text-gray-700">Result:</span>
            <span className={profitColor}>{isProfit ? 'Profit' : 'Loss'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, description }) => (
  <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
    <p className="text-sm text-gray-600 mb-1">{label}</p>
    <p className="text-xl font-semibold text-gray-900">{value}</p>
    {description && (
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    )}
  </div>
);

export default NetIncomeDashboard;
import React, { useState, useEffect, useMemo } from 'react';
import { APIClient } from "../helpers/api_helper";
import { ItemProfitPage } from "../helpers/url_helper";
import {
  FaDollarSign,
  FaChartLine,
  FaExclamationTriangle,
  FaSync,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaFilter,
  FaSearch
} from 'react-icons/fa';

const ItemProfit = () => {
  const [profitData, setProfitData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'profitAmount', direction: 'desc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalProfit: 0,
    averageProfit: 0,
    totalEntries: 0
  });

  // Calculate statistics
  useEffect(() => {
    if (profitData.length > 0) {
      const totalProfit = profitData.reduce((sum, item) => sum + (parseFloat(item.profitAmount) || 0), 0);
      const totalEntries = profitData.length;
      const averageProfit = totalProfit / totalEntries;

      setStats({
        totalProfit,
        averageProfit,
        totalEntries
      });
    }
  }, [profitData]);

  // Fetch item profit data from the backend
  const fetchProfitData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const response = await APIClient({
        Uri: ItemProfitPage,
        Method: "POST",
        data: {}
      });

      console.log("API Response:", response);
      
      // Handle different response structures
      let data = [];
      
      if (Array.isArray(response)) {
        // Response is directly an array
        data = response;
      } else if (response && Array.isArray(response.data)) {
        // Response has data property that's an array
        data = response.data;
      } else if (response && response.profits && Array.isArray(response.profits)) {
        // Response has profits property
        data = response.profits;
      } else {
        console.warn('Unexpected response structure:', response);
        data = [];
      }
      
      // Process the data to ensure consistent format
      const processedData = data.map(item => ({
        customer: item.customer || item.name || item.customerName || 'Unknown',
        issue: item.issue || item.problem || 'No issue specified',
        profitAmount: parseFloat(item.itemProfit || item.profit || item.profitAmount || 0) || 0,
        // Keep original data
        ...item
      }));
      
      setProfitData(processedData);
    } catch (error) {
      console.error("Error fetching profit data:", error);
      setError(error.message || 'Failed to load profit data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfitData();
  }, []);

  // Sort data
  const sortedData = useMemo(() => {
    if (!profitData.length) return [];

    const sortableData = [...profitData];
    sortableData.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sortableData;
  }, [profitData, sortConfig]);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return sortedData;

    const searchLower = searchTerm.toLowerCase();
    return sortedData.filter(item =>
      (item.customer && item.customer.toLowerCase().includes(searchLower)) ||
      (item.issue && item.issue.toLowerCase().includes(searchLower)) ||
      item.profitAmount.toString().includes(searchTerm)
    );
  }, [sortedData, searchTerm]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400 ml-1" />;
    return sortConfig.direction === 'asc' 
      ? <FaSortUp className="text-blue-600 ml-1" /> 
      : <FaSortDown className="text-blue-600 ml-1" />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1D00F7] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profit data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
          <div className="flex flex-col items-center text-center">
            <FaExclamationTriangle className="text-red-500 text-4xl mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Unable to Load Data</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => fetchProfitData()}
              className="px-6 py-2 bg-[#1D00F7] text-white rounded-lg hover:bg-[#00332C] transition-colors flex items-center gap-2"
            >
              <FaSync /> Try Again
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
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#1D00F7] rounded-lg">
                <FaChartLine className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Profit Margin Analysis</h1>
                <p className="text-gray-600">Detailed breakdown of item-level profitability</p>
              </div>
            </div>
            
            <button
              onClick={() => fetchProfitData(false)}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 disabled:opacity-50"
            >
              <FaSync className={isRefreshing ? "animate-spin" : ""} />
              {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Profit</h3>
                <FaDollarSign className="text-green-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalProfit)}</p>
              <p className="text-sm text-gray-500 mt-2">Across all items</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Average Profit</h3>
                <FaChartLine className="text-blue-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.averageProfit)}</p>
              <p className="text-sm text-gray-500 mt-2">Per item</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Entries</h3>
                <div className="w-8 h-8 bg-[#1D00F7] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">{stats.totalEntries}</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalEntries}</p>
              <p className="text-sm text-gray-500 mt-2">Profit records</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Table Header with Search */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <FaFilter className="text-gray-400" />
                <h2 className="text-xl font-semibold text-gray-800">Profit Details</h2>
              </div>
              
              <div className="relative w-full md:w-64">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers or issues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('customer')}
                  >
                    <div className="flex items-center">
                      Customer
                      {getSortIcon('customer')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('issue')}
                  >
                    <div className="flex items-center">
                      Issue / Problem
                      {getSortIcon('issue')}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('profitAmount')}
                  >
                    <div className="flex items-center">
                      Profit Amount
                      {getSortIcon('profitAmount')}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredData.length > 0 ? (
                  filteredData.map((entry, index) => (
                    <tr 
                      key={`${entry.customer}-${index}`} 
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entry.customer || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-800 max-w-xs truncate">{entry.issue || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-bold ${parseFloat(entry.profitAmount) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(parseFloat(entry.profitAmount) || 0)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <FaSearch className="text-gray-400 text-3xl mb-3" />
                        <p className="text-gray-500">
                          {searchTerm ? 'No results found for your search.' : 'No profit data available.'}
                        </p>
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="mt-2 text-sm text-[#1D00F7] hover:text-[#00332C]"
                          >
                            Clear search
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row md:items-center justify-between text-sm text-gray-600">
              <div>
                Showing <span className="font-semibold">{filteredData.length}</span> of{' '}
                <span className="font-semibold">{profitData.length}</span> entries
                {searchTerm && (
                  <span className="ml-2">
                    (filtered from {profitData.length} total entries)
                  </span>
                )}
              </div>
              <div className="mt-2 md:mt-0">
                Sorted by <span className="font-semibold text-[#1D00F7]">{sortConfig.key}</span> in{' '}
                <span className="font-semibold text-[#1D00F7]">{sortConfig.direction}</span> order
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Data updates in real-time. Click refresh to load the latest profit information.</p>
        </div>
      </div>
    </div>
  );
};

export default ItemProfit;
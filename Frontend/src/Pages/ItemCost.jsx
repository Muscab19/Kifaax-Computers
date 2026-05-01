import React, { useState, useEffect, useMemo } from 'react';
import { APIClient } from "../helpers/api_helper";
import { itemCostPage } from "../helpers/url_helper";
import {
  FaDollarSign,
  FaBoxOpen,
  FaChartBar,
  FaExclamationTriangle,
  FaSync,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaFilter,
  FaSearch,
  FaList,
  FaChartPie,
  FaDownload,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';
// import * as XLSX from 'xlsx';

const ItemCost = () => {
  const [itemCostData, setItemCostData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'itemCost', direction: 'desc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('detailed'); // 'detailed' or 'summary'
  const [stats, setStats] = useState({
    totalCost: 0,
    averageCost: 0,
    totalItems: 0,
    highestCost: 0,
    lowestCost: 0
  });

  // Calculate statistics
  useEffect(() => {
    if (itemCostData.length > 0) {
      const costs = itemCostData
        .map(item => parseFloat(item.itemCost) || 0)
        .filter(cost => !isNaN(cost));
      
      const totalCost = costs.reduce((sum, cost) => sum + cost, 0);
      const totalItems = itemCostData.length;
      const averageCost = totalItems > 0 ? totalCost / totalItems : 0;
      const highestCost = Math.max(...costs);
      const lowestCost = Math.min(...costs);

      setStats({
        totalCost,
        averageCost,
        totalItems,
        highestCost,
        lowestCost
      });
    }
  }, [itemCostData]);

  // Fetch item cost data
  const fetchItemCostData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const response = await APIClient({
        Uri: itemCostPage,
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
      } else if (response && response.items && Array.isArray(response.items)) {
        // Response has items property
        data = response.items;
      } else {
        console.warn('Unexpected response structure:', response);
        data = [];
      }
      
      // Ensure each item has required fields
      const processedData = data.map(item => ({
        ...item,
        name: item.name || item.customerName || item.customer || 'Unknown',
        issue: item.issue || item.problem || 'No issue specified',
        itemCost: parseFloat(item.itemCost || item.cost || 0) || 0
      }));
      
      setItemCostData(processedData);
    } catch (error) {
      console.error("Error fetching item cost data:", error);
      setError(error.message || 'Failed to load cost data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItemCostData();
  }, []);

  // Sort data
  const sortedData = useMemo(() => {
    if (!itemCostData.length) return [];

    const sortableData = [...itemCostData];
    sortableData.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      // Handle string comparison for text fields
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Handle number comparison
      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sortableData;
  }, [itemCostData, sortConfig]);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return sortedData;

    const searchLower = searchTerm.toLowerCase();
    return sortedData.filter(item =>
      (item.name && item.name.toLowerCase().includes(searchLower)) ||
      (item.issue && item.issue.toLowerCase().includes(searchLower)) ||
      item.itemCost.toString().includes(searchTerm)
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

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredData.map(item => ({
        Customer: item.name,
        Issue: item.issue,
        'Item Cost': item.itemCost,
        'Cost Formatted': formatCurrency(item.itemCost)
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Item Costs');
    XLSX.writeFile(workbook, `item-costs-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1D00F7] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading cost data...</p>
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
              onClick={() => fetchItemCostData()}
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
                <FaBoxOpen className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Item Cost Management</h1>
                <p className="text-gray-600">Track and analyze item costs across all repairs</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              
              <button
                onClick={() => fetchItemCostData(false)}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 disabled:opacity-50"
              >
                <FaSync className={isRefreshing ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('detailed')}
                className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
                  viewMode === 'detailed' 
                    ? 'bg-white shadow text-[#1D00F7]' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaList /> Detailed View
              </button>
              <button
                onClick={() => setViewMode('summary')}
                className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${
                  viewMode === 'summary' 
                    ? 'bg-white shadow text-[#1D00F7]' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaChartPie /> Summary View
              </button>
            </div>

            {/* Search Bar for Detailed View */}
            {viewMode === 'detailed' && (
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
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Cost</h3>
                <FaDollarSign className="text-[#1D00F7] text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalCost)}</p>
              <p className="text-sm text-gray-500 mt-2">All items combined</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Average Cost</h3>
                <FaChartBar className="text-blue-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.averageCost)}</p>
              <p className="text-sm text-gray-500 mt-2">Per item average</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Items</h3>
                <div className="w-8 h-8 bg-[#1D00F7] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">{stats.totalItems}</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalItems}</p>
              <p className="text-sm text-gray-500 mt-2">Individual items</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Highest Cost</h3>
                <FaSortUp className="text-red-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.highestCost)}</p>
              <p className="text-sm text-gray-500 mt-2">Maximum item cost</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Lowest Cost</h3>
                <FaSortDown className="text-green-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.lowestCost)}</p>
              <p className="text-sm text-gray-500 mt-2">Minimum item cost</p>
            </div>
          </div>
        </div> {/* This closing div was missing */}

        {/* Main Content */}
        {viewMode === 'detailed' ? (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Table Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaList className="text-gray-400" />
                  <h2 className="text-xl font-semibold text-gray-800">Item Cost Details</h2>
                </div>
                <div className="text-sm text-gray-600">
                  Showing {filteredData.length} of {itemCostData.length} entries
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
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center">
                        Customer
                        {getSortIcon('name')}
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
                      onClick={() => handleSort('itemCost')}
                    >
                      <div className="flex items-center">
                        Item Cost
                        {getSortIcon('itemCost')}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.length > 0 ? (
                    filteredData.map((entry, index) => (
                      <tr 
                        key={`${entry._id || entry.name}-${index}`} 
                        className="hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{entry.name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-800 max-w-md truncate" title={entry.issue}>
                            {entry.issue}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-[#1D00F7]">
                            {formatCurrency(entry.itemCost)}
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
                            {searchTerm ? 'No results found for your search.' : 'No cost data available.'}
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
              <div className="text-sm text-gray-600">
                Sorted by <span className="font-semibold text-[#1D00F7]">{sortConfig.key}</span> in{' '}
                <span className="font-semibold text-[#1D00F7]">{sortConfig.direction}</span> order
              </div>
            </div>
          </div>
        ) : (
          // Summary View
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-3 mb-8">
              <FaChartPie className="text-[#1D00F7] text-2xl" />
              <h2 className="text-2xl font-bold text-gray-900">Cost Summary Overview</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="border-l-4 border-[#1D00F7] pl-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Cost Distribution</h3>
                  <p className="text-gray-600">Total cost across all items and customers</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Total Items:</span>
                    <span className="font-bold text-lg">{stats.totalItems}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Total Cost:</span>
                    <span className="font-bold text-lg text-[#1D00F7]">{formatCurrency(stats.totalCost)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Average Cost per Item:</span>
                    <span className="font-bold text-lg">{formatCurrency(stats.averageCost)}</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="border-l-4 border-blue-500 pl-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Cost Range</h3>
                  <p className="text-gray-600">Highest and lowest cost items</p>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-red-50 p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-red-700 font-medium">Highest Cost Item</span>
                      <FaSortUp className="text-red-600" />
                    </div>
                    <p className="text-2xl font-bold text-red-700">{formatCurrency(stats.highestCost)}</p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-green-700 font-medium">Lowest Cost Item</span>
                      <FaSortDown className="text-green-600" />
                    </div>
                    <p className="text-2xl font-bold text-green-700">{formatCurrency(stats.lowestCost)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="text-center">
                <p className="text-gray-600">
                  Switch to Detailed View to see individual item costs and search specific entries.
                </p>
                <button
                  onClick={() => setViewMode('detailed')}
                  className="mt-4 px-6 py-2 bg-[#1D00F7] text-white rounded-lg hover:bg-[#00332C] transition-colors flex items-center gap-2 mx-auto"
                >
                  <FaEye /> View Detailed List
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Data updates in real-time. Click refresh to load the latest cost information.</p>
        </div>
      </div>
    </div>
  );
};

export default ItemCost;
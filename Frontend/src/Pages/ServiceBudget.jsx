import React, { useState, useEffect, useMemo } from 'react';
import { APIClient } from "../helpers/api_helper";
import { ServiceBudgetPage } from "../helpers/url_helper";
import {
  FaDollarSign,
  FaWrench,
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
  FaUserCog,
  FaClipboardList,
  FaEye,
  FaEyeSlash,
  FaUsers
} from 'react-icons/fa';

const ServiceBudget = () => {
  const [serviceData, setServiceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'serviceFee', direction: 'desc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('detailed'); // 'detailed' or 'summary'
  const [technicianData, setTechnicianData] = useState({});
  const [stats, setStats] = useState({
    totalServiceFees: 0,
    averageServiceFee: 0,
    totalRepairs: 0,
    totalTechnicians: 0,
    highestServiceFee: 0,
    lowestServiceFee: 0
  });

  // Calculate statistics and technician summary
  useEffect(() => {
    if (serviceData.length > 0) {
      const fees = serviceData
        .map(item => parseFloat(item.serviceFee) || 0)
        .filter(fee => !isNaN(fee));
      
      const totalServiceFees = fees.reduce((sum, fee) => sum + fee, 0);
      const totalRepairs = serviceData.length;
      const averageServiceFee = totalRepairs > 0 ? totalServiceFees / totalRepairs : 0;
      const highestServiceFee = Math.max(...fees);
      const lowestServiceFee = Math.min(...fees);

      // Calculate technician summary
      const techSummary = serviceData.reduce((acc, entry) => {
        const techName = entry.technician || 'Unassigned';
        if (!acc[techName]) {
          acc[techName] = { 
            totalRepairs: 0, 
            totalServiceFee: 0,
            averageServiceFee: 0
          };
        }
        acc[techName].totalRepairs += 1;
        acc[techName].totalServiceFee += parseFloat(entry.serviceFee || 0);
        return acc;
      }, {});

      // Calculate average for each technician
      Object.keys(techSummary).forEach(tech => {
        techSummary[tech].averageServiceFee = 
          techSummary[tech].totalServiceFee / techSummary[tech].totalRepairs;
      });

      setTechnicianData(techSummary);
      
      setStats({
        totalServiceFees,
        averageServiceFee,
        totalRepairs,
        totalTechnicians: Object.keys(techSummary).length,
        highestServiceFee,
        lowestServiceFee
      });
    }
  }, [serviceData]);

  // Fetch service data from backend
  const fetchServiceData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const response = await APIClient({
        Uri: ServiceBudgetPage,
        Method: "POST",
        data: {}
      });

      console.log("Service Budget Response:", response);
      
      // Handle different response structures
      let data = [];
      
      if (Array.isArray(response)) {
        data = response;
      } else if (response && Array.isArray(response.data)) {
        data = response.data;
      } else if (response && response.services && Array.isArray(response.services)) {
        data = response.services;
      } else {
        console.warn('Unexpected response structure:', response);
        data = [];
      }
      
      // Process the data to ensure valid numbers
      const processedData = data.map(entry => ({
        ...entry,
        serviceFee: parseFloat(entry.serviceFee || 0) || 0,
        name: entry.name || entry.customer || entry.customerName || 'Unknown',
        issue: entry.issue || entry.problem || 'No issue specified',
        technician: entry.technician || 'Unassigned',
        _id: entry._id || entry.id || Math.random().toString(36).substr(2, 9)
      }));
      
      setServiceData(processedData);
      
    } catch (error) {
      console.error("Error fetching service data:", error);
      setError(error.message || 'Failed to load service data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchServiceData();
  }, []);

  // Sort data
  const sortedData = useMemo(() => {
    if (!serviceData.length) return [];

    const sortableData = [...serviceData];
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
  }, [serviceData, sortConfig]);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return sortedData;

    const searchLower = searchTerm.toLowerCase();
    return sortedData.filter(item =>
      (item.name && item.name.toLowerCase().includes(searchLower)) ||
      (item.issue && item.issue.toLowerCase().includes(searchLower)) ||
      (item.technician && item.technician.toLowerCase().includes(searchLower)) ||
      item.serviceFee.toString().includes(searchTerm)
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
          <p className="text-gray-600">Loading service budget data...</p>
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
              onClick={() => fetchServiceData()}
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
                <FaDollarSign className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Service Fee Management</h1>
                <p className="text-gray-600">Track and analyze service fees across all repairs</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fetchServiceData(false)}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 disabled:opacity-50"
              >
                <FaSync className={isRefreshing ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Service Fees</h3>
                <FaDollarSign className="text-[#1D00F7] text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalServiceFees)}</p>
              <p className="text-sm text-gray-500 mt-2">All services combined</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Average Fee</h3>
                <FaChartBar className="text-blue-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.averageServiceFee)}</p>
              <p className="text-sm text-gray-500 mt-2">Per repair</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Total Repairs</h3>
                <div className="w-8 h-8 bg-[#1D00F7] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">{stats.totalRepairs}</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalRepairs}</p>
              <p className="text-sm text-gray-500 mt-2">Service records</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Highest Fee</h3>
                <FaSortUp className="text-red-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.highestServiceFee)}</p>
              <p className="text-sm text-gray-500 mt-2">Maximum service fee</p>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Lowest Fee</h3>
                <FaSortDown className="text-green-600 text-xl" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.lowestServiceFee)}</p>
              <p className="text-sm text-gray-500 mt-2">Minimum service fee</p>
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
                <FaUsers /> Technician Summary
              </button>
            </div>

            {/* Search Bar for Detailed View */}
            {viewMode === 'detailed' && (
              <div className="relative w-full md:w-64">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers, issues, or technicians..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
                />
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        {viewMode === 'detailed' ? (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Table Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaClipboardList className="text-gray-400" />
                  <h2 className="text-xl font-semibold text-gray-800">Service Fee Details</h2>
                </div>
                <div className="text-sm text-gray-600">
                  Showing {filteredData.length} of {serviceData.length} entries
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
                      onClick={() => handleSort('technician')}
                    >
                      <div className="flex items-center">
                        Technician
                        {getSortIcon('technician')}
                      </div>
                    </th>
                    <th 
                      className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('serviceFee')}
                    >
                      <div className="flex items-center">
                        Service Fee
                        {getSortIcon('serviceFee')}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.length > 0 ? (
                    filteredData.map((entry, index) => (
                      <tr 
                        key={entry._id || index} 
                        className="hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{entry.name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-800 max-w-md truncate" title={entry.issue}>
                            {entry.issue}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FaUserCog className="text-gray-400 mr-2" />
                            <span className="text-sm text-gray-800">{entry.technician}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-[#1D00F7]">
                            {formatCurrency(entry.serviceFee)}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <FaSearch className="text-gray-400 text-3xl mb-3" />
                          <p className="text-gray-500">
                            {searchTerm ? 'No results found for your search.' : 'No service data available.'}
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
          // Technician Summary View
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Summary Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FaUsers className="text-[#1D00F7] text-xl" />
                <h2 className="text-xl font-semibold text-gray-800">Technician Performance Summary</h2>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Overview of service fees and repairs by technician
              </p>
            </div>

            {/* Technician Cards/Table */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.keys(technicianData).length > 0 ? (
                  Object.entries(technicianData).map(([tech, data]) => (
                    <div key={tech} className="bg-gradient-to-br from-gray-50 to-white rounded-xl shadow p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-[#1D00F7] bg-opacity-10 rounded-lg">
                          <FaUserCog className="text-[#1D00F7] text-xl" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">{tech}</h3>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Repairs:</span>
                          <span className="font-bold text-gray-900">{data.totalRepairs}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Total Service Fees:</span>
                          <span className="font-bold text-[#1D00F7]">{formatCurrency(data.totalServiceFee)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                          <span className="text-sm text-gray-600">Average per Repair:</span>
                          <span className="font-bold text-blue-600">{formatCurrency(data.averageServiceFee)}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 text-center py-12 text-gray-500">
                    No technician data available
                  </div>
                )}
              </div>

              {/* Summary Table */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Detailed Technician Breakdown</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Technician</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Total Repairs</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Total Service Fees</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Average Fee</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Object.entries(technicianData).map(([tech, data]) => (
                        <tr key={tech} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{tech}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{data.totalRepairs}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-[#1D00F7] font-semibold">
                            {formatCurrency(data.totalServiceFee)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-blue-600 font-semibold">
                            {formatCurrency(data.averageServiceFee)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Data updates in real-time. Click refresh to load the latest service fee information.</p>
        </div>
      </div>
    </div>
  );
};

export default ServiceBudget;
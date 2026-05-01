import React, { useState, useEffect } from 'react';
import { 
  FiSearch, 
  FiEdit2, 
  FiTrash2, 
  FiCheckCircle, 
  FiDollarSign, 
  FiUser, 
  FiPhone, 
  FiHardDrive, 
  FiAlertCircle, 
  FiClock, 
  FiPackage,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiTrendingUp,
  FiFileText,
  FiArchive
} from 'react-icons/fi';
import { APIClient } from "../helpers/api_helper";
import { AllCustomersPage } from "../helpers/url_helper";
import { toast } from 'react-toastify';

const AllCustomers = () => {
  const [customerData, setCustomerData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    averageRepairCost: 0,
    mostRepairedModel: '',
    monthlyTrend: 0
  });
  
  const customersPerPage = 10;

  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  // Navigate to previous month
  const goToPreviousMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
    setCurrentPage(1);
  };

  // Navigate to next month
  const goToNextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
    setCurrentPage(1);
  };

  // Go to current month
  const goToCurrentMonth = () => {
    setCurrentDate(new Date());
    setCurrentPage(1);
  };

  // Filter customers by month/year
  const filterCustomersByMonth = (customerList) => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    
    return customerList.filter(customer => {
      if (!customer.createdAt) return false;
      
      const customerDate = new Date(customer.createdAt);
      return customerDate.getMonth() === month && 
             customerDate.getFullYear() === year;
    });
  };

  // Calculate statistics for current month
  const calculateStats = (filteredList) => {
    if (filteredList.length === 0) {
      setStats({
        totalRevenue: 0,
        averageRepairCost: 0,
        mostRepairedModel: 'N/A',
        monthlyTrend: 0
      });
      return;
    }

    const totalRevenue = filteredList.reduce((sum, customer) => {
      return sum + (customer.budget || 0);
    }, 0);

    const averageRepairCost = totalRevenue / filteredList.length;

    // Find most repaired model
    const modelCount = {};
    filteredList.forEach(customer => {
      const model = customer.model || 'Unknown';
      modelCount[model] = (modelCount[model] || 0) + 1;
    });

    let mostRepairedModel = 'N/A';
    let maxCount = 0;
    Object.entries(modelCount).forEach(([model, count]) => {
      if (count > maxCount) {
        mostRepairedModel = model;
        maxCount = count;
      }
    });

    // Calculate monthly trend (placeholder - in real app, compare with previous month)
    const monthlyTrend = 0;

    setStats({
      totalRevenue,
      averageRepairCost,
      mostRepairedModel,
      monthlyTrend
    });
  };

  useEffect(() => {
    const fetchAllCustomers = async () => {
      try {
        setLoading(true);
        const response = await APIClient({
          Uri: AllCustomersPage,
          Method: "POST",
          data: {}
        });
        
        console.log('All customers response:', response);

        // Handle different response structures
        let customersArray = [];
        
        if (Array.isArray(response)) {
          // Response is directly an array
          customersArray = response;
        } else if (response && Array.isArray(response.data)) {
          // Response has data property that's an array
          customersArray = response.data;
        } else if (response && response.customers && Array.isArray(response.customers)) {
          // Response has customers property
          customersArray = response.customers;
        } else {
          console.warn('Unexpected response structure:', response);
          customersArray = [];
        }
        
        console.log('Extracted customers array:', customersArray);
        
        // Calculate budget for each customer and normalize status
        const customersWithBudget = customersArray.map(customer => ({
          ...customer,
          budget: (parseFloat(customer.serviceFee || 0) + 
                  parseFloat(customer.itemCost || 0) + 
                  parseFloat(customer.itemProfit || 0)),
          status: customer.status === 'Completed' ? 'Taken' : 
                  customer.paymentStatus === 'Partially Paid' ? 'Partially Paid' :
                  customer.status || 'Pending'
        }));
        
        setCustomerData(customersWithBudget);
        
        // Calculate initial stats for current month
        const filtered = filterCustomersByMonth(customersWithBudget);
        calculateStats(filtered);
        
      } catch (error) {
        console.error("Error fetching all customers:", error);
        toast.error("Failed to load customer data");
        setCustomerData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAllCustomers();
  }, []);

  // Update stats when month changes
  useEffect(() => {
    const filtered = filterCustomersByMonth(customerData);
    calculateStats(filtered);
  }, [currentDate, customerData]);

  const filteredByMonth = filterCustomersByMonth(customerData);
  const filteredCustomers = filteredByMonth.filter(customer => {
    const matchesSearchTerm = 
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.model?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === 'All' || customer.status === selectedStatus;

    return matchesSearchTerm && matchesStatus;
  });

  // Pagination logic
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);
  const totalPages = Math.ceil(filteredCustomers.length / customersPerPage);

  // Reset to first page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedStatus]);

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusColors = {
      'Taken': 'bg-green-100 text-green-800',
      'Solved': 'bg-blue-100 text-blue-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Unsolved': 'bg-red-100 text-red-800',
      'Partially Paid': 'bg-purple-100 text-purple-800'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  // Get date range for current month
  const getMonthRange = () => {
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    return {
      start: firstDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      end: lastDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
  };

  const monthRange = getMonthRange();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1D00F7] mb-2">Customer Management</h1>
          <p className="text-gray-600">View and manage all customer service records</p>
        </div>

        {/* Month Navigation */}
        <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4">
            <div className="flex items-center mb-4 md:mb-0">
              <FiCalendar className="text-[#1D00F7] mr-2" size={20} />
              <h2 className="text-lg font-semibold text-gray-700">Records for:</h2>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={goToPreviousMonth}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Previous Month"
              >
                <FiChevronLeft className="text-gray-600" size={20} />
              </button>
              
              <div className="flex items-center space-x-2">
                <div className="text-center">
                  <span className="text-xl font-bold text-[#1D00F7]">
                    {formatDate(currentDate)}
                  </span>
                  <div className="text-sm text-gray-500">
                    {monthRange.start} - {monthRange.end}
                  </div>
                </div>
                
                {(currentDate.getMonth() !== new Date().getMonth() || 
                 currentDate.getFullYear() !== new Date().getFullYear()) && (
                  <button
                    onClick={goToCurrentMonth}
                    className="text-sm bg-[#1D00F7] text-white px-3 py-1 rounded hover:bg-[#00382c] transition-colors"
                  >
                    Current Month
                  </button>
                )}
              </div>
              
              <button
                onClick={goToNextMonth}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Next Month"
                disabled={currentDate >= new Date()}
              >
                <FiChevronRight className={`${currentDate >= new Date() ? 'text-gray-400' : 'text-gray-600'}`} size={20} />
              </button>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search customers by name, contact or device model..."
                className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <select
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Taken">Taken (Paid)</option>
                <option value="Solved">Solved (Not Taken)</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Pending">Pending</option>
                <option value="Unsolved">Unsolved</option>
              </select>
            </div>
          </div>
        </div>

        {/* Monthly Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-full bg-blue-50 mr-3">
                  <FiUser className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Customers</p>
                  <p className="text-xl font-semibold">{filteredByMonth.length}</p>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                This Month
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-full bg-green-50 mr-3">
                  <FiDollarSign className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Monthly Revenue</p>
                  <p className="text-xl font-semibold">
                    ${stats.totalRevenue.toFixed(2)}
                  </p>
                </div>
              </div>
              {stats.monthlyTrend > 0 && (
                <div className="text-xs text-green-600 flex items-center">
                  <FiTrendingUp className="mr-1" /> +{stats.monthlyTrend}%
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-purple-50 mr-3">
                <FiFileText className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg Repair Cost</p>
                <p className="text-xl font-semibold">
                  ${stats.averageRepairCost.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-orange-50 mr-3">
                <FiHardDrive className="text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Top Model</p>
                <p className="text-xl font-semibold truncate">
                  {stats.mostRepairedModel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1D00F7] mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading customer data...</p>
            </div>
          ) : (
            <>
              {/* Table Header with Summary */}
              <div className="px-6 py-4 bg-gray-50 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Customer Records</h3>
                    <p className="text-sm text-gray-600">
                      Showing {filteredCustomers.length} of {filteredByMonth.length} records for {formatDate(currentDate)}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    Page {currentPage} of {totalPages || 1}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiUser className="mr-2" /> Customer
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiHardDrive className="mr-2" /> Device
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiAlertCircle className="mr-2" /> Issue
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiClock className="mr-2" /> Date
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiDollarSign className="mr-2" /> Budget
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiCheckCircle className="mr-2" /> Status
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentCustomers.length > 0 ? (
                      currentCustomers.map((customer, index) => (
                        <tr key={customer._id || index} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <FiUser className="text-blue-600" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                                <div className="text-sm text-gray-500 flex items-center">
                                  <FiPhone className="mr-1" size={12} /> {customer.contact}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 flex items-center">
                              <FiHardDrive className="mr-1" size={14} /> 
                              <span className="truncate max-w-xs">{customer.model}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">
                              <FiAlertCircle className="inline mr-1" size={14} /> {customer.issue}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {customer.createdAt ? 
                                new Date(customer.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                }) : 'N/A'
                              }
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-blue-600 flex items-center">
                              <FiDollarSign className="mr-1" size={14} />
                              {customer.budget ? customer.budget.toFixed(2) : '0.00'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={customer.status} />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="text-gray-500">
                            <FiArchive className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-lg font-medium">No records found for {formatDate(currentDate)}</p>
                            <p className="mt-1 text-sm">Try changing the month or search criteria</p>
                            <button
                              onClick={goToCurrentMonth}
                              className="mt-4 px-4 py-2 bg-[#1D00F7] text-white rounded-lg hover:bg-[#00382c] transition-colors"
                            >
                              Go to Current Month
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {filteredCustomers.length > customersPerPage && (
                <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{indexOfFirstCustomer + 1}</span> to{' '}
                        <span className="font-medium">
                          {Math.min(indexOfLastCustomer, filteredCustomers.length)}
                        </span>{' '}
                        of <span className="font-medium">{filteredCustomers.length}</span> records
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(currentPage - 1)}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          <span className="sr-only">Previous</span>
                          <FiChevronLeft className="h-5 w-5" />
                        </button>
                        
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                currentPage === pageNum 
                                  ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                  : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                        
                        <button
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(currentPage + 1)}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          <span className="sr-only">Next</span>
                          <FiChevronRight className="h-5 w-5" />
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllCustomers;
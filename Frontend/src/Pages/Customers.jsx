import React, { useState, useEffect } from 'react';
import { 
  FaTrash, 
  FaCheckCircle, 
  FaExclamationCircle, 
  FaEdit, 
  FaChevronLeft, 
  FaChevronRight,
  FaFilter,
  FaCalendarAlt,
  FaDollarSign,
  FaPhone,
  FaToolbox
} from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { APIClient } from "../helpers/api_helper";
import { customer } from "../helpers/url_helper";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editCustomer, setEditCustomer] = useState(null);
  const [showUnsolvedModal, setShowUnsolvedModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [unsolvedReason, setUnsolvedReason] = useState('');
  const [unsolvedDescription, setUnsolvedDescription] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalRevenue: 0,
    pendingRepairs: 0,
    solvedThisMonth: 0
  });
  
  const customersPerPage = 10;

  // Format date to display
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

  // Calculate statistics
  const calculateStats = (filteredList) => {
    const totalCustomers = filteredList.length;
    const totalRevenue = filteredList.reduce((sum, customer) => {
      return sum + (customer.serviceFee || 0) + (customer.itemProfit || 0);
    }, 0);
    
    const pendingRepairs = filteredList.filter(
      customer => customer.status === 'Pending'
    ).length;
    
    const solvedThisMonth = filteredList.filter(
      customer => customer.status === 'Solved'
    ).length;

    setStats({
      totalCustomers,
      totalRevenue,
      pendingRepairs,
      solvedThisMonth
    });
  };

  // Fetch customers data from the backend
useEffect(() => {
  const fetchCustomers = async () => {
    try {
      const response = await APIClient({
        Uri: customer,
        Method: "POST",
        data: {}
      });
      
      console.log('Full API Response:', response); // Debug log
      
      // Check different possible response structures
      let customersData = [];
      
      if (response && response.data && Array.isArray(response.data)) {
        // Response has data property that's an array
        customersData = response.data;
      } else if (response && Array.isArray(response)) {
        // Response itself is an array
        customersData = response;
      } else if (response && response.data && response.data.customers && Array.isArray(response.data.customers)) {
        // Response has nested customers array
        customersData = response.data.customers;
      } else if (response && response.customers && Array.isArray(response.customers)) {
        // Response has customers property
        customersData = response.customers;
      } else {
        console.warn('Unexpected response structure:', response);
        customersData = [];
      }
      
      // Filter pending customers
      const pendingCustomers = customersData.filter(
        (customer) => !customer.status || customer.status === 'Pending'
      );
      
      setCustomers(pendingCustomers);
      
      // Calculate initial stats
      const filtered = filterCustomersByMonth(pendingCustomers);
      calculateStats(filtered);
      
    } catch (error) {
      console.error("Error fetching customer data:", error);
      toast.error("Failed to load customer data");
      
      // Set empty array to prevent undefined errors
      setCustomers([]);
    }
  };

  fetchCustomers();
}, []); // Empty dependency array - runs once on mount

  // Update stats when date changes
  useEffect(() => {
    const filtered = filterCustomersByMonth(customers);
    calculateStats(filtered);
  }, [currentDate, customers]);

  // Mark as Solved
  const markAsSolved = async (id) => {
    try {
      const response = await fetch(`http://68.183.31.91:3000/api/customers/${id}/solve`, {
        method: "PUT",
      });
      if (response.ok) {
        setCustomers(customers.filter((customer) => customer._id !== id));
        toast.success("Repair marked as solved!");
      } else {
        toast.error("Failed to mark repair as solved.");
      }
    } catch (error) {
      toast.error("Error marking customer as solved.");
    }
  };

  // Mark as Unsolved
  const markAsUnsolved = async (id) => {
    console.log("Marking as unsolved, ID:", id);
    setSelectedCustomerId(id);
    setShowUnsolvedModal(true);
  };

  const submitUnsolved = async () => {
    try {
      console.log("Submitting unsolved for ID:", selectedCustomerId);
      const response = await fetch(`http://68.183.31.91:3000/api/customers/${selectedCustomerId}/unsolved`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reason: unsolvedReason,
          description: unsolvedDescription
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Server error:", errorData);
        throw new Error(errorData.message || "Failed to mark repair as unsolved");
      }

      const result = await response.json();
      console.log("Success:", result);
      
      setCustomers(customers.filter((customer) => customer._id !== selectedCustomerId));
      toast.success("Repair marked as unsolved with reason!");
      setShowUnsolvedModal(false);
      setUnsolvedReason('');
      setUnsolvedDescription('');
    } catch (error) {
      console.error("Error in submitUnsolved:", error);
      toast.error(error.message || "Error marking customer as unsolved.");
    }
  };

  const handleEdit = (customer) => {
    setEditCustomer(customer);
  };
  
  const handleUpdate = async () => {
    try {
      const response = await fetch(`http://68.183.31.91:3000/api/customers/${editCustomer._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editCustomer),
      });
  
      if (response.ok) {
        toast.success("Customer updated successfully!");
        const updatedCustomer = await response.json(); 
        setCustomers(customers.map(c => (c._id === updatedCustomer.updatedCustomer._id ? updatedCustomer.updatedCustomer : c)));
        setEditCustomer(null);
      } else {
        toast.error("Failed to update customer.");
      }
    } catch (error) {
      toast.error("Error updating customer.");
    }
  };

  // Delete Customer
  const deleteCustomer = async (id) => {
    if (window.confirm("Are you sure you want to delete this customer record?")) {
      try {
        const response = await fetch(`http://68.183.31.91:3000/api/customers/${id}`, {
          method: "DELETE",
        });
        if (response.ok) {
          setCustomers(customers.filter((customer) => customer._id !== id));
          toast.success("Customer deleted successfully.");
        } else {
          toast.error("Failed to delete customer.");
        }
      } catch (error) {
        toast.error("Error deleting customer.");
      }
    }
  };

  // Filter and Pagination Logic
  const filteredByMonth = filterCustomersByMonth(customers);
  const filteredCustomers = filteredByMonth.filter((customer) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);

  const totalPages = Math.ceil(filteredCustomers.length / customersPerPage);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Header Section */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#1D00F7] mb-2">Customer Management</h1>
        <p className="text-gray-600">Manage and track customer repair records</p>
      </div>

      {/* Controls Section */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        {/* Month Navigation */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-4">
          <div className="flex items-center mb-4 md:mb-0">
            <FaCalendarAlt className="text-[#1D00F7] mr-2" />
            <h2 className="text-lg font-semibold text-gray-700">Repair Records for:</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={goToPreviousMonth}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Previous Month"
            >
              <FaChevronLeft className="text-gray-600" />
            </button>
            
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-[#1D00F7]">
                {formatDate(currentDate)}
              </span>
              {currentDate.getMonth() !== new Date().getMonth() || 
               currentDate.getFullYear() !== new Date().getFullYear() ? (
                <button
                  onClick={goToCurrentMonth}
                  className="text-sm bg-[#1D00F7] text-white px-3 py-1 rounded hover:bg-[#00382c] transition-colors"
                >
                  Current
                </button>
              ) : null}
            </div>
            
            <button
              onClick={goToNextMonth}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Next Month"
              disabled={currentDate >= new Date()}
            >
              <FaChevronRight className={`${currentDate >= new Date() ? 'text-gray-400' : 'text-gray-600'}`} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search by name, contact, or model..."
            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
          <FaFilter className="absolute left-3 top-3.5 text-gray-400" />
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  No.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Issue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Financials
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentCustomers.length > 0 ? (
                currentCustomers.map((customer, index) => (
                  <tr key={customer._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {indexOfFirstCustomer + index + 1}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                        <div className="text-sm text-gray-500">{customer.time}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <FaPhone className="mr-2 text-gray-400" />
                        {customer.contact}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{customer.model}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">{customer.issue}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="text-sm">
                          <span className="text-gray-500">Fee: </span>
                          <span className="font-medium">${customer.serviceFee || '0.00'}</span>
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-500">Profit: </span>
                          <span className="font-medium text-green-600">${customer.itemProfit || '0.00'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => markAsSolved(customer._id)}
                          className="text-green-600 hover:text-green-900 p-2 rounded-full hover:bg-green-50 transition-colors"
                          title="Mark as Solved"
                        >
                          <FaCheckCircle />
                        </button>
                        <button 
                          onClick={() => markAsUnsolved(customer._id)}
                          className="text-yellow-600 hover:text-yellow-900 p-2 rounded-full hover:bg-yellow-50 transition-colors"
                          title="Mark as Unsolved"
                        >
                          <FaExclamationCircle />
                        </button>
                        <button 
                          onClick={() => deleteCustomer(customer._id)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <FaToolbox className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-lg font-medium">No records found for {formatDate(currentDate)}</p>
                      <p className="mt-1">Try changing the month or search term</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredCustomers.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-sm text-gray-700 mb-4 md:mb-0">
                Showing <span className="font-medium">{indexOfFirstCustomer + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(indexOfLastCustomer, filteredCustomers.length)}
                </span>{' '}
                of <span className="font-medium">{filteredCustomers.length}</span> records
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                <div className="flex items-center space-x-1">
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
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                          currentPage === pageNum
                            ? 'bg-[#1D00F7] text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Customer Modal */}
      {editCustomer && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="px-6 py-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Edit Customer Details</h2>
            </div>
            <div className="p-6 space-y-4">
              {['name', 'contact', 'model', 'time', 'issue', 'serviceFee', 'itemCost', 'itemProfit'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                    {field.replace(/([A-Z])/g, ' $1')}
                  </label>
                  <input
                    type={field.includes('Fee') || field.includes('Cost') || field.includes('Profit') ? 'number' : 'text'}
                    value={editCustomer[field] || ''}
                    onChange={(e) => setEditCustomer({ ...editCustomer, [field]: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
                    placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                  />
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t flex justify-end space-x-3">
              <button
                onClick={() => setEditCustomer(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D00F7] rounded-lg hover:bg-[#00382c] transition-colors"
              >
                Update Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsolved Reason Modal */}
      {showUnsolvedModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="px-6 py-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Mark Repair as Unsolved</h2>
              <p className="text-sm text-gray-600 mt-1">Please provide details for marking as unsolved</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <select 
                  value={unsolvedReason}
                  onChange={(e) => setUnsolvedReason(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="Qiimaha ma qancin macmiilka">Price not accepted by customer</option>
                  <option value="Qalabkii lama helin">Required parts not available</option>
                  <option value="Macmiilku wuu ka laabtay">Customer cancelled</option>
                  <option value="Xal farsamo looma helin">Technical solution not found</option>
                  <option value="Sabab kale">Other reason</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  value={unsolvedDescription}
                  onChange={(e) => setUnsolvedDescription(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
                  placeholder="Provide detailed explanation..."
                  rows="3"
                  required
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowUnsolvedModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitUnsolved}
                disabled={!unsolvedReason || !unsolvedDescription}
                className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Mark as Unsolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
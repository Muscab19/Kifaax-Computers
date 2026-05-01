import React, { useState, useEffect } from 'react';
import { FaTrash, FaMoneyBillWave, FaInfoCircle, FaSearch } from 'react-icons/fa';
import { APIClient } from "../helpers/api_helper";
import { takenRep } from "../helpers/url_helper";
import { toast } from 'react-toastify';

const TakenRepairs = () => {
  const [completedRepairs, setCompletedRepairs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);
  const [selectedRepair, setSelectedRepair] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const repairsPerPage = 10;

  // Calculate financial values for each repair
  const calculateRepairFinancials = (repair) => {
    const serviceFee = Number(repair.serviceFee) || 0;
    const itemCost = Number(repair.itemCost) || 0;
    const itemProfit = Number(repair.itemProfit) || 0;
    const totalPaid = Number(repair.totalPaid) || 0;
    
    const totalCost = serviceFee + itemCost + itemProfit;
    const balanceDue = totalCost - totalPaid;
    const paymentStatus = balanceDue <= 0 ? 'Fully Paid' : 
                         totalPaid > 0 ? 'Partially Paid' : 'Unpaid';
    
    // Determine source based on payment history or status
    const paymentSource = repair.payments && repair.payments.length > 0 ? 
                         'From Partial Payments' : 'From Solved Repairs';

    return {
      ...repair,
      totalCost,
      totalPaid,
      balanceDue,
      paymentStatus,
      paymentSource
    };
  };

  // Fetch completed repairs data from the backend
  useEffect(() => {
    const fetchCompletedRepairs = async () => {
      try {
        setLoading(true);
        const response = await APIClient({
          Uri: takenRep,
          Method: "POST",
          data: {}
        });
        
        console.log('Taken Repairs Response:', response); // Debug log

        // Handle different response structures
        let repairsData = [];
        
        if (Array.isArray(response)) {
          // Response is directly an array
          repairsData = response;
        } else if (response && Array.isArray(response.data)) {
          // Response has data property that's an array
          repairsData = response.data;
        } else if (response && response.repairs && Array.isArray(response.repairs)) {
          // Response has repairs property
          repairsData = response.repairs;
        } else {
          console.warn('Unexpected response structure:', response);
          repairsData = [];
        }
        
        // Filter for fully paid repairs (balanceDue <= 0)
        const fullyPaidRepairs = repairsData
          .filter(repair => repair && repair._id && repair.name)
          .map(repair => {
            const financials = calculateRepairFinancials(repair);
            return financials;
          })
          .filter(repair => repair.balanceDue <= 0); // Only fully paid
        
        console.log('Fully paid repairs:', fullyPaidRepairs);
        setCompletedRepairs(fullyPaidRepairs);
        setError(null);
      } catch (error) {
        console.error("Error fetching completed repairs:", error);
        setError(error.message || "Failed to load repairs");
        setCompletedRepairs([]);
      } finally {
        setLoading(false);
      }
    };
  
    fetchCompletedRepairs();
  }, []);  

  const handleDeleteRepair = async (repairId) => {
    if (!window.confirm('Are you sure you want to delete this repair?')) {
      return;
    }
    
    try {
      const response = await fetch(`http://68.183.31.91:3000/api/customers/${repairId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        }
      });

      const data = await response.json();
      if (response.ok) {
        setCompletedRepairs(completedRepairs.filter(repair => repair._id !== repairId));
        toast.success('Repair deleted successfully!');
      } else {
        toast.error(data.message || 'Failed to delete repair');
      }
    } catch (error) {
      console.error("Error deleting repair:", error);
      toast.error('Error deleting repair');
    }
  };

  const handleShowPaymentDetails = (repair) => {
    setSelectedRepair(repair);
    setShowPaymentDetails(true);
  };

  // Filter repairs based on the search term
  const filteredRepairs = completedRepairs.filter(
    (repair) =>
      repair.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (repair.payments?.some(p => 
        p.reference?.toLowerCase().includes(searchTerm.toLowerCase()))
      )
  );

  // Pagination logic
  const indexOfLastRepair = currentPage * repairsPerPage;
  const indexOfFirstRepair = indexOfLastRepair - repairsPerPage;
  const currentRepairs = filteredRepairs.slice(indexOfFirstRepair, indexOfLastRepair);
  const totalPages = Math.ceil(filteredRepairs.length / repairsPerPage);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Render financial breakdown tooltip
  const renderFinancialBreakdown = (repair) => {
    return (
      <div className="text-xs text-gray-600 p-2">
        <div className="grid grid-cols-2 gap-1">
          <span>Service Fee:</span>
          <span className="text-right">${(repair.serviceFee || 0).toFixed(2)}</span>
          <span>Item Cost:</span>
          <span className="text-right">${(repair.itemCost || 0).toFixed(2)}</span>
          <span>Item Profit:</span>
          <span className="text-right">${(repair.itemProfit || 0).toFixed(2)}</span>
          <div className="col-span-2 border-t my-1"></div>
          <span className="font-bold">Total Cost:</span>
          <span className="font-bold text-right">
            ${(repair.totalCost || 0).toFixed(2)}
          </span>
          <span className="font-bold text-green-600">Total Paid:</span>
          <span className="font-bold text-right text-green-600">
            ${(repair.totalPaid || 0).toFixed(2)}
          </span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1D00F7]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Payment Details Modal */}
      {showPaymentDetails && selectedRepair && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-11/12 max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-bold">Payment Details for {selectedRepair.name}</h3>
                <p className="text-sm text-gray-600">
                  {selectedRepair.model} • {selectedRepair.paymentSource}
                </p>
              </div>
              <button 
                onClick={() => setShowPaymentDetails(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-100 p-3 rounded">
                <p className="text-sm text-gray-500">Total Cost</p>
                <p className="font-bold text-lg">${(selectedRepair.totalCost || 0).toFixed(2)}</p>
              </div>
              <div className="bg-gray-100 p-3 rounded">
                <p className="text-sm text-gray-500">Total Paid</p>
                <p className="font-bold text-lg text-green-600">${(selectedRepair.totalPaid || 0).toFixed(2)}</p>
              </div>
              <div className="bg-gray-100 p-3 rounded">
                <p className="text-sm text-gray-500">Balance</p>
                <p className="font-bold text-lg text-green-500">
                  ${Math.abs(selectedRepair.balanceDue || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <h4 className="font-semibold mb-2">Payment History</h4>
            {selectedRepair.payments && selectedRepair.payments.length > 0 ? (
              <div className="border rounded overflow-hidden">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRepair.payments.map((payment, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-4 py-3">
                          {new Date(payment.paymentDate || payment.createdAt || payment.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-green-600">
                          ${Number(payment.amount).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          {payment.reference || 'N/A'}
                        </td>
                        <td className="px-4 py-3">
                          {payment.notes || 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 rounded text-center text-gray-500">
                No payment records found
              </div>
            )}
          </div>
        </div>
      )}

      <h1 className="text-3xl font-bold text-[#1D00F7] mb-4">Fully Paid Repairs</h1>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="relative w-full md:w-96">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, contact, or model..."
            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-[#1D00F7]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-sm text-gray-600 whitespace-nowrap">
          Showing {filteredRepairs.length} fully paid {filteredRepairs.length === 1 ? 'repair' : 'repairs'}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentRepairs.length > 0 ? (
                currentRepairs.map((repair, index) => (
                  <tr key={repair._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {indexOfFirstRepair + index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{repair.name}</div>
                      <div className="text-sm text-gray-500">{repair.contact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-gray-900">{repair.model}</div>
                      <div className="text-sm text-gray-500">{repair.issue}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="group relative inline-block">
                        <span className="font-medium">${(repair.totalCost || 0).toFixed(2)}</span>
                        <FaInfoCircle className="inline ml-1 text-gray-400 cursor-help" />
                        <div className="absolute hidden group-hover:block bg-white p-2 shadow-lg rounded z-10 w-64 border">
                          {renderFinancialBreakdown(repair)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">
                      ${(repair.totalPaid || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleShowPaymentDetails(repair)}
                          className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                          title="View Payment Details"
                        >
                          <FaMoneyBillWave />
                        </button>
                        <button
                          onClick={() => handleDeleteRepair(repair._id)}
                          className="p-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                          title="Delete Repair"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                    {searchTerm ? 'No matching repairs found' : 'No fully paid repairs available'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredRepairs.length > repairsPerPage && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-sm text-gray-700 mb-4 md:mb-0">
                Showing <span className="font-medium">{indexOfFirstRepair + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(indexOfLastRepair, filteredRepairs.length)}
                </span>{' '}
                of <span className="font-medium">{filteredRepairs.length}</span> entries
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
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
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TakenRepairs;

// Source
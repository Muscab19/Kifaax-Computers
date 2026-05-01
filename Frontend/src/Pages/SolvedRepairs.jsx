import React, { useState, useEffect } from 'react';
import { FaArrowRight, FaMoneyBillWave, FaInfoCircle, FaCheckCircle } from 'react-icons/fa';
import { APIClient } from "../helpers/api_helper";
import { solvedRep } from "../helpers/url_helper";
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const SolvedRepairs = () => {
  const [solvedRepairs, setSolvedRepairs] = useState([]);
  const [partiallyPaidRepairs, setPartiallyPaidRepairs] = useState([]);
  const [unpaidRepairs, setUnpaidRepairs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentRepair, setCurrentRepair] = useState(null);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    reference: '',
    notes: ''
  });
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('unpaid'); // 'unpaid' or 'partial'
  const repairsPerPage = 10;
  const navigate = useNavigate();

  // Fetch repairs on mount and after updates
  const fetchSolvedRepairs = async () => {
    try {
      const response = await APIClient({
        Uri: solvedRep,
        Method: "POST",
        data: {}
      });

      console.log('API Response:', response);

      // Handle different response structures
      let repairsData = [];
      
      if (Array.isArray(response)) {
        repairsData = response;
      } else if (response && Array.isArray(response.data)) {
        repairsData = response.data;
      } else if (response && response.repairs && Array.isArray(response.repairs)) {
        repairsData = response.repairs;
      } else {
        console.warn('Unexpected response structure:', response);
        repairsData = [];
      }

      // Separate repairs by payment status
      const unpaid = repairsData.filter(repair => {
        if (!repair) return false;
        const totalPaid = Number(repair.totalPaid) || 0;
        return totalPaid === 0;
      });

      const partial = repairsData.filter(repair => {
        if (!repair) return false;
        const totalPaid = Number(repair.totalPaid) || 0;
        const totalCost = calculateTotalCost(repair);
        return totalPaid > 0 && totalPaid < totalCost;
      });

      setUnpaidRepairs(unpaid);
      setPartiallyPaidRepairs(partial);
      
      // Set the current view based on active tab
      if (activeTab === 'unpaid') {
        setSolvedRepairs(unpaid);
      } else {
        setSolvedRepairs(partial);
      }
      
    } catch (error) {
      console.error("Error fetching solved repairs:", error);
      toast.error("Failed to load solved repairs");
      setSolvedRepairs([]);
    }
  };

  useEffect(() => {
    fetchSolvedRepairs();
  }, []);

  // Update displayed repairs when tab changes
  useEffect(() => {
    if (activeTab === 'unpaid') {
      setSolvedRepairs(unpaidRepairs);
    } else {
      setSolvedRepairs(partiallyPaidRepairs);
    }
    setCurrentPage(1); // Reset to first page when switching tabs
  }, [activeTab, unpaidRepairs, partiallyPaidRepairs]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!currentRepair || isSubmittingPayment) return;
  
    setIsSubmittingPayment(true);
  
    try {
      const response = await APIClient({
        Uri: `${solvedRep}/${currentRepair._id}/payments`,
        Method: "POST",
        data: paymentData
      });
  
      if (response?.repair) {
        const updatedRepair = response.repair;
        const totalCost = calculateTotalCost(updatedRepair);
        const totalPaid = updatedRepair.totalPaid || 0;
        const balanceDue = totalCost - totalPaid;
  
        // Close modal and reset payment data
        setShowPaymentModal(false);
        setPaymentData({ amount: '', reference: '', notes: '' });
        
        // Refresh the repairs list to show updated status
        await fetchSolvedRepairs();
  
        setPaymentSuccess(true);
        
        // Show appropriate message based on payment result
        if (balanceDue <= 0) {
          toast.success('Repair fully paid and moved to completed!');
        } else {
          toast.success(`Partial payment recorded. Balance: $${balanceDue.toFixed(2)}`);
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Failed to record payment");
    } finally {
      setIsSubmittingPayment(false);
      setTimeout(() => setPaymentSuccess(false), 3000);
    }
  };
  
  const calculateTotalCost = (repair) => {
    if (!repair) return 0;

    const serviceFee = Number(repair.serviceFee) || 0;
    const itemCost = Number(repair.itemCost) || 0;
    let itemProfit = Number(repair.itemProfit) || 0;
    
    if (itemProfit === 0 && repair.itemSellingPrice) {
      itemProfit = Number(repair.itemSellingPrice) - itemCost;
    }

    return serviceFee + itemCost + itemProfit;
  };

  const renderFinancialBreakdown = (repair) => {
    if (!repair) return null;

    const serviceFee = Number(repair.serviceFee) || 0;
    const itemCost = Number(repair.itemCost) || 0;
    let itemProfit = Number(repair.itemProfit) || 0;
    
    if (itemProfit === 0 && repair.itemSellingPrice) {
      itemProfit = Number(repair.itemSellingPrice) - itemCost;
    }

    const total = calculateTotalCost(repair);

    return (
      <div className="text-xs text-gray-600">
        <div>Service Fee: ${serviceFee.toFixed(2)}</div>
        <div>Item Cost: ${itemCost.toFixed(2)}</div>
        {repair.itemSellingPrice && (
          <div>Item Selling Price: ${Number(repair.itemSellingPrice).toFixed(2)}</div>
        )}
        <div>Item Profit: ${itemProfit.toFixed(2)}</div>
        <div className="font-bold mt-1 border-t pt-1">
          Total: ${total.toFixed(2)}
        </div>
      </div>
    );
  };

  const filteredRepairs = solvedRepairs.filter(repair => {
    if (!repair) return false;
    const searchLower = searchTerm.toLowerCase();
    return (
      (repair.name?.toLowerCase().includes(searchLower) || '') ||
      (repair.contact?.toLowerCase().includes(searchLower) || '') ||
      (repair.model?.toLowerCase().includes(searchLower) || '') ||
      (repair.issue?.toLowerCase().includes(searchLower) || '')
    );
  });

  const indexOfLastRepair = currentPage * repairsPerPage;
  const indexOfFirstRepair = indexOfLastRepair - repairsPerPage;
  const currentRepairs = filteredRepairs.slice(indexOfFirstRepair, indexOfLastRepair);
  const totalPages = Math.ceil(filteredRepairs.length / repairsPerPage);

  return (
    <div className="p-6 bg-gray-100 min-h-screen relative">
      {/* Success Notification */}
      {paymentSuccess && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg flex items-center space-x-2 z-50">
          <FaCheckCircle />
          <span>Payment recorded successfully!</span>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && currentRepair && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold mb-4">Add Payment</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded">
              <div className="font-semibold">Repair for: {currentRepair.name}</div>
              {renderFinancialBreakdown(currentRepair)}
              <div className="text-sm mt-2">
                Already Paid: ${(currentRepair.totalPaid || 0).toFixed(2)}<br/>
                Total Due: ${(calculateTotalCost(currentRepair) - (currentRepair.totalPaid || 0)).toFixed(2)}
              </div>
            </div>
            <form onSubmit={handlePaymentSubmit}>
              <div className="mb-4">
                <label className="block mb-2">Amount *</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded"
                  value={paymentData.amount}
                  onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
                  required
                  min="0.01"
                  step="0.01"
                  max={calculateTotalCost(currentRepair) - (currentRepair.totalPaid || 0)}
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  onClick={() => setShowPaymentModal(false)}
                  disabled={isSubmittingPayment}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1D00F7] text-white rounded hover:bg-[#3EB055] disabled:opacity-50 flex items-center justify-center"
                  disabled={isSubmittingPayment}
                >
                  {isSubmittingPayment ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <FaMoneyBillWave className="inline mr-1" />
                      Record Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <h1 className="text-3xl font-bold text-[#1D00F7] mb-4">Solved Repairs</h1>

      {/* Tab Navigation */}
      <div className="flex space-x-4 mb-6 border-b">
        <button
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'unpaid'
              ? 'text-[#1D00F7] border-b-2 border-[#1D00F7]'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('unpaid')}
        >
          Unpaid ({unpaidRepairs.length})
        </button>
        <button
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'partial'
              ? 'text-[#1D00F7] border-b-2 border-[#1D00F7]'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('partial')}
        >
          Partially Paid ({partiallyPaidRepairs.length})
        </button>
      </div>

      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="Search repairs..."
          className="p-2 border rounded w-full max-w-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="text-sm text-gray-600">
          Showing {filteredRepairs.length} {activeTab === 'unpaid' ? 'unpaid' : 'partially paid'} repairs
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="py-3 px-4 text-left">#</th>
                <th className="py-3 px-4 text-left">Customer</th>
                <th className="py-3 px-4 text-left">Device</th>
                <th className="py-3 px-4 text-left">Total Cost</th>
                <th className="py-3 px-4 text-left">Paid</th>
                <th className="py-3 px-4 text-left">Balance</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentRepairs.length > 0 ? (
                currentRepairs.map((repair, index) => {
                  const totalCost = calculateTotalCost(repair);
                  const totalPaid = repair.totalPaid || 0;
                  const balanceDue = totalCost - totalPaid;
                  
                  return (
                    <tr key={repair._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{indexOfFirstRepair + index + 1}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{repair.name}</div>
                        <div className="text-sm text-gray-600">{repair.contact}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div>{repair.model}</div>
                        <div className="text-sm text-gray-600">{repair.issue}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="group relative inline-block">
                          ${totalCost.toFixed(2)}
                          <FaInfoCircle className="inline ml-1 text-gray-400 cursor-help" />
                          <div className="absolute hidden group-hover:block bg-white p-2 shadow-lg rounded z-10 w-48 border">
                            {renderFinancialBreakdown(repair)}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">${totalPaid.toFixed(2)}</td>
                      <td className={`py-3 px-4 font-medium ${
                        balanceDue > 0 ? 'text-red-500' : 'text-green-500'
                      }`}>
                        ${Math.abs(balanceDue).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          balanceDue <= 0 ? 'bg-green-100 text-green-800' :
                          totalPaid > 0 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {balanceDue <= 0 ? 'Fully Paid' : 
                           totalPaid > 0 ? 'Partially Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setCurrentRepair({
                                ...repair,
                                totalCost,
                                balanceDue
                              });
                              setShowPaymentModal(true);
                            }}
                            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 flex items-center"
                          >
                            <FaMoneyBillWave className="mr-1" />
                            {totalPaid > 0 ? 'Add Payment' : 'Pay'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="py-4 text-center text-gray-500">
                    No {activeTab === 'unpaid' ? 'unpaid' : 'partially paid'} repairs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredRepairs.length > repairsPerPage && (
          <div className="flex justify-between items-center mt-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              Previous
            </button>
            <div>
              Page {currentPage} of {totalPages}
            </div>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SolvedRepairs;

// Reference (Optional)
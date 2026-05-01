import React, { useEffect, useState } from 'react';
import { FaTrash, FaChevronDown, FaChevronUp, FaSearch } from 'react-icons/fa';
import { APIClient } from "../helpers/api_helper";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  unSolvedRep
} from "../helpers/url_helper";

const UnsolvedRepairs = () => {
  const [unsolvedRepairs, setUnsolvedRepairs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRepair, setExpandedRepair] = useState(null);
  const repairsPerPage = 10;

  useEffect(() => {
    const fetchUnsolvedRepairs = async () => {
      try {
        const response = await APIClient({
          Uri: unSolvedRep,
          Method: "POST",
          data: {}
        });
        setUnsolvedRepairs(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching unsolved repairs:", error);
        setUnsolvedRepairs([]);
      }
    };

    fetchUnsolvedRepairs();
  }, []);

  const handleDeleteRepair = async (repairId) => {
    try {
      const response = await fetch(`http://68.183.31.91:3000/api/unsolved/${repairId}`, { 
        method: 'DELETE' 
      });
      if (response.ok) {
        setUnsolvedRepairs(unsolvedRepairs.filter((repair) => repair._id !== repairId));
        setExpandedRepair(null);
        toast.success("Repair deleted successfully!");
      } else {
        toast.error("Failed to delete repair.");
      }
    } catch (error) {
      console.error(`Error deleting repair with ID: ${repairId}`, error);
      toast.error("Error deleting repair.");
    }
  };

  const toggleExpandRepair = (repairId) => {
    setExpandedRepair(expandedRepair === repairId ? null : repairId);
  };

  // Filter repairs based on the search term Technician
  const filteredRepairs = unsolvedRepairs.filter(
    (repair) =>
      repair.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (repair.unsolvedReason && repair.unsolvedReason.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Pagination logic
  const indexOfLastRepair = currentPage * repairsPerPage;
  const indexOfFirstRepair = indexOfLastRepair - repairsPerPage;
  const currentRepairs = filteredRepairs.slice(indexOfFirstRepair, indexOfLastRepair);
  const totalPages = Math.ceil(filteredRepairs.length / repairsPerPage);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-[#1D00F7] mb-6">Unsolved Repairs</h1>

        {/* Search Bar with icon */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name, contact, or reason..."
            className="pl-10 p-3 border rounded-lg w-full focus:ring-2 focus:ring-[#1D00F7] focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          {currentRepairs.length === 0 ? (
            <div className="bg-white p-8 rounded-xl shadow-sm text-center">
              <p className="text-gray-500">No unsolved repairs found</p>
            </div>
          ) : (
            currentRepairs.map((repair) => (
              <div key={repair._id} className="bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-200">
                <div className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                    <div>
                      <p className="text-xs text-gray-500">Name</p>
                      <p className="font-medium">{repair.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Contact</p>
                      <p className="font-medium">{repair.contact}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Model</p>
                      <p className="font-medium">{repair.model}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Issue</p>
                      <p className="font-medium">{repair.issue}</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => toggleExpandRepair(repair._id)}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                    >
                      <span>Details</span>
                      {expandedRepair === repair._id ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                    </button>
                    <button
                      onClick={() => handleDeleteRepair(repair._id)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                      title="Delete repair"
                    >
                      <FaTrash size={16} />
                    </button>
                  </div>
                </div>

                <div className={`overflow-hidden transition-all duration-200 ${expandedRepair === repair._id ? 'max-h-96' : 'max-h-0'}`}>
                  <div className="px-4 pb-4 pt-2 border-t grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Reason</p>
                      <p className="font-medium">{repair.unsolvedReason || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Description</p>
                      <p className="font-medium">{repair.unsolvedDescription || 'No description'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination Controls */}
        {filteredRepairs.length > 0 && (
          <div className="flex justify-between items-center mt-6">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-300 transition-colors flex items-center"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages} • {filteredRepairs.length} repairs
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-300 transition-colors flex items-center"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnsolvedRepairs;
// TrainingFinance.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import logoImage from '../assets/landskape.png';
import { 
  FaUser, FaPhone, FaArrowLeft, FaGraduationCap, FaSearch, FaFilter,
  FaCheckCircle, FaUsers, FaUserGraduate, FaChevronDown, 
  FaChevronUp, FaEye, FaTrash, FaClipboardCheck, FaTimes, FaUserPlus,
  FaDownload, FaPrint, FaDollarSign, FaMoneyBillWave, FaWallet,
  FaCreditCard, FaCalendarAlt, FaChartBar, FaChartLine, FaChartPie,
  FaArrowUp, FaArrowDown, FaReceipt, FaPlus, FaEdit, FaSave,
  FaPercentage, FaMobileAlt, FaUniversity, FaCashRegister, FaClock 
} from 'react-icons/fa';
import { MdSchool, MdPayment, MdAccountBalance, MdTrendingUp, MdTrendingDown } from 'react-icons/md';
import { BsGraphUp, BsGraphDown, BsCash, BsCreditCard } from 'react-icons/bs';

const TrainingFinance = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [financeStats, setFinanceStats] = useState({
    totalFees: 0,
    totalPaid: 0,
    totalPending: 0,
    collectionRate: 0,
    studentCount: 0,
    fullyPaidCount: 0,
    partialPaidCount: 0,
    unpaidCount: 0
  });
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [showSetFeesModal, setShowSetFeesModal] = useState(false);
  const [showEditFeesModal, setShowEditFeesModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [shiftFilter, setShiftFilter] = useState('all');
  
  // Payment form state
  const [newPayment, setNewPayment] = useState({
    amount: '',
    method: 'cash',
    notes: ''
  });

  // Set fees form state
  const [feesData, setFeesData] = useState({
    totalFees: ''
  });

  // API Base URL
  const API_BASE_URL = 'http://68.183.31.91:3000/api';

  // Shift configuration
  const shifts = {
    shift1: { name: 'Morning', time: '08:00-10:00' },
    shift2: { name: 'Mid-Morning', time: '10:00-12:00' },
    shift3: { name: 'Afternoon', time: '13:00-15:00' }
  };

  // Payment methods
  const paymentMethods = [
    { value: 'cash', label: 'Cash', icon: <FaMoneyBillWave className="text-green-600" /> },
    { value: 'evc', label: 'EVC Plus', icon: <FaMobileAlt className="text-blue-600" /> },
    { value: 'zaad', label: 'Zaad', icon: <FaMobileAlt className="text-purple-600" /> },
    { value: 'bank', label: 'Bank Transfer', icon: <FaUniversity className="text-indigo-600" /> }
  ];

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudents();
    calculateFinanceStats();
  }, [students, searchTerm, paymentStatusFilter, shiftFilter]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/students`, {
        params: { limit: 100 }
      });
      
      if (response.data.success) {
        const studentsData = response.data.data;
        
        // Fetch finance data for each student from the dedicated finance endpoint
        const studentsWithFinance = await Promise.all(
          studentsData.map(async (student) => {
            try {
              const financeRes = await axios.get(`${API_BASE_URL}/students/${student._id}/finance`);
              return {
                ...student,
                financeData: financeRes.data.success ? financeRes.data.data : { totalFees: 0, paidAmount: 0, remainingBalance: 0, payments: [] }
              };
            } catch {
              return { 
                ...student, 
                financeData: { totalFees: student.totalFees || 0, paidAmount: student.paidAmount || 0, remainingBalance: (student.totalFees || 0) - (student.paidAmount || 0), payments: student.payments || [] } 
              };
            }
          })
        );
        
        setStudents(studentsWithFinance);
        setFilteredStudents(studentsWithFinance);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];
    
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.includes(searchTerm) ||
        student.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (shiftFilter !== 'all') {
      filtered = filtered.filter(student => {
        // Check if student has any dayShift that matches the filter
        if (student.dayShifts) {
          return Object.values(student.dayShifts).includes(shiftFilter);
        }
        return false;
      });
    }
    
    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter(student => {
        const remaining = student.financeData?.remainingBalance || 0;
        const total = student.financeData?.totalFees || 0;
        
        if (paymentStatusFilter === 'paid') return total > 0 && remaining === 0;
        if (paymentStatusFilter === 'partial') return total > 0 && remaining > 0 && remaining < total;
        if (paymentStatusFilter === 'unpaid') return total === 0 || remaining === total;
        return true;
      });
    }
    
    setFilteredStudents(filtered);
  };

  const calculateFinanceStats = () => {
    let totalFees = 0;
    let totalPaid = 0;
    let fullyPaidCount = 0;
    let partialPaidCount = 0;
    let unpaidCount = 0;
    
    students.forEach(student => {
      const fees = student.financeData?.totalFees || 0;
      const paid = student.financeData?.paidAmount || 0;
      const remaining = student.financeData?.remainingBalance || 0;
      
      totalFees += fees;
      totalPaid += paid;
      
      if (fees > 0) {
        if (remaining === 0) fullyPaidCount++;
        else if (paid > 0) partialPaidCount++;
        else unpaidCount++;
      } else {
        unpaidCount++;
      }
    });
    
    const totalPending = totalFees - totalPaid;
    const collectionRate = totalFees > 0 ? ((totalPaid / totalFees) * 100).toFixed(1) : 0;
    
    setFinanceStats({
      totalFees,
      totalPaid,
      totalPending,
      collectionRate,
      studentCount: students.length,
      fullyPaidCount,
      partialPaidCount,
      unpaidCount
    });
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    
    if (!selectedStudent) return;
    
    const amount = parseFloat(newPayment.amount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    // Check if fees are set before allowing payment
    const totalFees = selectedStudent.financeData?.totalFees || 0;
    if (totalFees === 0) {
      toast.error('Please set course fees first before recording payment.');
      return;
    }
    
    try {
      const response = await axios.post(`${API_BASE_URL}/students/${selectedStudent._id}/payment`, {
        amount,
        method: newPayment.method,
        notes: newPayment.notes
      });
      
      if (response.data.success) {
        toast.success(`Payment of $${amount} recorded successfully!`);
        setShowAddPaymentModal(false);
        setNewPayment({ amount: '', method: 'cash', notes: '' });
        setSelectedStudent(null);
        fetchStudents();
      }
    } catch (error) {
      console.error('Error adding payment:', error);
      toast.error(error.response?.data?.message || 'Failed to record payment.');
    }
  };

  const handleSetFees = async (e) => {
    e.preventDefault();
    
    if (!selectedStudent) return;
    
    const totalFees = parseFloat(feesData.totalFees);
    if (!totalFees || totalFees < 0) {
      toast.error('Please enter a valid fee amount');
      return;
    }
    
    try {
      const response = await axios.put(`${API_BASE_URL}/students/${selectedStudent._id}/finance/fees`, {
        totalFees
      });
      
      if (response.data.success) {
        toast.success(`Course fees set to $${totalFees}`);
        setShowSetFeesModal(false);
        setShowEditFeesModal(false);
        setFeesData({ totalFees: '' });
        setSelectedStudent(null);
        fetchStudents();
      }
    } catch (error) {
      console.error('Error setting fees:', error);
      toast.error(error.response?.data?.message || 'Failed to set course fees.');
    }
  };

  const handleEditFees = (student) => {
    setSelectedStudent(student);
    setFeesData({ totalFees: student.financeData?.totalFees?.toString() || '0' });
    setShowEditFeesModal(true);
  };

  const handleDeleteFees = async (student) => {
    if (window.confirm(`Are you sure you want to remove course fees for ${student.fullName}? This will also keep existing payments but set total fees to 0.`)) {
      try {
        const response = await axios.put(`${API_BASE_URL}/students/${student._id}/finance/fees`, {
          totalFees: 0
        });
        
        if (response.data.success) {
          toast.success('Course fees removed.');
          fetchStudents();
        }
      } catch (error) {
        console.error('Error removing fees:', error);
        toast.error('Failed to remove course fees.');
      }
    }
  };

  const handleDeletePayment = async (studentId, paymentId) => {
    if (window.confirm('Are you sure you want to delete this payment record?')) {
      try {
        await axios.delete(`${API_BASE_URL}/students/${studentId}/payment/${paymentId}`);
        toast.success('Payment record deleted.');
        fetchStudents();
      } catch (error) {
        console.error('Error deleting payment:', error);
        toast.error('Failed to delete payment.');
      }
    }
  };

  const getPaymentStatus = (student) => {
    const total = student.financeData?.totalFees || 0;
    const paid = student.financeData?.paidAmount || 0;
    const remaining = student.financeData?.remainingBalance || 0;
    
    if (total === 0) return { label: 'Fees Not Set', color: 'bg-gray-100 text-gray-600', canPay: false };
    if (remaining === 0) return { label: 'Fully Paid', color: 'bg-green-100 text-green-700', canPay: false };
    if (paid > 0) return { label: 'Partially Paid', color: 'bg-yellow-100 text-yellow-700', canPay: true };
    return { label: 'Unpaid', color: 'bg-red-100 text-red-700', canPay: true };
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const exportFinanceReport = () => {
    const headers = ['Student ID', 'Name', 'Phone', 'Course', 'Total Fees', 'Paid', 'Remaining', 'Status'];
    const rows = filteredStudents.map(s => [
      s.registrationNumber || s.studentId || '-',
      s.fullName,
      s.phone,
      s.courseLabel || s.course || '-',
      s.financeData?.totalFees || 0,
      s.financeData?.paidAmount || 0,
      s.financeData?.remainingBalance || 0,
      getPaymentStatus(s).label
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-finance-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    toast.success('Finance report exported!');
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <ToastContainer 
        position="top-center" 
        autoClose={3000} 
        hideProgressBar={false} 
        closeOnClick 
        pauseOnHover 
        draggable 
        toastClassName="rounded-lg"
        progressClassName="bg-[#EB5E00]"
      />

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-30 pt-24 px-6 shadow-lg">
          <nav>
            <ul className="space-y-6 text-lg">
              <li><NavLink to="/" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
              <li><a href="/#services" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Services</a></li>
              <li><a href="/#training" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Training</a></li>
              <li><NavLink to="/training/students" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Students</NavLink></li>
              <li><NavLink to="/training/exams" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Examinations</NavLink></li>
              <li><NavLink to="/training/finance" className="block py-3 text-[#0B03AF] font-semibold" onClick={() => setIsMenuOpen(false)}>Finance</NavLink></li>
              <li><a href="/#contact" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Contact</a></li>
            </ul>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <FaDollarSign className="text-[#EB5E00] text-2xl" />
                <h1 className="text-3xl md:text-4xl font-black text-gray-900">
                  Training <span className="text-[#0B03AF]">Finance</span>
                </h1>
              </div>
              <p className="text-gray-600">Manage student fees and track payments</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={exportFinanceReport}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-300 flex items-center text-sm"
              >
                <FaDownload className="mr-2" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Finance Statistics Cards - Only one row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Expected</p>
                <p className="text-2xl font-black text-gray-900">{formatCurrency(financeStats.totalFees)}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FaWallet className="text-xl text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Collected</p>
                <p className="text-2xl font-black text-green-600">{formatCurrency(financeStats.totalPaid)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FaCheckCircle className="text-xl text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending</p>
                <p className="text-2xl font-black text-red-600">{formatCurrency(financeStats.totalPending)}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <FaClock className="text-xl text-red-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Collection Rate</p>
                <p className="text-2xl font-black text-[#0B03AF]">{financeStats.collectionRate}%</p>
              </div>
              <div className="w-12 h-12 bg-[#0B03AF]/10 rounded-full flex items-center justify-center">
                <FaPercentage className="text-xl text-[#0B03AF]" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] transition-all"
              />
            </div>
            
            <select
              value={shiftFilter}
              onChange={(e) => setShiftFilter(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
            >
              <option value="all">All Shifts</option>
              <option value="shift1">Morning (08:00-10:00)</option>
              <option value="shift2">Mid-Morning (10:00-12:00)</option>
              <option value="shift3">Afternoon (13:00-15:00)</option>
            </select>
            
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
            >
              <option value="all">All Payment Status</option>
              <option value="paid">Fully Paid</option>
              <option value="partial">Partially Paid</option>
              <option value="unpaid">Unpaid / No Fees</option>
            </select>
            
            <button
              onClick={() => {
                setSearchTerm('');
                setShiftFilter('all');
                setPaymentStatusFilter('all');
              }}
              className="text-[#EB5E00] hover:text-[#d45200] text-sm flex items-center justify-center"
            >
              <FaTimes className="mr-1" />
              Clear Filters
            </button>
          </div>
        </div>

        {/* Students List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
                  <div className="h-16 bg-gray-100 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-200">
            <FaDollarSign className="text-5xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No Students Found</h3>
            <p className="text-gray-500">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredStudents.map(student => {
              const paymentStatus = getPaymentStatus(student);
              const totalFees = student.financeData?.totalFees || 0;
              const paidAmount = student.financeData?.paidAmount || 0;
              const remainingBalance = student.financeData?.remainingBalance || 0;
              const progressPercentage = totalFees > 0 ? (paidAmount / totalFees) * 100 : 0;
              const hasFeesSet = totalFees > 0;
              
              return (
                <div key={student._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  {/* Student Header */}
                  <div 
                    className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setExpandedStudent(expandedStudent === student._id ? null : student._id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="w-10 h-10 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-full flex items-center justify-center text-white font-bold">
                          {student.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold text-gray-900">{student.fullName}</h4>
                            <span className="text-xs text-gray-500">{student.registrationNumber}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                            <span>{student.courseLabel || student.course}</span>
                            <span>{student.phone}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {hasFeesSet ? (
                          <div className="text-right">
                            <p className="text-sm text-gray-500">
                              {formatCurrency(paidAmount)} / {formatCurrency(totalFees)}
                            </p>
                            <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                              <div 
                                className={`h-2 rounded-full ${getProgressColor(progressPercentage)}`}
                                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-right">
                            <p className="text-sm text-gray-400">Fees not set</p>
                          </div>
                        )}
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${paymentStatus.color}`}>
                          {paymentStatus.label}
                        </span>
                        <div className="flex items-center gap-2">
                          {hasFeesSet ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditFees(student);
                              }}
                              className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                              title="Edit Course Fees"
                            >
                              <FaEdit className="text-sm" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudent(student);
                                setShowSetFeesModal(true);
                              }}
                              className="p-2 bg-[#0B03AF] text-white rounded-lg hover:bg-[#09029b] transition-colors"
                              title="Set Course Fees"
                            >
                              <FaPlus className="text-sm" />
                            </button>
                          )}
                          {hasFeesSet && paymentStatus.canPay && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudent(student);
                                setShowAddPaymentModal(true);
                              }}
                              className="p-2 bg-[#EB5E00] text-white rounded-lg hover:bg-[#d45200] transition-colors"
                              title="Record Payment"
                            >
                              <FaMoneyBillWave className="text-sm" />
                            </button>
                          )}
                        </div>
                        {expandedStudent === student._id ? 
                          <FaChevronUp className="text-gray-400" /> : 
                          <FaChevronDown className="text-gray-400" />
                        }
                      </div>
                    </div>
                  </div>
                  
                  {/* Expanded Payment History */}
                  {expandedStudent === student._id && (
                    <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
                      {hasFeesSet ? (
                        <>
                          {/* Summary Cards */}
                          <div className="grid grid-cols-3 gap-4 mt-4 mb-4">
                            <div className="bg-white rounded-lg p-3">
                              <p className="text-xs text-gray-500">Total Fees</p>
                              <p className="text-xl font-bold text-gray-900">{formatCurrency(totalFees)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3">
                              <p className="text-xs text-gray-500">Total Paid</p>
                              <p className="text-xl font-bold text-green-600">{formatCurrency(paidAmount)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3">
                              <p className="text-xs text-gray-500">Remaining Balance</p>
                              <p className="text-xl font-bold text-red-600">{formatCurrency(remainingBalance)}</p>
                            </div>
                          </div>
                          
                          {/* Delete Fees Button */}
                          <div className="mb-3 text-right">
                            <button
                              onClick={() => handleDeleteFees(student)}
                              className="text-sm text-red-500 hover:text-red-700 transition-colors flex items-center ml-auto"
                            >
                              <FaTrash className="mr-1" /> Remove Fees
                            </button>
                          </div>
                          
                          {/* Payment History */}
                          {student.financeData?.payments?.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="w-full">
                                <thead>
                                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                                    <th className="pb-3">Date</th>
                                    <th className="pb-3">Amount</th>
                                    <th className="pb-3">Method</th>
                                    <th className="pb-3">Receipt #</th>
                                    <th className="pb-3">Notes</th>
                                    <th className="pb-3 text-right">Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {student.financeData.payments.map((payment, idx) => (
                                    <tr key={idx} className="border-b border-gray-100 last:border-0">
                                      <td className="py-3 text-gray-600">{formatDate(payment.date)}</td>
                                      <td className="py-3 font-medium text-green-600">{formatCurrency(payment.amount)}</td>
                                      <td className="py-3">
                                        <span className="flex items-center">
                                          {paymentMethods.find(m => m.value === payment.method)?.icon}
                                          <span className="ml-1 text-gray-700">{payment.method?.toUpperCase()}</span>
                                        </span>
                                      </td>
                                      <td className="py-3 text-gray-500 font-mono text-sm">{payment.receiptNumber || '-'}</td>
                                      <td className="py-3 text-gray-500 text-sm max-w-xs truncate">{payment.notes || '-'}</td>
                                      <td className="py-3 text-right">
                                        <button
                                          onClick={() => handleDeletePayment(student._id, payment._id)}
                                          className="text-red-500 hover:text-red-700 transition-colors"
                                        >
                                          <FaTrash />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="text-center py-8">
                              <FaReceipt className="text-4xl text-gray-300 mx-auto mb-3" />
                              <p className="text-gray-500 mb-4">No payment records yet</p>
                              {paymentStatus.canPay && (
                                <button
                                  onClick={() => {
                                    setSelectedStudent(student);
                                    setShowAddPaymentModal(true);
                                  }}
                                  className="px-4 py-2 bg-[#0B03AF] text-white rounded-lg hover:bg-[#09029b] transition-colors inline-flex items-center"
                                >
                                  <FaPlus className="mr-2" />
                                  Add First Payment
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-center py-8">
                          <FaWallet className="text-4xl text-gray-300 mx-auto mb-3" />
                          <p className="text-gray-500 mb-4">No fees set for this student</p>
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setShowSetFeesModal(true);
                            }}
                            className="px-4 py-2 bg-[#0B03AF] text-white rounded-lg hover:bg-[#09029b] transition-colors inline-flex items-center"
                          >
                            <FaPlus className="mr-2" />
                            Set Course Fees
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Set Fees Modal */}
      {showSetFeesModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Set Course Fees</h3>
              <button
                onClick={() => {
                  setShowSetFeesModal(false);
                  setSelectedStudent(null);
                  setFeesData({ totalFees: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Student</p>
              <p className="font-semibold text-gray-900">{selectedStudent.fullName}</p>
              <p className="text-xs text-gray-500">{selectedStudent.registrationNumber}</p>
              <p className="text-xs text-gray-500 mt-1">{selectedStudent.courseLabel || selectedStudent.course}</p>
            </div>
            
            <form onSubmit={handleSetFees}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Course Fees <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FaDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    value={feesData.totalFees}
                    onChange={(e) => setFeesData({ totalFees: e.target.value })}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                    placeholder="Enter total fees"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Example: 150 for $150.00</p>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowSetFeesModal(false);
                    setSelectedStudent(null);
                    setFeesData({ totalFees: '' });
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Set Fees
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Fees Modal */}
      {showEditFeesModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Edit Course Fees</h3>
              <button
                onClick={() => {
                  setShowEditFeesModal(false);
                  setSelectedStudent(null);
                  setFeesData({ totalFees: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Student</p>
              <p className="font-semibold text-gray-900">{selectedStudent.fullName}</p>
              <p className="text-xs text-gray-500">{selectedStudent.registrationNumber}</p>
            </div>
            
            <form onSubmit={handleSetFees}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Course Fees <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FaDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    value={feesData.totalFees}
                    onChange={(e) => setFeesData({ totalFees: e.target.value })}
                    className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                    placeholder="Enter total fees"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Current paid amount: {formatCurrency(selectedStudent.financeData?.paidAmount || 0)}</p>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditFeesModal(false);
                    setSelectedStudent(null);
                    setFeesData({ totalFees: '' });
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Update Fees
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showAddPaymentModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Record Payment</h3>
              <button
                onClick={() => {
                  setShowAddPaymentModal(false);
                  setSelectedStudent(null);
                  setNewPayment({ amount: '', method: 'cash', notes: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Student</p>
              <p className="font-semibold text-gray-900">{selectedStudent.fullName}</p>
              <p className="text-xs text-gray-500">{selectedStudent.registrationNumber}</p>
              {selectedStudent.financeData?.totalFees > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <p className="text-sm flex justify-between">
                    <span className="text-gray-500">Total Fees:</span>
                    <span className="font-semibold">{formatCurrency(selectedStudent.financeData.totalFees)}</span>
                  </p>
                  <p className="text-sm flex justify-between">
                    <span className="text-gray-500">Remaining Balance:</span>
                    <span className="font-semibold text-red-600">{formatCurrency(selectedStudent.financeData.remainingBalance)}</span>
                  </p>
                </div>
              )}
            </div>
            
            <form onSubmit={handleAddPayment}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      value={newPayment.amount}
                      onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                      className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                      placeholder="Enter amount"
                      min="0.01"
                      max={selectedStudent.financeData?.remainingBalance}
                      step="0.01"
                      required
                    />
                  </div>
                  {selectedStudent.financeData?.remainingBalance > 0 && (
                    <p className="text-xs text-gray-500 mt-1">Max: {formatCurrency(selectedStudent.financeData.remainingBalance)}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {paymentMethods.map(method => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => setNewPayment({ ...newPayment, method: method.value })}
                        className={`p-2 rounded-lg border-2 transition-all ${
                          newPayment.method === method.value
                            ? 'border-[#0B03AF] bg-[#0B03AF]/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          {method.icon}
                          <span className="text-xs mt-1">{method.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={newPayment.notes}
                    onChange={(e) => setNewPayment({ ...newPayment, notes: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] resize-none"
                    rows="2"
                    placeholder="Payment reference or notes..."
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPaymentModal(false);
                    setSelectedStudent(null);
                    setNewPayment({ amount: '', method: 'cash', notes: '' });
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 py-6 text-center border-t border-gray-200">
        <p className="text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} Kifaax Computers & Repairing. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default TrainingFinance;
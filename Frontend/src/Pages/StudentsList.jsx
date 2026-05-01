// StudentsList.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import logoImage from '../assets/landskape.png';
import { 
  FaUser, FaPhone, FaMapMarkerAlt, FaClock, FaArrowLeft,
  FaGraduationCap, FaSearch, FaFilter, FaDownload, FaWhatsapp,
  FaCalendarAlt, FaCheckCircle, FaEnvelope, FaUsers, FaUserGraduate,
  FaChartBar, FaSun, FaMoon, FaChevronDown, FaChevronUp,
  FaEye, FaEdit, FaTrash, FaMoneyBillWave, FaClipboardCheck,
  FaTimes, FaIdCard, FaUserPlus, FaPrint, FaShare
} from 'react-icons/fa';
import { MdSchool, MdDashboard, MdPerson, MdPayment, MdAssessment } from 'react-icons/md';
import { BsFillPatchCheckFill } from 'react-icons/bs';

const StudentsList = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [expandedShift, setExpandedShift] = useState('all');
  const [expandedStudent, setExpandedStudent] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedShift, setSelectedShift] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedDay, setSelectedDay] = useState('all');
  
  // API Base URL
  const API_BASE_URL = 'http://68.183.31.91:3000/api';

  // Shift configuration
  const shifts = {
    shift1: { name: 'Morning Batch', time: '08:00 AM - 10:00 AM', icon: <FaSun className="text-yellow-500" /> },
    shift2: { name: 'Mid-Morning Batch', time: '10:00 AM - 12:00 PM', icon: <FaSun className="text-orange-500" /> },
    shift3: { name: 'Afternoon Batch', time: '01:00 PM - 03:00 PM', icon: <FaMoon className="text-indigo-500" /> }
  };

  const dayOptions = [
    { id: 'saturday', label: 'Saturday' },
    { id: 'sunday', label: 'Sunday' },
    { id: 'monday', label: 'Monday' },
    { id: 'tuesday', label: 'Tuesday' },
    { id: 'wednesday', label: 'Wednesday' },
    { id: 'thursday', label: 'Thursday' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active', color: 'bg-green-100 text-green-700' },
    { value: 'completed', label: 'Completed', color: 'bg-blue-100 text-blue-700' },
    { value: 'dropped', label: 'Dropped', color: 'bg-red-100 text-red-700' },
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-700' }
  ];

  useEffect(() => {
    fetchStudents();
    fetchStats();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm, selectedShift, selectedStatus, selectedDay]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/students`, {
        params: { limit: 100 }
      });
      
      if (response.data.success) {
        // Transform the data to match what the component expects
        const transformedStudents = response.data.data.map(student => ({
          ...student,
          // Extract shift from dayShifts (get the first shift or create a shift property)
          shift: student.dayShifts ? Object.values(student.dayShifts)[0] || 'shift1' : 'shift1',
          shiftTime: student.dayShifts ? getShiftTimeFromId(Object.values(student.dayShifts)[0]) : '08:00 AM - 10:00 AM',
          selectedDays: student.dayShifts ? Object.keys(student.dayShifts) : [],
          studentId: student.registrationNumber,
          numberOfDays: student.numberOfDays || (student.dayShifts ? Object.keys(student.dayShifts).length : 0)
        }));
        
        setStudents(transformedStudents);
        setFilteredStudents(transformedStudents);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const getShiftTimeFromId = (shiftId) => {
    const shifts = {
      shift1: '08:00 AM - 10:00 AM',
      shift2: '01:00 PM - 03:00 PM',
      shift3: '04:00 PM - 05:30 PM'
    };
    return shifts[shiftId] || 'Shift not assigned';
  };

  // Update the fetchStats function (around line 115)
  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students/stats/overview`);
      if (response.data.success) {
        setStats(response.data.data);
      } else {
        // Fallback stats if API fails
        setStats({
          total: students.length,
          active: students.filter(s => s.status === 'active').length,
          completed: students.filter(s => s.status === 'completed').length,
          shifts: {
            shift1: { count: 0, time: '08:00-10:00' },
            shift2: { count: 0, time: '10:00-12:00' },
            shift3: { count: 0, time: '13:00-15:00' }
          }
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Set fallback stats
      setStats({
        total: students.length,
        active: students.filter(s => s.status === 'active').length,
        completed: students.filter(s => s.status === 'completed').length,
        shifts: {
          shift1: { count: 0 },
          shift2: { count: 0 },
          shift3: { count: 0 }
        }
      });
    }
  };

  const filterStudents = () => {
    let filtered = [...students];
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.includes(searchTerm) ||
        student.studentId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Shift filter
    if (selectedShift !== 'all') {
      filtered = filtered.filter(student => student.shift === selectedShift);
    }
    
    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(student => student.status === selectedStatus);
    }
    
    // Day filter
    if (selectedDay !== 'all') {
      filtered = filtered.filter(student => 
        student.selectedDays && student.selectedDays.includes(selectedDay)
      );
    }
    
    setFilteredStudents(filtered);
  };

  const getStudentsByShift = (shiftId) => {
      // Handle shift detection from dayShifts
      return filteredStudents.filter(s => {
        if (s.shift === shiftId) return true;
        // Also check if any dayShift matches this shiftId
        if (s.dayShifts && Object.values(s.dayShifts).includes(shiftId)) return true;
        return false;
      });
    };

  const getStatusBadge = (status) => {
    const option = statusOptions.find(s => s.value === status);
    return option ? (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${option.color}`}>
        {option.label}
      </span>
    ) : null;
  };

  const getDayLabel = (dayId) => {
    return dayOptions.find(d => d.id === dayId)?.label || dayId;
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    if (window.confirm(`Are you sure you want to remove ${studentName}?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/students/${studentId}`);
        toast.success(`${studentName} has been removed.`);
        fetchStudents();
        fetchStats();
      } catch (error) {
        console.error('Error deleting student:', error);
        toast.error('Failed to remove student.');
      }
    }
  };

  const handleViewStudent = (student) => {
    setExpandedStudent(expandedStudent === student._id ? null : student._id);
  };

  const exportToCSV = () => {
    const headers = ['Student ID', 'Name', 'Phone', 'Shift', 'Days/Week', 'Status', 'Registration Date'];
    const rows = filteredStudents.map(s => [
      s.studentId,
      s.fullName,
      s.phone,
      shifts[s.shift]?.time || s.shift,
      s.numberOfDays || s.selectedDays?.length || 0,
      s.status,
      new Date(s.registrationDate).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    toast.success('CSV exported successfully!');
  };

  const shareViaWhatsApp = (student) => {
    const text = `📚 *Student Details - Kifaax Academy*\n\n` +
                 `*Name:* ${student.fullName}\n` +
                 `*ID:* ${student.studentId}\n` +
                 `*Phone:* ${student.phone}\n` +
                 `*Shift:* ${student.shiftTime}\n` +
                 `*Status:* ${student.status}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const formatName = (fullName) => {
    if (!fullName) return '';
    const [firstName, ...rest] = fullName.split(' ');
    return `${firstName.charAt(0).toUpperCase()}${firstName.slice(1).toLowerCase()} ${rest.join(' ')}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
              <li><NavLink to="/" className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300" onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
              <li><a href="/#services" className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300" onClick={() => setIsMenuOpen(false)}>Services</a></li>
              <li><a href="/#training" className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300" onClick={() => setIsMenuOpen(false)}>Training</a></li>
              <li><NavLink to="/training/students" className="block py-3 text-[#0B03AF] font-semibold" onClick={() => setIsMenuOpen(false)}>Students</NavLink></li>
              <li><a href="/#contact" className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300" onClick={() => setIsMenuOpen(false)}>Contact</a></li>
            </ul>
          </nav>
          <div className="mt-8">
            <NavLink to="/training/register" onClick={() => setIsMenuOpen(false)}>
              <button className="w-full bg-[#EB5E00] text-white py-4 rounded-lg font-medium">
                Register New Student
              </button>
            </NavLink>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <FaGraduationCap className="text-[#EB5E00] text-2xl" />
                <h1 className="text-3xl md:text-4xl font-black text-gray-900">
                  Student <span className="text-[#0B03AF]">Management</span>
                </h1>
              </div>
              <p className="text-gray-600">View and manage all registered students</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-300 flex items-center text-sm"
              >
                <FaDownload className="mr-2" />
                Export CSV
              </button>
              <NavLink to="/training/register">
                <button className="px-5 py-2 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition duration-300 flex items-center text-sm font-medium">
                  <FaUserPlus className="mr-2" />
                  Register Student
                </button>
              </NavLink>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Total Students</p>
                  <p className="text-3xl font-black text-gray-900">{stats.total}</p>
                </div>
                <div className="w-12 h-12 bg-[#0B03AF]/10 rounded-full flex items-center justify-center">
                  <FaUsers className="text-xl text-[#0B03AF]" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Active Students</p>
                  <p className="text-3xl font-black text-green-600">{stats.active}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <FaUserGraduate className="text-xl text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Completed</p>
                  <p className="text-3xl font-black text-blue-600">{stats.completed}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FaCheckCircle className="text-xl text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">Shift 1 (Morning)</p>
                  <p className="text-3xl font-black text-[#EB5E00]">{stats.shifts?.shift1?.count || 0}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <FaSun className="text-xl text-[#EB5E00]" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, phone, or student ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] focus:ring-1 focus:ring-[#0B03AF] transition-all"
              />
            </div>
            
            {/* Shift Filter */}
            <div>
              <select
                value={selectedShift}
                onChange={(e) => setSelectedShift(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
              >
                <option value="all">All Shifts</option>
                <option value="shift1">Morning (08:00-10:00)</option>
                <option value="shift2">Mid-Morning (10:00-12:00)</option>
                <option value="shift3">Afternoon (13:00-15:00)</option>
              </select>
            </div>
            
            {/* Status Filter */}
            <div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
              >
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            
            {/* Day Filter */}
            <div>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
              >
                <option value="all">All Days</option>
                {dayOptions.map(day => (
                  <option key={day.id} value={day.id}>{day.label}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Filter Summary */}
          <div className="flex flex-wrap items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-900">{filteredStudents.length}</span> student{filteredStudents.length !== 1 ? 's' : ''}
              {(selectedShift !== 'all' || selectedStatus !== 'all' || searchTerm) && ' (filtered)'}
            </p>
            {(selectedShift !== 'all' || selectedStatus !== 'all' || selectedDay !== 'all' || searchTerm) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedShift('all');
                  setSelectedStatus('all');
                  setSelectedDay('all');
                }}
                className="text-sm text-[#EB5E00] hover:text-[#d45200] flex items-center"
              >
                <FaTimes className="mr-1" />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Students List by Shift */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-16 bg-gray-100 rounded-lg"></div>
                    <div className="h-16 bg-gray-100 rounded-lg"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-200">
            <FaUsers className="text-5xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No Students Found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || selectedShift !== 'all' || selectedStatus !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Get started by registering your first student'}
            </p>
            <NavLink to="/training/register">
              <button className="px-6 py-3 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition duration-300 inline-flex items-center">
                <FaUserPlus className="mr-2" />
                Register New Student
              </button>
            </NavLink>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Shift 1 - Morning */}
            {getStudentsByShift('shift1').length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedShift(expandedShift === 'shift1' ? 'all' : 'shift1')}
                >
                  <div className="flex items-center">
                    <FaSun className="text-yellow-500 text-xl mr-3" />
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Morning Batch</h3>
                      <p className="text-sm text-gray-500">08:00 AM - 10:00 AM</p>
                    </div>
                    <span className="ml-4 bg-yellow-100 text-yellow-700 text-xs px-3 py-1 rounded-full font-medium">
                      {getStudentsByShift('shift1').length} Students
                    </span>
                  </div>
                  {expandedShift === 'shift1' ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
                </div>
                
                {(expandedShift === 'all' || expandedShift === 'shift1') && (
                  <div className="divide-y divide-gray-100">
                    {getStudentsByShift('shift1').map(student => (
                      <StudentRow 
                        key={student._id}
                        student={student}
                        expanded={expandedStudent === student._id}
                        onToggle={() => handleViewStudent(student)}
                        onDelete={() => handleDeleteStudent(student._id, student.fullName)}
                        onShare={() => shareViaWhatsApp(student)}
                        shifts={shifts}
                        dayOptions={dayOptions}
                        getStatusBadge={getStatusBadge}
                        getDayLabel={getDayLabel}
                        formatDate={formatDate}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Shift 2 - Mid-Morning */}
            {getStudentsByShift('shift2').length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-orange-50 to-amber-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedShift(expandedShift === 'shift2' ? 'all' : 'shift2')}
                >
                  <div className="flex items-center">
                    <FaSun className="text-orange-500 text-xl mr-3" />
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Mid-Morning Batch</h3>
                      <p className="text-sm text-gray-500">10:00 AM - 12:00 PM</p>
                    </div>
                    <span className="ml-4 bg-orange-100 text-orange-700 text-xs px-3 py-1 rounded-full font-medium">
                      {getStudentsByShift('shift2').length} Students
                    </span>
                  </div>
                  {expandedShift === 'shift2' ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
                </div>
                
                {(expandedShift === 'all' || expandedShift === 'shift2') && (
                  <div className="divide-y divide-gray-100">
                    {getStudentsByShift('shift2').map(student => (
                      <StudentRow 
                        key={student._id}
                        student={student}
                        expanded={expandedStudent === student._id}
                        onToggle={() => handleViewStudent(student)}
                        onDelete={() => handleDeleteStudent(student._id, student.fullName)}
                        onShare={() => shareViaWhatsApp(student)}
                        shifts={shifts}
                        dayOptions={dayOptions}
                        getStatusBadge={getStatusBadge}
                        getDayLabel={getDayLabel}
                        formatDate={formatDate}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Shift 3 - Afternoon */}
            {getStudentsByShift('shift3').length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedShift(expandedShift === 'shift3' ? 'all' : 'shift3')}
                >
                  <div className="flex items-center">
                    <FaMoon className="text-indigo-500 text-xl mr-3" />
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Afternoon Batch</h3>
                      <p className="text-sm text-gray-500">01:00 PM - 03:00 PM</p>
                    </div>
                    <span className="ml-4 bg-indigo-100 text-indigo-700 text-xs px-3 py-1 rounded-full font-medium">
                      {getStudentsByShift('shift3').length} Students
                    </span>
                  </div>
                  {expandedShift === 'shift3' ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
                </div>
                
                {(expandedShift === 'all' || expandedShift === 'shift3') && (
                  <div className="divide-y divide-gray-100">
                    {getStudentsByShift('shift3').map(student => (
                      <StudentRow 
                        key={student._id}
                        student={student}
                        expanded={expandedStudent === student._id}
                        onToggle={() => handleViewStudent(student)}
                        onDelete={() => handleDeleteStudent(student._id, student.fullName)}
                        onShare={() => shareViaWhatsApp(student)}
                        shifts={shifts}
                        dayOptions={dayOptions}
                        getStatusBadge={getStatusBadge}
                        getDayLabel={getDayLabel}
                        formatDate={formatDate}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 py-6 text-center border-t border-gray-200">
        <p className="text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} Kifaax Computers & Repairing. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

// Student Row Component
const StudentRow = ({ student, expanded, onToggle, onDelete, onShare, shifts, dayOptions, getStatusBadge, getDayLabel, formatDate }) => {
  return (
    <div>
      <div 
        className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-full flex items-center justify-center text-white font-bold">
              {student.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h4 className="font-semibold text-gray-900">{student.fullName}</h4>
                {getStatusBadge(student.status)}
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                <span className="flex items-center">
                  <FaIdCard className="mr-1 text-xs" />
                  {student.studentId}
                </span>
                <span className="flex items-center">
                  <FaPhone className="mr-1 text-xs" />
                  {student.phone}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              {student.selectedDays?.slice(0, 3).map(dayId => (
                <span key={dayId} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                  {getDayLabel(dayId).substring(0, 3)}
                </span>
              ))}
              {student.selectedDays?.length > 3 && (
                <span className="text-xs text-gray-400">+{student.selectedDays.length - 3}</span>
              )}
            </div>
            <span className="text-sm text-gray-500 hidden md:block">
              {formatDate(student.registrationDate)}
            </span>
            {expanded ? 
              <FaChevronUp className="text-gray-400" /> : 
              <FaChevronDown className="text-gray-400" />
            }
          </div>
        </div>
      </div>
      
      {/* Expanded Details */}
      {expanded && (
        <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
          <div className="grid md:grid-cols-3 gap-6 pt-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Contact Information</p>
              <div className="space-y-2">
                <p className="text-sm"><span className="font-medium">Phone:</span> {student.phone}</p>
                {student.email && <p className="text-sm"><span className="font-medium">Email:</span> {student.email}</p>}
                {student.address && <p className="text-sm"><span className="font-medium">Address:</span> {student.address}</p>}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Training Details</p>
              <div className="space-y-2">
                <p className="text-sm"><span className="font-medium">Shift:</span> {student.shiftTime}</p>
                <p className="text-sm"><span className="font-medium">Days/Week:</span> {student.numberOfDays || student.selectedDays?.length || 0}</p>
                <div className="flex flex-wrap gap-1">
                  {student.selectedDays?.map(dayId => (
                    <span key={dayId} className="bg-white text-gray-700 text-xs px-2 py-1 rounded border border-gray-200">
                      {getDayLabel(dayId)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Registration Info</p>
              <div className="space-y-2">
                <p className="text-sm"><span className="font-medium">Student ID:</span> {student.studentId}</p>
                <p className="text-sm"><span className="font-medium">Reg. Number:</span> {student.registrationNumber}</p>
                <p className="text-sm"><span className="font-medium">Registered:</span> {formatDate(student.registrationDate)}</p>
                {student.howDidYouHear && (
                  <p className="text-sm"><span className="font-medium">Source:</span> {student.howDidYouHear}</p>
                )}
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200">
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition duration-300 text-sm flex items-center">
              <FaEye className="mr-2" />
              View Full Profile
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition duration-300 text-sm flex items-center">
              <FaMoneyBillWave className="mr-2" />
              Add Payment
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition duration-300 text-sm flex items-center">
              <FaClipboardCheck className="mr-2" />
              Mark Attendance
            </button>
            <button 
              onClick={onShare}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition duration-300 text-sm flex items-center"
            >
              <FaWhatsapp className="mr-2" />
              Share
            </button>
            <button 
              onClick={onDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-300 text-sm flex items-center ml-auto"
            >
              <FaTrash className="mr-2" />
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsList;

// const fetchStudents = async () => {
// StudentRegistration.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import html2canvas from 'html2canvas';
import axios from 'axios';
import logoImage from '../assets/landskape.png';
import { 
  FaUser, FaPhone, FaMapMarkerAlt, FaClock, FaArrowLeft,
  FaGraduationCap, FaDownload, FaWhatsapp,
  FaCalendarAlt, FaCheckCircle, FaEnvelope, FaExclamationTriangle,
  FaSun, FaMoon, FaLaptop, FaPrint, FaVideo, FaTimes, FaEdit
} from 'react-icons/fa';
import { MdSchool, MdQrCode, MdComputer } from 'react-icons/md';

const StudentRegistration = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [studentData, setStudentData] = useState(null);
  const [shiftAvailability, setShiftAvailability] = useState([]);
  const [dayOptions, setDayOptions] = useState([]);
  const [loadingShifts, setLoadingShifts] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [selectedDayForShift, setSelectedDayForShift] = useState(null);
  const cardRef = useRef(null);
  
  // API Base URL
  const API_BASE_URL = 'http://68.183.31.91:3000/api';
  
  // Course options
  const courseOptions = [
    { id: 'computer_repairing', label: 'Computer Repairing', icon: <MdComputer /> },
    { id: 'printer_repairing', label: 'Printer Repairing', icon: <FaPrint /> },
    { id: 'cctv_installation', label: 'CCTV Installation Technician', icon: <FaVideo /> }
  ];
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    course: '',
    dayShifts: {},
    howDidYouHear: ''
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchShiftAvailability();
    fetchDayOptions();
  }, []);

  const fetchShiftAvailability = async () => {
    try {
      setLoadingShifts(true);
      const response = await axios.get(`${API_BASE_URL}/students/shifts/availability`);
      
      if (response.data.success) {
        setShiftAvailability(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching shift availability:', error);
      toast.error('Unable to load shift availability. Please refresh the page.');
    } finally {
      setLoadingShifts(false);
    }
  };

  const fetchDayOptions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/students/days/options`);
      if (response.data.success) {
        setDayOptions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching day options:', error);
      setDayOptions([
        { id: 'saturday', label: 'Saturday' },
        { id: 'sunday', label: 'Sunday' },
        { id: 'monday', label: 'Monday' },
        { id: 'tuesday', label: 'Tuesday' },
        { id: 'wednesday', label: 'Wednesday' },
        { id: 'thursday', label: 'Thursday' }
      ]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setApiError(null);
  };

  const handleCourseSelect = (courseId) => {
    setFormData(prev => ({
      ...prev,
      course: courseId
    }));
    setApiError(null);
  };

  const handleDaySelect = (dayId) => {
    // If day already selected, remove it
    if (formData.dayShifts[dayId]) {
      const newDayShifts = { ...formData.dayShifts };
      delete newDayShifts[dayId];
      setFormData(prev => ({
        ...prev,
        dayShifts: newDayShifts
      }));
      setSelectedDayForShift(null);
    } else {
      // Select day and open shift selection modal
      setSelectedDayForShift(dayId);
    }
    setApiError(null);
  };

  const handleShiftSelect = (shiftId) => {
    if (selectedDayForShift) {
      setFormData(prev => ({
        ...prev,
        dayShifts: {
          ...prev.dayShifts,
          [selectedDayForShift]: shiftId
        }
      }));
      setSelectedDayForShift(null);
      toast.success(`${getDayLabel(selectedDayForShift)} scheduled for ${getShiftTime(shiftId)}`);
    }
  };

  const removeDayShift = (dayId) => {
    const newDayShifts = { ...formData.dayShifts };
    delete newDayShifts[dayId];
    setFormData(prev => ({
      ...prev,
      dayShifts: newDayShifts
    }));
    toast.info(`${getDayLabel(dayId)} removed from schedule`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.course) {
      setApiError('Please select a course');
      toast.error('Please select a course');
      return;
    }
    
    const selectedDaysWithShifts = Object.entries(formData.dayShifts).filter(([day, shift]) => shift);
    
    if (selectedDaysWithShifts.length === 0) {
      setApiError('Please select at least one training day');
      toast.error('Please select at least one training day');
      return;
    }
    
    setIsSubmitting(true);
    setApiError(null);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/students/register`, {
        ...formData,
        selectedDaysWithShifts: selectedDaysWithShifts.map(([day, shift]) => ({ day, shift }))
      });
      
      if (response.data.success) {
        const registeredStudent = response.data.data;
        
        const registrationDate = new Date(registeredStudent.registrationDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        
        const newStudentData = {
          ...registeredStudent,
          registrationDate,
          courseLabel: courseOptions.find(c => c.id === registeredStudent.course)?.label || registeredStudent.course
        };
        
        setStudentData(newStudentData);
        
        toast.success(
          <div>
            <div className="font-bold text-lg mb-2">Registration Successful! 🎉</div>
            <div className="space-y-1">
              <div>Reg No: <span className="font-mono font-bold">{registeredStudent.registrationNumber}</span></div>
              <div>Welcome, {registeredStudent.fullName}!</div>
            </div>
          </div>,
          { autoClose: 5000 }
        );
        
        setIsSubmitting(false);
        setIsRegistered(true);
        
        fetchShiftAvailability();
        
        setTimeout(() => {
          document.getElementById('student-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (error) {
      console.error('Registration error:', error);
      setIsSubmitting(false);
      
      if (error.response) {
        const errorData = error.response.data;
        
        if (error.response.status === 400) {
          if (errorData.message.includes('phone number is already registered')) {
            setApiError('This phone number is already registered. Please use a different number or contact support.');
          } else if (errorData.message.includes('shift is full')) {
            setApiError(errorData.message);
            fetchShiftAvailability();
          } else {
            setApiError(errorData.message);
          }
          toast.error(errorData.message);
        } else {
          toast.error('Registration failed. Please try again.');
        }
      } else if (error.request) {
        toast.error('Network error. Please check your internet connection.');
      } else {
        toast.error('An unexpected error occurred.');
      }
    }
  };

  const downloadAsImage = async () => {
    if (cardRef.current) {
      try {
        const canvas = await html2canvas(cardRef.current, {
          scale: 2,
          backgroundColor: '#ffffff',
          allowTaint: true,
          useCORS: true
        });
        const link = document.createElement('a');
        link.download = `Kifaax-ID-${studentData.registrationNumber}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        
        toast.success('ID Card downloaded!');
      } catch (error) {
        console.error('Download error:', error);
        toast.error('Failed to download card. Please try again.');
      }
    }
  };

  const shareViaWhatsApp = () => {
    const daysList = Object.entries(studentData.dayShifts || {}).map(([day, shift]) => {
      const dayLabel = dayOptions.find(opt => opt.id === day)?.label || day;
      const shiftTime = shifts.find(s => s.id === shift)?.time || shift;
      return `• ${dayLabel}: ${shiftTime}`;
    }).join('\n');
    
    const text = `🏫 *KIFAAX COMPUTERS & REPAIRING*\n` +
                 `═══════════════════════\n\n` +
                 `🎓 *STUDENT ID CARD*\n\n` +
                 `*Name:* ${studentData.fullName}\n` +
                 `*ID:* ${studentData.registrationNumber}\n` +
                 `*Course:* ${studentData.courseLabel}\n` +
                 `*Phone:* ${studentData.phone}\n` +
                 `*Schedule:*\n${daysList}\n\n` +
                 `🌐 www.kifaaxcomputers.com`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const shifts = [
    { id: 'shift1', time: '08:00 AM - 10:00 AM', icon: '🌅' },
    { id: 'shift2', time: '01:00 PM - 03:00 PM', icon: '☀️' },
    { id: 'shift3', time: '04:00 PM - 05:30 PM', icon: '🌙' }
  ];

  const getShiftAvailabilityForShift = (shiftId) => {
    const shift = shiftAvailability.find(s => s.id === shiftId);
    if (!shift) return { isAvailable: true, message: '', availableSeats: 20 };
    return {
      isAvailable: shift.isAvailable,
      message: shift.isAvailable ? `${shift.availableSeats} seats left` : 'FULL',
      availableSeats: shift.availableSeats
    };
  };

  const hearOptions = [
    'Social Media',
    'Friend/Family Referral',
    'Google Search',
    'Walk-in',
    'WhatsApp Group',
    'Other'
  ];

  const getDayLabel = (dayId) => {
    return dayOptions.find(d => d.id === dayId)?.label || dayId;
  };

  const getShiftTime = (shiftId) => {
    return shifts.find(s => s.id === shiftId)?.time || shiftId;
  };

  const getCourseIcon = (courseId) => {
    const course = courseOptions.find(c => c.id === courseId);
    return course?.icon || <FaGraduationCap />;
  };

  // Get selected days with their shifts for display
  const getSelectedDaysList = () => {
    if (!studentData?.dayShifts) return [];
    return Object.entries(studentData.dayShifts).map(([dayId, shiftId]) => ({
      day: getDayLabel(dayId),
      shiftTime: getShiftTime(shiftId),
      dayId
    }));
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <ToastContainer 
        position="top-center" 
        autoClose={4000} 
        hideProgressBar={false} 
        closeOnClick 
        pauseOnHover 
        draggable 
        toastClassName="rounded-lg"
        progressClassName="bg-[#EB5E00]"
      />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm text-gray-800 px-6 py-4 flex justify-between items-center z-40 shadow-sm sticky top-0 border-b border-gray-100">
        <NavLink to="/">
          <div className="flex items-center space-x-3">
            <img src={logoImage} alt="Kifaax Computers & Repairing Logo" className="h-12 w-auto" />
          </div>
        </NavLink>
        
        <button 
          className="md:hidden text-2xl focus:outline-none text-[#0B03AF]"
          onClick={toggleMenu}
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>

        <nav className="hidden md:block">
          <ul className="flex space-x-8 text-base font-medium">
            <li><NavLink to="/" className="text-gray-700 hover:text-[#EB5E00] transition duration-300">Home</NavLink></li>
            <li><a href="/#services" className="text-gray-700 hover:text-[#EB5E00] transition duration-300">Services</a></li>
            <li><a href="/#training" className="text-gray-700 hover:text-[#EB5E00] transition duration-300">Training</a></li>
            <li><a href="/#contact" className="text-gray-700 hover:text-[#EB5E00] transition duration-300">Contact</a></li>
          </ul>
        </nav>

        <div className="hidden md:flex items-center">
          <NavLink to="/">
            <button className="bg-transparent border-2 border-[#0B03AF] text-[#0B03AF] hover:bg-[#0B03AF] hover:text-white py-2 px-5 rounded-full transition duration-300 text-sm flex items-center font-medium">
              <FaArrowLeft className="mr-2" />
              Back to Home
            </button>
          </NavLink>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-30 pt-24 px-6 shadow-lg">
          <nav>
            <ul className="space-y-6 text-lg">
              {['Home', 'Services', 'Training', 'Contact'].map((item) => (
                <li key={item}>
                  <NavLink 
                    to={item === 'Home' ? '/' : `/#${item.toLowerCase()}`}
                    className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300 border-b border-gray-100"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Shift Selection Modal */}
      {selectedDayForShift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedDayForShift(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Select Shift for {getDayLabel(selectedDayForShift)}
              </h3>
              <button onClick={() => setSelectedDayForShift(null)} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>
            <div className="space-y-3">
              {shifts.map(shift => {
                const availability = getShiftAvailabilityForShift(shift.id);
                return (
                  <button
                    key={shift.id}
                    onClick={() => availability.isAvailable && handleShiftSelect(shift.id)}
                    disabled={!availability.isAvailable}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      availability.isAvailable
                        ? 'border-gray-200 hover:border-[#0B03AF] hover:bg-[#0B03AF]/5 cursor-pointer'
                        : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">{shift.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900">{shift.time}</p>
                          {availability.isAvailable && (
                            <p className="text-xs text-green-600 mt-1">{availability.message}</p>
                          )}
                          {!availability.isAvailable && (
                            <p className="text-xs text-red-500 mt-1">{availability.message}</p>
                          )}
                        </div>
                      </div>
                      {availability.isAvailable && (
                        <div className="w-6 h-6 rounded-full border-2 border-[#0B03AF] flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full bg-[#0B03AF]"></div>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-6 py-0">
        <div className="mb-10">
          <div className="flex items-center mb-4 mt-4">
            <NavLink to="/" className="text-gray-500 hover:text-[#EB5E00] transition-colors flex items-center text-sm">
              <FaArrowLeft className="mr-2" />
              Back
            </NavLink>
          </div>
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center bg-gradient-to-r from-[#EB5E00]/10 to-[#0B03AF]/10 rounded-full px-5 py-2 mb-4">
              <FaGraduationCap className="text-[#EB5E00] mr-2" />
              <span className="text-sm font-semibold text-[#0B03AF]">KIFAAX TRAINING ACADEMY</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              Student <span className="text-[#0B03AF]">Registration</span>
            </h1>
            <p className="text-lg text-gray-600">
              Join our professional training program and master hardware & software repair
            </p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          {!isRegistered ? (
            <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-gray-100">
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  {apiError && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start">
                      <FaExclamationTriangle className="text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                      <p className="text-red-700 text-sm">{apiError}</p>
                    </div>
                  )}

                  {/* Full Name */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 focus:bg-white transition-all"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 focus:bg-white transition-all"
                        placeholder="e.g., +252 61 2345678"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
                    <div className="relative">
                      <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 focus:bg-white transition-all"
                        placeholder="your.email@example.com"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Address</label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute left-4 top-4 text-gray-400" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows="2"
                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 focus:bg-white transition-all resize-none"
                        placeholder="Enter your address"
                      />
                    </div>
                  </div>

                  {/* Course Selection */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-3">
                      Select Course <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {courseOptions.map(course => (
                        <div
                          key={course.id}
                          className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                            formData.course === course.id
                              ? 'border-[#0B03AF] bg-gradient-to-br from-[#0B03AF]/5 to-[#EB5E00]/5 shadow-md'
                              : 'border-gray-200 hover:border-[#EB5E00]/50 hover:bg-gray-50'
                          }`}
                          onClick={() => handleCourseSelect(course.id)}
                        >
                          {formData.course === course.id && (
                            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white rounded-full p-1 shadow-lg">
                              <FaCheckCircle className="text-sm" />
                            </div>
                          )}
                          <div className="flex flex-col items-center text-center">
                            <div className="text-3xl text-[#EB5E00] mb-2">{course.icon}</div>
                            <span className={`font-medium ${formData.course === course.id ? 'text-gray-900' : 'text-gray-700'}`}>
                              {course.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Training Days Selection - Professional Card Design */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-3">
                      Training Schedule <span className="text-red-500">*</span>
                    </label>
                    <p className="text-sm text-gray-500 mb-4">
                      Click on a day to add it to your schedule, then choose a shift
                    </p>

                    {/* Selected Days Summary */}
                    {Object.keys(formData.dayShifts).length > 0 && (
                      <div className="mb-6 bg-gradient-to-r from-[#0B03AF]/5 to-[#EB5E00]/5 rounded-xl p-4 border border-[#0B03AF]/20">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-gray-800">Selected Schedule</span>
                          <span className="text-xs text-gray-500">{Object.keys(formData.dayShifts).length} day(s)</span>
                        </div>
                        <div className="space-y-2">
                          {Object.entries(formData.dayShifts).map(([dayId, shiftId]) => (
                            <div key={dayId} className="flex items-center justify-between bg-white rounded-lg p-3">
                              <div className="flex items-center">
                                <FaCalendarAlt className="text-[#EB5E00] mr-3" />
                                <div>
                                  <p className="font-medium text-gray-800">{getDayLabel(dayId)}</p>
                                  <p className="text-xs text-gray-500">{getShiftTime(shiftId)}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeDayShift(dayId)}
                                className="text-red-400 hover:text-red-600 transition-colors p-1"
                              >
                                <FaTimes />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Day Cards Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {dayOptions.map(day => {
                        const isSelected = !!formData.dayShifts[day.id];
                        return (
                          <div
                            key={day.id}
                            className={`relative rounded-xl p-4 cursor-pointer transition-all duration-300 text-center ${
                              isSelected
                                ? 'bg-gradient-to-br from-[#0B03AF] to-[#09029b] text-white shadow-lg transform scale-105'
                                : 'bg-gray-50 border-2 border-gray-200 hover:border-[#EB5E00]/50 hover:shadow-md text-gray-700'
                            }`}
                            onClick={() => handleDaySelect(day.id)}
                          >
                            {isSelected && (
                              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1 shadow-md">
                                <FaCheckCircle className="text-xs" />
                              </div>
                            )}
                            <div className="text-lg font-semibold mb-1">
                              {day.label.substring(0, 3)}
                            </div>
                            <div className="text-xs opacity-80">
                              {day.label}
                            </div>
                            {isSelected && formData.dayShifts[day.id] && (
                              <div className="mt-2 text-xs bg-white/20 rounded-full px-2 py-0.5 inline-block">
                                {getShiftTime(formData.dayShifts[day.id]).substring(0, 8)}...
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    {Object.keys(formData.dayShifts).length === 0 && (
                      <div className="mt-4 text-center py-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                        <FaCalendarAlt className="text-4xl text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">Click on any day above to add it to your schedule</p>
                      </div>
                    )}
                  </div>

                  {/* How did you hear */}
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">How did you hear about us?</label>
                    <select
                      name="howDidYouHear"
                      value={formData.howDidYouHear}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="">Select an option</option>
                      {hearOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || loadingShifts}
                  className="w-full mt-8 px-8 py-4 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white font-bold text-lg rounded-xl hover:shadow-xl transition-all duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing Registration...
                    </>
                  ) : (
                    <>
                      <FaGraduationCap className="mr-2" />
                      Complete Registration
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <FaPhone className="text-[#EB5E00] mr-2" />
                    <span>Need help? Call: <span className="font-semibold text-gray-900">+252 61 7572028</span></span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <FaWhatsapp className="text-green-500 mr-2" />
                    <span>WhatsApp: <span className="font-semibold text-gray-900">+252 61 2116161</span></span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <span className="font-medium text-[#0B03AF]">www.kifaaxcomputers.com</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center bg-green-100 text-green-700 rounded-full px-5 py-2 mb-4">
                  <FaCheckCircle className="mr-2" />
                  <span className="font-semibold">Registration Successful!</span>
                </div>
              </div>

              {/* Professional Compact ID Card */}
              <div id="student-card" ref={cardRef} className="max-w-md mx-auto">
                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-[#0B03AF] to-[#09029b] px-5 py-3 text-white flex items-center justify-between">
                    <div className="flex items-center">
                      <img src={logoImage} alt="Logo" className="h-8 brightness-0 invert mr-2" />
                      <div>
                        <p className="font-bold text-sm tracking-tight">KIFAAX COMPUTERS</p>
                        <p className="text-[10px] text-white/70">Training Academy</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-white/70">ID CARD</p>
                      <p className="text-xs font-mono font-bold">{studentData?.registrationNumber}</p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4">
                    {/* Student Info */}
                    <div className="border-b border-gray-100 pb-3 mb-3">
                      <h3 className="font-bold text-gray-900 text-base">{studentData?.fullName}</h3>
                      <div className="flex items-center mt-1 text-xs text-gray-500">
                        <FaPhone className="mr-1 text-[#EB5E00] text-[10px]" />
                        <span>{studentData?.phone}</span>
                      </div>
                    </div>

                    {/* Course Info */}
                    <div className="mb-3 flex items-center">
                      <div className="bg-[#EB5E00]/10 rounded-lg p-2 mr-3">
                        {getCourseIcon(studentData?.course)}
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">Course</p>
                        <p className="font-semibold text-gray-800 text-sm">{studentData?.courseLabel}</p>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="bg-gray-50 rounded-xl p-3 mb-3">
                      <div className="flex items-center mb-2">
                        <FaClock className="text-[#EB5E00] text-xs mr-1" />
                        <p className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider">Training Schedule</p>
                      </div>
                      <div className="space-y-1.5">
                        {(() => {
                          const selectedDays = getSelectedDaysList();
                          return selectedDays.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs">
                              <span className="text-gray-600">{item.day}</span>
                              <span className="font-medium text-gray-800">{item.shiftTime.substring(0, 11)}</span>
                            </div>
                          ));
                        })()}
                        {getSelectedDaysList().length > 3 && (
                          <p className="text-xs text-gray-400 text-center pt-1">
                            +{getSelectedDaysList().length - 3} more days
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div className="flex items-center">
                        <MdQrCode className="text-gray-400 text-lg" />
                        <div className="ml-1">
                          <p className="text-[8px] text-gray-400 leading-tight">Scan to verify</p>
                          <p className="text-[8px] text-gray-400 font-mono">kifaax.com/v/{studentData?.registrationNumber?.slice(-6)}</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                        ACTIVE
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Bar */}
                  <div className="bg-gray-50 px-4 py-1.5 border-t border-gray-100 text-center">
                    <p className="text-[8px] text-gray-400">www.kifaaxcomputers.com</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={downloadAsImage}
                  className="px-5 py-2.5 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 flex items-center text-sm"
                >
                  <FaDownload className="mr-2 text-sm" />
                  Download ID
                </button>
                <button
                  onClick={shareViaWhatsApp}
                  className="px-5 py-2.5 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 hover:shadow-lg transition-all duration-300 flex items-center text-sm"
                >
                  <FaWhatsapp className="mr-2 text-sm" />
                  Share ID
                </button>
                <button
                  onClick={() => {
                    setIsRegistered(false);
                    setFormData({
                      fullName: '',
                      phone: '',
                      email: '',
                      address: '',
                      course: '',
                      dayShifts: {},
                      howDidYouHear: ''
                    });
                    setSelectedDayForShift(null);
                    setApiError(null);
                    fetchShiftAvailability();
                  }}
                  className="px-5 py-2.5 border-2 border-[#0B03AF] text-[#0B03AF] font-semibold rounded-xl hover:bg-[#0B03AF] hover:text-white transition-all duration-300 flex items-center text-sm"
                >
                  Register Another
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-16 py-6 text-center">
        <p className="text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} Kifaax Computers & Repairing. All rights reserved.
        </p>
        <p className="text-xs text-gray-400 mt-1">www.kifaaxcomputers.com</p>
      </footer>
    </div>
  );
};

export default StudentRegistration;

// KIFAAX TRAINING ACADEMY
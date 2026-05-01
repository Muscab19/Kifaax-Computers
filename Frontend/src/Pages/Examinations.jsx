// Examinations.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import logoImage from '../assets/landskape.png';
import { 
  FaUser, FaPhone, FaArrowLeft, FaGraduationCap, FaSearch, FaFilter,
  FaCheckCircle, FaUsers, FaUserGraduate, FaChartBar, FaChevronDown, 
  FaChevronUp, FaEye, FaTrash, FaClipboardCheck, FaTimes, FaUserPlus,
  FaDownload, FaPrint, FaTrophy, FaStar, FaMedal, FaAward, FaPlus,
  FaEdit, FaSave, FaTimesCircle, FaCheck, FaCalendarAlt, FaPercentage
} from 'react-icons/fa';
import { MdSchool, MdAssessment, MdGrade } from 'react-icons/md';
import { BsTrophyFill } from 'react-icons/bs';

const Examinations = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [stats, setStats] = useState({ total: 0, passed: 0, failed: 0, average: 0 });
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [shiftFilter, setShiftFilter] = useState('all');
  
  // New exam form state
  const [newExam, setNewExam] = useState({
    examName: '',
    score: '',
    maxScore: '100',
    remarks: ''
  });

  // API Base URL
  const API_BASE_URL = 'http://68.183.31.91:3000/api';

  // Exam types
  const examTypes = [
    'Hardware Fundamentals',
    'Software Installation',
    'Motherboard Repair',
    'Screen Replacement',
    'Data Recovery',
    'Printer Repair',
    'Phone Repair',
    'Laptop Assembly',
    'Virus Removal',
    'Networking Basics',
    'Soldering Skills',
    'Final Assessment'
  ];

  // Shift configuration
  const shifts = {
    shift1: { name: 'Morning', time: '08:00-10:00' },
    shift2: { name: 'Mid-Morning', time: '10:00-12:00' },
    shift3: { name: 'Afternoon', time: '13:00-15:00' }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudents();
    calculateStats();
  }, [students, searchTerm, statusFilter, shiftFilter]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/students`, {
        params: { limit: 100, status: 'active' }
      });
      
      if (response.data.success) {
        const studentsData = response.data.data;
        
        // Fetch exam results for each student
        const studentsWithExams = await Promise.all(
          studentsData.map(async (student) => {
            try {
              const examRes = await axios.get(`${API_BASE_URL}/students/${student._id}/exams`);
              return {
                ...student,
                examinations: examRes.data.success ? examRes.data.data : []
              };
            } catch {
              return { ...student, examinations: [] };
            }
          })
        );
        
        setStudents(studentsWithExams);
        setFilteredStudents(studentsWithExams);
        
        // Collect all exams
        const allExams = studentsWithExams.flatMap(s => 
          s.examinations.map(e => ({ ...e, studentName: s.fullName, studentId: s.studentId }))
        );
        setExams(allExams);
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
        student.studentId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (shiftFilter !== 'all') {
      filtered = filtered.filter(student => student.shift === shiftFilter);
    }
    
    if (statusFilter !== 'all') {
      if (statusFilter === 'passed') {
        filtered = filtered.filter(student => 
          student.examinations.length > 0 && 
          student.examinations.every(e => e.status === 'passed')
        );
      } else if (statusFilter === 'failed') {
        filtered = filtered.filter(student => 
          student.examinations.some(e => e.status === 'failed')
        );
      } else if (statusFilter === 'no-exam') {
        filtered = filtered.filter(student => student.examinations.length === 0);
      }
    }
    
    setFilteredStudents(filtered);
  };

  const calculateStats = () => {
    const studentsWithExams = students.filter(s => s.examinations.length > 0);
    const totalExams = students.flatMap(s => s.examinations).length;
    const passedExams = students.flatMap(s => s.examinations).filter(e => e.status === 'passed').length;
    const failedExams = totalExams - passedExams;
    
    const scores = students.flatMap(s => s.examinations).map(e => (e.score / e.maxScore) * 100);
    const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    
    setStats({
      total: totalExams,
      passed: passedExams,
      failed: failedExams,
      average: average.toFixed(1),
      studentsWithExams: studentsWithExams.length
    });
  };

  const handleAddExam = async (e) => {
    e.preventDefault();
    
    if (!selectedStudent) return;
    
    try {
      const response = await axios.post(`${API_BASE_URL}/students/${selectedStudent._id}/exam`, {
        examName: newExam.examName,
        score: parseFloat(newExam.score),
        maxScore: parseFloat(newExam.maxScore),
        remarks: newExam.remarks
      });
      
      if (response.data.success) {
        toast.success('Exam result added successfully!');
        setShowAddExamModal(false);
        setNewExam({ examName: '', score: '', maxScore: '100', remarks: '' });
        setSelectedStudent(null);
        fetchStudents();
      }
    } catch (error) {
      console.error('Error adding exam:', error);
      toast.error('Failed to add exam result.');
    }
  };

  const handleDeleteExam = async (studentId, examId) => {
    if (window.confirm('Are you sure you want to delete this exam result?')) {
      try {
        await axios.delete(`${API_BASE_URL}/students/${studentId}/exam/${examId}`);
        toast.success('Exam result deleted.');
        fetchStudents();
      } catch (error) {
        console.error('Error deleting exam:', error);
        toast.error('Failed to delete exam result.');
      }
    }
  };

  const getStudentExamStatus = (student) => {
    if (student.examinations.length === 0) return 'no-exam';
    const hasFailed = student.examinations.some(e => e.status === 'failed');
    if (hasFailed) return 'failed';
    return 'passed';
  };

  const getStudentAverage = (student) => {
    if (student.examinations.length === 0) return 0;
    const total = student.examinations.reduce((sum, e) => sum + (e.score / e.maxScore) * 100, 0);
    return (total / student.examinations.length).toFixed(1);
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 75) return 'text-blue-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradeIcon = (percentage) => {
    if (percentage >= 90) return <FaTrophy className="text-yellow-500" />;
    if (percentage >= 75) return <FaStar className="text-blue-500" />;
    if (percentage >= 60) return <FaCheckCircle className="text-green-500" />;
    return <FaTimesCircle className="text-red-500" />;
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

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
              <li><NavLink to="/" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
              <li><a href="/#services" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Services</a></li>
              <li><a href="/#training" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Training</a></li>
              <li><NavLink to="/training/students" className="block py-3 text-gray-700 hover:text-[#EB5E00]" onClick={() => setIsMenuOpen(false)}>Students</NavLink></li>
              <li><NavLink to="/training/exams" className="block py-3 text-[#0B03AF] font-semibold" onClick={() => setIsMenuOpen(false)}>Examinations</NavLink></li>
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
                <MdAssessment className="text-[#EB5E00] text-2xl" />
                <h1 className="text-3xl md:text-4xl font-black text-gray-900">
                  Examination <span className="text-[#0B03AF]">Management</span>
                </h1>
              </div>
              <p className="text-gray-600">Track and manage student assessments and exam results</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-300 flex items-center text-sm">
                <FaDownload className="mr-2" />
                Export Results
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Exams</p>
                <p className="text-3xl font-black text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-[#0B03AF]/10 rounded-full flex items-center justify-center">
                <MdAssessment className="text-xl text-[#0B03AF]" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Passed</p>
                <p className="text-3xl font-black text-green-600">{stats.passed}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FaCheckCircle className="text-xl text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Failed</p>
                <p className="text-3xl font-black text-red-600">{stats.failed}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <FaTimesCircle className="text-xl text-red-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Average Score</p>
                <p className="text-3xl font-black text-blue-600">{stats.average}%</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FaPercentage className="text-xl text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Students w/ Exams</p>
                <p className="text-3xl font-black text-purple-600">{stats.studentsWithExams}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <FaUserGraduate className="text-xl text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Top Performers */}
        {filteredStudents.filter(s => s.examinations.length > 0).length > 0 && (
          <div className="bg-gradient-to-r from-[#0B03AF] to-[#09029b] rounded-2xl p-6 mb-8 text-white">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <BsTrophyFill className="text-yellow-400 mr-2" />
              Top Performers
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {filteredStudents
                .filter(s => s.examinations.length > 0)
                .sort((a, b) => getStudentAverage(b) - getStudentAverage(a))
                .slice(0, 3)
                .map((student, index) => (
                  <div key={student._id} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 flex items-center">
                    <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-[#0B03AF] font-bold text-lg mr-4">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{student.fullName}</p>
                      <p className="text-sm text-white/70">{student.examinations.length} exams</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black">{getStudentAverage(student)}%</p>
                      <div className="flex items-center text-yellow-400">
                        {index === 0 && <FaTrophy />}
                        {index === 1 && <FaMedal />}
                        {index === 2 && <FaAward />}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] cursor-pointer"
            >
              <option value="all">All Students</option>
              <option value="passed">Passed All Exams</option>
              <option value="failed">Has Failed Exams</option>
              <option value="no-exam">No Exams Taken</option>
            </select>
            
            <button
              onClick={() => {
                setSearchTerm('');
                setShiftFilter('all');
                setStatusFilter('all');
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
            <MdAssessment className="text-5xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No Students Found</h3>
            <p className="text-gray-500">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredStudents.map(student => {
              const examStatus = getStudentExamStatus(student);
              const average = getStudentAverage(student);
              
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
                            <span className="text-xs text-gray-500">{student.studentId}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                            <span>{shifts[student.shift]?.time || student.shift}</span>
                            <span>{student.examinations.length} exam{student.examinations.length !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {student.examinations.length > 0 && (
                          <div className="text-right">
                            <p className={`text-xl font-black ${getGradeColor(average)}`}>{average}%</p>
                            <p className="text-xs text-gray-500">Average</p>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          {examStatus === 'passed' && <FaCheckCircle className="text-green-500" />}
                          {examStatus === 'failed' && <FaTimesCircle className="text-red-500" />}
                          {examStatus === 'no-exam' && <span className="text-xs text-gray-400">No exams</span>}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudent(student);
                              setShowAddExamModal(true);
                            }}
                            className="ml-2 p-2 bg-[#EB5E00] text-white rounded-lg hover:bg-[#d45200] transition-colors"
                          >
                            <FaPlus className="text-sm" />
                          </button>
                        </div>
                        {expandedStudent === student._id ? 
                          <FaChevronUp className="text-gray-400" /> : 
                          <FaChevronDown className="text-gray-400" />
                        }
                      </div>
                    </div>
                  </div>
                  
                  {/* Expanded Exam Details */}
                  {expandedStudent === student._id && (
                    <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
                      {student.examinations.length === 0 ? (
                        <div className="text-center py-8">
                          <MdAssessment className="text-4xl text-gray-300 mx-auto mb-3" />
                          <p className="text-gray-500 mb-4">No exams recorded yet</p>
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setShowAddExamModal(true);
                            }}
                            className="px-4 py-2 bg-[#0B03AF] text-white rounded-lg hover:bg-[#09029b] transition-colors inline-flex items-center"
                          >
                            <FaPlus className="mr-2" />
                            Add First Exam
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="overflow-x-auto">
                            <table className="w-full mt-4">
                              <thead>
                                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                                  <th className="pb-3">Exam Name</th>
                                  <th className="pb-3">Date</th>
                                  <th className="pb-3">Score</th>
                                  <th className="pb-3">Percentage</th>
                                  <th className="pb-3">Status</th>
                                  <th className="pb-3">Remarks</th>
                                  <th className="pb-3 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {student.examinations.map((exam, idx) => {
                                  const percentage = ((exam.score / exam.maxScore) * 100).toFixed(1);
                                  return (
                                    <tr key={idx} className="border-b border-gray-100 last:border-0">
                                      <td className="py-3 font-medium text-gray-900">{exam.examName}</td>
                                      <td className="py-3 text-gray-600">{formatDate(exam.date)}</td>
                                      <td className="py-3 text-gray-600">{exam.score}/{exam.maxScore}</td>
                                      <td className="py-3">
                                        <span className={`font-semibold ${getGradeColor(percentage)}`}>
                                          {percentage}%
                                        </span>
                                      </td>
                                      <td className="py-3">
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                          exam.status === 'passed' 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-red-100 text-red-700'
                                        }`}>
                                          {exam.status === 'passed' ? <FaCheck className="mr-1" /> : <FaTimes className="mr-1" />}
                                          {exam.status.toUpperCase()}
                                        </span>
                                      </td>
                                      <td className="py-3 text-gray-500 text-sm max-w-xs truncate">
                                        {exam.remarks || '-'}
                                      </td>
                                      <td className="py-3 text-right">
                                        <button
                                          onClick={() => handleDeleteExam(student._id, exam._id)}
                                          className="text-red-500 hover:text-red-700 transition-colors"
                                        >
                                          <FaTrash />
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          
                          {/* Summary Row */}
                          <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                            <div className="flex items-center gap-6">
                              <div>
                                <p className="text-xs text-gray-500">Total Exams</p>
                                <p className="font-bold text-gray-900">{student.examinations.length}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Passed</p>
                                <p className="font-bold text-green-600">
                                  {student.examinations.filter(e => e.status === 'passed').length}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Failed</p>
                                <p className="font-bold text-red-600">
                                  {student.examinations.filter(e => e.status === 'failed').length}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedStudent(student);
                                setShowAddExamModal(true);
                              }}
                              className="px-4 py-2 bg-[#0B03AF] text-white rounded-lg hover:bg-[#09029b] transition-colors text-sm flex items-center"
                            >
                              <FaPlus className="mr-2" />
                              Add Exam
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add Exam Modal */}
      {showAddExamModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Add Exam Result</h3>
              <button
                onClick={() => {
                  setShowAddExamModal(false);
                  setSelectedStudent(null);
                  setNewExam({ examName: '', score: '', maxScore: '100', remarks: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Student</p>
              <p className="font-semibold text-gray-900">{selectedStudent.fullName}</p>
              <p className="text-xs text-gray-500">{selectedStudent.studentId}</p>
            </div>
            
            <form onSubmit={handleAddExam}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Exam Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newExam.examName}
                    onChange={(e) => setNewExam({ ...newExam, examName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                    required
                  >
                    <option value="">Select exam type</option>
                    {examTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Score <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={newExam.score}
                      onChange={(e) => setNewExam({ ...newExam, score: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                      placeholder="e.g., 85"
                      min="0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Score
                    </label>
                    <input
                      type="number"
                      value={newExam.maxScore}
                      onChange={(e) => setNewExam({ ...newExam, maxScore: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF]"
                      placeholder="100"
                      min="1"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Remarks (Optional)
                  </label>
                  <textarea
                    value={newExam.remarks}
                    onChange={(e) => setNewExam({ ...newExam, remarks: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] resize-none"
                    rows="2"
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              
              {newExam.score && newExam.maxScore && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">Calculated Percentage:</p>
                  <p className={`text-2xl font-black ${getGradeColor((parseFloat(newExam.score) / parseFloat(newExam.maxScore)) * 100)}`}>
                    {((parseFloat(newExam.score) / parseFloat(newExam.maxScore)) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    Status: {((parseFloat(newExam.score) / parseFloat(newExam.maxScore)) * 100) >= 60 ? 'PASSED' : 'FAILED'}
                  </p>
                </div>
              )}
              
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddExamModal(false);
                    setSelectedStudent(null);
                    setNewExam({ examName: '', score: '', maxScore: '100', remarks: '' });
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Save Result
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

export default Examinations;

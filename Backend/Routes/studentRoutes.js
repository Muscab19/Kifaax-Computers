const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// Shift configuration
const SHIFT_TIMES = {
  shift1: '08:00 AM - 10:00 AM',
  shift2: '01:00 PM - 03:00 PM',
  shift3: '04:00 PM - 05:30 PM'
};

const MAX_STUDENTS_PER_SHIFT = 20;

// Course options
const COURSE_OPTIONS = [
  { id: 'computer_repairing', label: 'Computer Repairing' },
  { id: 'printer_repairing', label: 'Printer Repairing' },
  { id: 'cctv_installation', label: 'CCTV Installation Technician' }
];

// Day options
const DAY_OPTIONS = [
  { id: 'saturday', label: 'Saturday' },
  { id: 'sunday', label: 'Sunday' },
  { id: 'monday', label: 'Monday' },
  { id: 'tuesday', label: 'Tuesday' },
  { id: 'wednesday', label: 'Wednesday' },
  { id: 'thursday', label: 'Thursday' }
];

// Helper function to get shift availability
const getShiftAvailability = async () => {
  const availability = [];
  
  for (const [shiftId, shiftTime] of Object.entries(SHIFT_TIMES)) {
    const count = await Student.countDocuments({ 
      [`dayShifts.${shiftId}`]: { $exists: true },
      status: 'active' 
    });
    availability.push({
      id: shiftId,
      time: shiftTime,
      currentStudents: count,
      maxStudents: MAX_STUDENTS_PER_SHIFT,
      availableSeats: MAX_STUDENTS_PER_SHIFT - count,
      isAvailable: count < MAX_STUDENTS_PER_SHIFT
    });
  }
  
  return availability;
};

// Helper to check if a specific shift on a specific day is available
const checkDayShiftAvailability = async (day, shiftId) => {
  const count = await Student.countDocuments({
    [`dayShifts.${day}`]: shiftId,
    status: 'active'
  });
  return count < MAX_STUDENTS_PER_SHIFT;
};

// =============================================
// PUBLIC ROUTES
// =============================================

// @route   POST /api/students/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, phone, email, address, course, selectedDaysWithShifts, howDidYouHear } = req.body;

    // Validation
    if (!fullName || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name and phone number'
      });
    }

    if (!course) {
      return res.status(400).json({
        success: false,
        message: 'Please select a course'
      });
    }

    // Validate course
    if (!COURSE_OPTIONS.find(c => c.id === course)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course selection'
      });
    }

    if (!selectedDaysWithShifts || selectedDaysWithShifts.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one training day with a shift'
      });
    }

    // Validate each selected day and shift
    const dayShifts = {};
    for (const item of selectedDaysWithShifts) {
      const { day, shift } = item;
      
      if (!DAY_OPTIONS.find(d => d.id === day)) {
        return res.status(400).json({
          success: false,
          message: `Invalid day selection: ${day}`
        });
      }
      
      if (!SHIFT_TIMES[shift]) {
        return res.status(400).json({
          success: false,
          message: `Invalid shift selection: ${shift}`
        });
      }
      
      // Check availability for this day and shift
      const isAvailable = await checkDayShiftAvailability(day, shift);
      if (!isAvailable) {
        const dayLabel = DAY_OPTIONS.find(d => d.id === day)?.label;
        return res.status(400).json({
          success: false,
          message: `${dayLabel} ${SHIFT_TIMES[shift]} shift is full. Please select another shift for this day.`
        });
      }
      
      dayShifts[day] = shift;
    }

    // Check if phone already registered
    const existingStudent = await Student.findOne({ 
      phone, 
      status: 'active' 
    });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'A student with this phone number is already registered'
      });
    }

    // Get course label
    const courseLabel = COURSE_OPTIONS.find(c => c.id === course)?.label;

    // Create student document
    const studentData = {
      fullName,
      phone,
      email: email || '',
      address: address || '',
      course,
      courseLabel,
      dayShifts,
      howDidYouHear: howDidYouHear || '',
      status: 'active',
      registrationDate: new Date(),
      numberOfDays: Object.keys(dayShifts).length
    };

    const student = new Student(studentData);
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: {
        _id: student._id,
        registrationNumber: student.registrationNumber,
        fullName: student.fullName,
        phone: student.phone,
        email: student.email,
        address: student.address,
        course: student.course,
        courseLabel: student.courseLabel,
        dayShifts: student.dayShifts,
        numberOfDays: student.numberOfDays,
        registrationDate: student.registrationDate,
        status: student.status
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate registration detected'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   GET /api/students/shifts/availability
router.get('/shifts/availability', async (req, res) => {
  try {
    const availability = await getShiftAvailability();
    
    res.json({
      success: true,
      data: availability
    });

  } catch (error) {
    console.error('Shift availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/days/options
router.get('/days/options', (req, res) => {
  res.json({
    success: true,
    data: DAY_OPTIONS
  });
});

// @route   GET /api/students/courses/options
router.get('/courses/options', (req, res) => {
  res.json({
    success: true,
    data: COURSE_OPTIONS
  });
});

// @route   GET /api/students/verify/:registrationNumber
router.get('/verify/:registrationNumber', async (req, res) => {
  try {
    const { registrationNumber } = req.params;

    const student = await Student.findOne({ registrationNumber }).select('-__v');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Format dayShifts for response
    const formattedDayShifts = {};
    for (const [day, shift] of Object.entries(student.dayShifts || {})) {
      const dayLabel = DAY_OPTIONS.find(d => d.id === day)?.label || day;
      formattedDayShifts[dayLabel] = SHIFT_TIMES[shift] || shift;
    }

    res.json({
      success: true,
      data: {
        registrationNumber: student.registrationNumber,
        fullName: student.fullName,
        course: student.courseLabel,
        dayShifts: formattedDayShifts,
        status: student.status,
        registrationDate: student.registrationDate
      }
    });

  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// =============================================
// PROTECTED ROUTES (Require authentication)
// =============================================

// @route   GET /api/students
// @desc    Get all students with filtering
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      shift, 
      status, 
      search,
      sortBy = 'registrationDate',
      order = 'desc'
    } = req.query;

    const query = {};

    if (shift) query[`dayShifts.${shift}`] = { $exists: true };
    if (status) query.status = status;
    
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { registrationNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: order === 'desc' ? -1 : 1 };

    const students = await Student.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    const total = await Student.countDocuments(query);

    res.json({
      success: true,
      data: students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/shift/:shift/day/:day
// @desc    Get students by specific shift on specific day
// @access  Private
router.get('/shift/:shift/day/:day', async (req, res) => {
  try {
    const { shift, day } = req.params;
    const { status = 'active' } = req.query;

    if (!SHIFT_TIMES[shift]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shift'
      });
    }

    const students = await Student.find({ 
      [`dayShifts.${day}`]: shift,
      status 
    })
      .sort({ fullName: 1 })
      .select('registrationNumber fullName phone numberOfDays');

    const dayLabel = DAY_OPTIONS.find(d => d.id === day)?.label || day;

    res.json({
      success: true,
      data: {
        day: dayLabel,
        shift: SHIFT_TIMES[shift],
        count: students.length,
        students: students
      }
    });

  } catch (error) {
    console.error('Get students by shift and day error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/:id
// @desc    Get single student by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('-__v');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: student
    });

  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Don't allow updating certain fields
    delete updates.registrationNumber;
    delete updates.createdAt;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Update numberOfDays if dayShifts is updated
    if (updates.dayShifts) {
      updates.numberOfDays = Object.keys(updates.dayShifts).length;
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent
    });

  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student (soft delete - change status)
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    student.status = 'dropped';
    await student.save();

    res.json({
      success: true,
      message: 'Student removed successfully'
    });

  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/students/:id/attendance
// @desc    Mark attendance
// @access  Private
router.post('/:id/attendance', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, date, notes, day, shift } = req.body;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Verify student is scheduled for this day and shift
    if (day && shift && student.dayShifts[day] !== shift) {
      return res.status(400).json({
        success: false,
        message: 'Student is not scheduled for this day and shift'
      });
    }

    student.attendance.push({
      date: date || new Date(),
      status: status || 'present',
      day: day || '',
      shift: shift || '',
      notes: notes || ''
    });

    await student.save();

    res.json({
      success: true,
      message: 'Attendance marked successfully',
      data: student.attendance[student.attendance.length - 1]
    });

  } catch (error) {
    console.error('Attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/stats/overview
// @desc    Get statistics overview
// @access  Private
router.get('/stats/overview', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'active' });
    const completedStudents = await Student.countDocuments({ status: 'completed' });
    
    // Shift distribution across all days
    const shiftStats = {};
    for (const shiftId of Object.keys(SHIFT_TIMES)) {
      const count = await Student.countDocuments({
        [`dayShifts.${shiftId}`]: { $exists: true },
        status: 'active'
      });
      shiftStats[shiftId] = {
        count,
        time: SHIFT_TIMES[shiftId]
      };
    }

    // Day distribution
    const dayStats = {};
    for (const day of DAY_OPTIONS) {
      const count = await Student.countDocuments({
        [`dayShifts.${day.id}`]: { $exists: true },
        status: 'active'
      });
      dayStats[day.id] = {
        count,
        label: day.label
      };
    }

    res.json({
      success: true,
      data: {
        total: totalStudents,
        active: activeStudents,
        completed: completedStudents,
        dropped: totalStudents - activeStudents - completedStudents,
        shifts: shiftStats,
        days: dayStats
      }
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// =============================================
// EXAM MANAGEMENT ROUTES
// =============================================

// @route   POST /api/students/:id/exam
// @desc    Add exam result for a student
// @access  Private
router.post('/:id/exam', async (req, res) => {
  try {
    const { id } = req.params;
    const { examName, score, maxScore, remarks } = req.body;

    // Validation
    if (!examName) {
      return res.status(400).json({
        success: false,
        message: 'Exam name is required'
      });
    }

    if (score === undefined || score === null) {
      return res.status(400).json({
        success: false,
        message: 'Score is required'
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const maxScoreValue = maxScore || 100;
    const percentage = (parseFloat(score) / parseFloat(maxScoreValue)) * 100;
    const status = percentage >= 60 ? 'passed' : 'failed';

    const newExam = {
      examName,
      score: parseFloat(score),
      maxScore: parseFloat(maxScoreValue),
      percentage: percentage.toFixed(1),
      status,
      remarks: remarks || '',
      date: new Date()
    };

    student.examinations = student.examinations || [];
    student.examinations.push(newExam);
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Exam result added successfully',
      data: newExam
    });

  } catch (error) {
    console.error('Add exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   GET /api/students/:id/exams
// @desc    Get all exams for a student
// @access  Private
router.get('/:id/exams', async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('examinations fullName studentId');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: student.examinations || [],
      studentName: student.fullName,
      studentId: student.studentId
    });

  } catch (error) {
    console.error('Get exams error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/students/:id/exam/:examId
// @desc    Delete an exam result
// @access  Private
router.delete('/:id/exam/:examId', async (req, res) => {
  try {
    const { id, examId } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const examIndex = student.examinations.findIndex(e => e._id.toString() === examId);

    if (examIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    student.examinations.splice(examIndex, 1);
    await student.save();

    res.json({
      success: true,
      message: 'Exam result deleted successfully'
    });

  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/students/:id/exam/:examId
// @desc    Update an exam result
// @access  Private
router.put('/:id/exam/:examId', async (req, res) => {
  try {
    const { id, examId } = req.params;
    const { examName, score, maxScore, remarks } = req.body;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const exam = student.examinations.id(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    if (examName) exam.examName = examName;
    if (remarks !== undefined) exam.remarks = remarks;
    
    if (score !== undefined) {
      exam.score = parseFloat(score);
      const maxScoreValue = maxScore || exam.maxScore || 100;
      const percentage = (exam.score / maxScoreValue) * 100;
      exam.percentage = percentage.toFixed(1);
      exam.status = percentage >= 60 ? 'passed' : 'failed';
    }
    
    if (maxScore !== undefined) {
      exam.maxScore = parseFloat(maxScore);
      const percentage = (exam.score / exam.maxScore) * 100;
      exam.percentage = percentage.toFixed(1);
      exam.status = percentage >= 60 ? 'passed' : 'failed';
    }

    await student.save();

    res.json({
      success: true,
      message: 'Exam result updated successfully',
      data: exam
    });

  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/exams/summary
// @desc    Get exam summary statistics
// @access  Private
router.get('/exams/summary', async (req, res) => {
  try {
    const students = await Student.find({ status: 'active' });
    
    let totalExams = 0;
    let passedExams = 0;
    let failedExams = 0;
    let allScores = [];
    
    for (const student of students) {
      if (student.examinations && student.examinations.length > 0) {
        totalExams += student.examinations.length;
        
        for (const exam of student.examinations) {
          if (exam.status === 'passed') passedExams++;
          else failedExams++;
          
          const percentage = (exam.score / exam.maxScore) * 100;
          allScores.push(percentage);
        }
      }
    }
    
    const averageScore = allScores.length > 0 
      ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1)
      : 0;
    
    // Get top performers
    const topPerformers = students
      .filter(s => s.examinations && s.examinations.length > 0)
      .map(s => {
        const avg = s.examinations.reduce((sum, e) => sum + ((e.score / e.maxScore) * 100), 0) / s.examinations.length;
        return {
          id: s._id,
          name: s.fullName,
          studentId: s.studentId,
          average: avg.toFixed(1),
          examCount: s.examinations.length
        };
      })
      .sort((a, b) => b.average - a.average)
      .slice(0, 5);
    
    res.json({
      success: true,
      data: {
        totalExams,
        passedExams,
        failedExams,
        averageScore,
        topPerformers
      }
    });

  } catch (error) {
    console.error('Exam summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// =============================================
// FINANCE & PAYMENT MANAGEMENT ROUTES
// =============================================

// @route   GET /api/students/:id/finance
// @desc    Get finance details for a student
// @access  Private
router.get('/:id/finance', async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('fullName studentId phone course financeData');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Initialize finance data if it doesn't exist
    if (!student.financeData) {
      student.financeData = {
        totalFees: 0,
        paidAmount: 0,
        remainingBalance: 0,
        payments: []
      };
    }

    res.json({
      success: true,
      data: {
        totalFees: student.financeData.totalFees || 0,
        paidAmount: student.financeData.paidAmount || 0,
        remainingBalance: student.financeData.remainingBalance || 0,
        payments: student.financeData.payments || []
      },
      student: {
        id: student._id,
        name: student.fullName,
        studentId: student.studentId,
        phone: student.phone,
        course: student.course
      }
    });

  } catch (error) {
    console.error('Get finance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/students/:id/payment
// @desc    Add a payment for a student
// @access  Private
router.post('/:id/payment', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, method, notes } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid amount'
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Initialize finance data if it doesn't exist
    if (!student.financeData) {
      student.financeData = {
        totalFees: 0,
        paidAmount: 0,
        remainingBalance: 0,
        payments: []
      };
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create payment record
    const payment = {
      amount: parseFloat(amount),
      method: method || 'cash',
      notes: notes || '',
      receiptNumber,
      date: new Date()
    };

    student.financeData.payments.push(payment);
    student.financeData.paidAmount = (student.financeData.paidAmount || 0) + parseFloat(amount);
    student.financeData.remainingBalance = (student.financeData.totalFees || 0) - student.financeData.paidAmount;

    await student.save();

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        payment,
        totalPaid: student.financeData.paidAmount,
        remainingBalance: student.financeData.remainingBalance
      }
    });

  } catch (error) {
    console.error('Add payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

// @route   DELETE /api/students/:id/payment/:paymentId
// @desc    Delete a payment record
// @access  Private
router.delete('/:id/payment/:paymentId', async (req, res) => {
  try {
    const { id, paymentId } = req.params;

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (!student.financeData || !student.financeData.payments) {
      return res.status(404).json({
        success: false,
        message: 'No payments found'
      });
    }

    // Find the payment
    const paymentIndex = student.financeData.payments.findIndex(p => p._id.toString() === paymentId);

    if (paymentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Subtract the payment amount from total paid
    const paymentAmount = student.financeData.payments[paymentIndex].amount;
    student.financeData.paidAmount -= paymentAmount;
    student.financeData.remainingBalance = (student.financeData.totalFees || 0) - student.financeData.paidAmount;

    // Remove the payment
    student.financeData.payments.splice(paymentIndex, 1);

    await student.save();

    res.json({
      success: true,
      message: 'Payment deleted successfully',
      data: {
        totalPaid: student.financeData.paidAmount,
        remainingBalance: student.financeData.remainingBalance
      }
    });

  } catch (error) {
    console.error('Delete payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/students/:id/finance/fees
// @desc    Set total fees for a student
// @access  Private
router.put('/:id/finance/fees', async (req, res) => {
  try {
    const { id } = req.params;
    const { totalFees } = req.body;

    if (totalFees === undefined || totalFees < 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid fee amount'
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Initialize finance data if it doesn't exist
    if (!student.financeData) {
      student.financeData = {
        totalFees: 0,
        paidAmount: 0,
        remainingBalance: 0,
        payments: []
      };
    }

    student.financeData.totalFees = parseFloat(totalFees);
    student.financeData.remainingBalance = student.financeData.totalFees - (student.financeData.paidAmount || 0);

    if (student.financeData.remainingBalance < 0) {
      student.financeData.remainingBalance = 0;
    }

    await student.save();

    res.json({
      success: true,
      message: 'Course fees updated successfully',
      data: {
        totalFees: student.financeData.totalFees,
        paidAmount: student.financeData.paidAmount,
        remainingBalance: student.financeData.remainingBalance
      }
    });

  } catch (error) {
    console.error('Set fees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/finance/summary
// @desc    Get finance summary for all students
// @access  Private
router.get('/finance/summary', async (req, res) => {
  try {
    const students = await Student.find({ status: 'active' });
    
    let totalFees = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let fullyPaidCount = 0;
    let partialPaidCount = 0;
    let unpaidCount = 0;
    
    for (const student of students) {
      const finance = student.financeData || {};
      const fees = finance.totalFees || 0;
      const paid = finance.paidAmount || 0;
      const remaining = fees - paid;
      
      totalFees += fees;
      totalPaid += paid;
      totalPending += remaining > 0 ? remaining : 0;
      
      if (fees > 0) {
        if (remaining <= 0) fullyPaidCount++;
        else if (paid > 0) partialPaidCount++;
        else unpaidCount++;
      } else {
        unpaidCount++;
      }
    }
    
    const collectionRate = totalFees > 0 ? ((totalPaid / totalFees) * 100).toFixed(1) : 0;
    
    // Payment method distribution
    const paymentMethodsCount = {
      cash: 0,
      evc: 0,
      zaad: 0,
      bank: 0
    };
    
    for (const student of students) {
      if (student.financeData?.payments) {
        for (const payment of student.financeData.payments) {
          if (payment.method && paymentMethodsCount[payment.method] !== undefined) {
            paymentMethodsCount[payment.method]++;
          }
        }
      }
    }
    
    res.json({
      success: true,
      data: {
        totalFees,
        totalPaid,
        totalPending,
        collectionRate,
        studentCount: students.length,
        fullyPaidCount,
        partialPaidCount,
        unpaidCount,
        paymentMethods: paymentMethodsCount
      }
    });

  } catch (error) {
    console.error('Finance summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/students/:id/payment-history
// @desc    Get payment history for a student
// @access  Private
router.get('/:id/payment-history', async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('financeData fullName studentId');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const payments = student.financeData?.payments || [];

    res.json({
      success: true,
      data: {
        payments: payments.sort((a, b) => new Date(b.date) - new Date(a.date)),
        totalPaid: student.financeData?.paidAmount || 0,
        totalFees: student.financeData?.totalFees || 0
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

const mongoose = require('mongoose');

// Payment schema
const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  method: {
    type: String,
    enum: ['cash', 'evc', 'zaad', 'bank'],
    default: 'cash'
  },
  receiptNumber: {
    type: String,
    unique: true
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Examination schema
const examinationSchema = new mongoose.Schema({
  examName: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  score: {
    type: Number,
    required: true,
    min: 0
  },
  maxScore: {
    type: Number,
    required: true,
    default: 100
  },
  percentage: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'passed', 'failed'],
    default: 'pending'
  },
  remarks: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Finance data schema
const financeDataSchema = new mongoose.Schema({
  totalFees: {
    type: Number,
    default: 0
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  remainingBalance: {
    type: Number,
    default: 0
  },
  payments: [paymentSchema]
}, { timestamps: true });

// Attendance schema
const attendanceSchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused'],
    default: 'present'
  },
  day: {
    type: String
  },
  shift: {
    type: String
  },
  notes: {
    type: String
  }
}, { timestamps: true });

// Main Student Schema
const studentSchema = new mongoose.Schema({
  // Basic Information
  registrationNumber: {
    type: String,
    unique: true,
    index: true
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    unique: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ''
  },
  address: {
    type: String,
    trim: true,
    default: ''
  },

  // Course Information
  course: {
    type: String,
    required: [true, 'Course selection is required'],
    enum: ['computer_repairing', 'printer_repairing', 'cctv_installation']
  },
  courseLabel: {
    type: String,
    default: ''
  },

  // Schedule Information
  dayShifts: {
    type: Map,
    of: {
      type: String,
      enum: ['shift1', 'shift2', 'shift3']
    },
    default: {}
  },
  numberOfDays: {
    type: Number,
    default: 0
  },

  // Registration Information
  howDidYouHear: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped', 'pending'],
    default: 'active'
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },

  // Finance Information
  financeData: financeDataSchema,

  // DEPRECATED: Kept for backward compatibility but use financeData instead
  payments: [paymentSchema],
  totalFees: {
    type: Number,
    default: 0
  },
  paidAmount: {
    type: Number,
    default: 0
  },

  // Academic Information
  examinations: [examinationSchema],
  attendance: [attendanceSchema],

  // Certification Information
  certification: {
    isCertified: {
      type: Boolean,
      default: false
    },
    certificateNumber: {
      type: String
    },
    issueDate: {
      type: Date
    },
    grade: {
      type: String
    }
  },

  // Additional Notes
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes for better query performance
studentSchema.index({ registrationNumber: 1 });
studentSchema.index({ phone: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ 'dayShifts': 1 });

// Pre-save middleware to generate registration number and sync data
studentSchema.pre('save', async function(next) {
  try {
    // Generate registration number if not exists
    if (!this.registrationNumber) {
      const year = new Date().getFullYear();
      const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
      const Student = mongoose.model('Student');
      const count = await Student.countDocuments();
      this.registrationNumber = `KFX${year}${month}${(count + 1).toString().padStart(4, '0')}`;
    }

    // Calculate numberOfDays from dayShifts
    if (this.dayShifts && this.dayShifts.size > 0) {
      this.numberOfDays = this.dayShifts.size;
    }

    // Sync old payment structure with financeData for backward compatibility
    if (this.payments && this.payments.length > 0 && (!this.financeData || this.financeData.payments.length === 0)) {
      if (!this.financeData) {
        this.financeData = {
          totalFees: this.totalFees || 0,
          paidAmount: this.paidAmount || 0,
          remainingBalance: (this.totalFees || 0) - (this.paidAmount || 0),
          payments: []
        };
      }
      
      // Migrate old payments to new structure
      for (const payment of this.payments) {
        this.financeData.payments.push(payment);
      }
      this.financeData.paidAmount = this.paidAmount || 0;
      this.financeData.totalFees = this.totalFees || 0;
      this.financeData.remainingBalance = (this.totalFees || 0) - (this.paidAmount || 0);
    }

    // Sync financeData back to old fields for backward compatibility
    if (this.financeData) {
      this.totalFees = this.financeData.totalFees;
      this.paidAmount = this.financeData.paidAmount;
      this.payments = this.financeData.payments;
    }

    // Calculate exam percentage and status before saving
    if (this.examinations && this.examinations.length > 0) {
      for (const exam of this.examinations) {
        if (exam.score !== undefined && exam.maxScore) {
          const percentage = (exam.score / exam.maxScore) * 100;
          exam.percentage = percentage.toFixed(1);
          exam.status = percentage >= 60 ? 'passed' : 'failed';
        }
      }
    }

    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for remaining balance (using financeData)
studentSchema.virtual('remainingBalance').get(function() {
  if (this.financeData) {
    return this.financeData.remainingBalance;
  }
  return (this.totalFees || 0) - (this.paidAmount || 0);
});

// Virtual for payment status
studentSchema.virtual('paymentStatus').get(function() {
  const total = this.financeData?.totalFees || this.totalFees || 0;
  const paid = this.financeData?.paidAmount || this.paidAmount || 0;
  
  if (total === 0) return 'Not Set';
  if (paid === 0) return 'Unpaid';
  if (paid >= total) return 'Fully Paid';
  return 'Partially Paid';
});

// Virtual for overall exam status
studentSchema.virtual('examStatus').get(function() {
  if (!this.examinations || this.examinations.length === 0) return 'No Exams';
  
  const hasFailed = this.examinations.some(e => e.status === 'failed');
  const allPassed = this.examinations.every(e => e.status === 'passed');
  
  if (allPassed) return 'All Passed';
  if (hasFailed) return 'Has Failures';
  return 'In Progress';
});

// Ensure virtuals are included in JSON output
studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
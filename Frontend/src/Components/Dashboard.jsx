// Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from "../assets/landskape.png";
import { NavLink } from 'react-router-dom';
import { 
  FaUser, FaClipboardList, FaSignOutAlt, FaChartBar, 
  FaDollarSign, FaEnvelope, FaTools, FaBoxOpen, 
  FaMoneyBillWave, FaReceipt, FaShoppingCart, 
  FaUsers, FaTshirt, FaChartLine, FaCog, FaArrowRight,
  FaWallet, FaCreditCard, FaExchangeAlt, FaPercent,
  FaUserCircle, FaBell, FaSearch, FaBars, FaGraduationCap,
  FaUserGraduate, FaCalendarCheck, FaBookOpen
} from 'react-icons/fa';
import { GiTakeMyMoney, GiProfit } from 'react-icons/gi';
import { IoIosPeople } from 'react-icons/io';
import { MdDashboard, MdTrendingUp, MdTrendingDown, MdBusinessCenter, MdSchool, MdAssessment } from 'react-icons/md';
import { BsGraphUp, BsGraphDown, BsCalendar, BsShieldCheck } from 'react-icons/bs';
import axios from 'axios';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [serviceBudgetTotal, setServiceBudgetTotal] = useState(0);
  const [itemProfitTotal, setItemProfitTotal] = useState(0);
  const [trainingIncomeTotal, setTrainingIncomeTotal] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0); 
  const [totalExpenses, setTotalExpenses] = useState(0); 
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [activeStudents, setActiveStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  // Brand colors
  const brandBlue = '#0B03AF';
  const brandOrange = '#EB5E00';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
    } else {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      if (decoded.role !== 'superadmin') {
        navigate('/signin');
      }
      fetchUserProfile();
    }
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  useEffect(() => {
    const fetchTotals = async () => {
      try {
        const [
          serviceResponse, 
          itemResponse, 
          customerResponse, 
          expenseResponse,
          studentStatsResponse,
          trainingFinanceResponse
        ] = await Promise.all([
          axios.post('http://localhost:3000/api/serviceBudget'),
          axios.post('http://localhost:3000/api/itemProfit'),
          axios.post('http://localhost:3000/api/allCustomers'),
          axios.get('http://localhost:3000/api/expenses'),
          axios.get('http://localhost:3000/api/students/stats/overview').catch(() => ({ data: { success: true, data: { total: 0, active: 0 } } })),
          axios.get('http://localhost:3000/api/students/finance/summary').catch(() => ({ data: { success: true, data: { totalPaid: 0 } } }))
        ]);

        const serviceBudgetTotal = Array.isArray(serviceResponse.data) && serviceResponse.data.length > 0
          ? serviceResponse.data.reduce((total, entry) => total + (entry.serviceFee || 0), 0)
          : 0;

        const itemProfitTotal = Array.isArray(itemResponse.data) && itemResponse.data.length > 0
          ? itemResponse.data.reduce((total, entry) => total + (entry.profitAmount || 0), 0)
          : 0;

        const totalExpenses = Array.isArray(expenseResponse.data) && expenseResponse.data.length > 0
          ? expenseResponse.data.reduce((total, entry) => total + (entry.amount || 0), 0)
          : 0;

        // Get training income from finance summary
        const trainingIncome = trainingFinanceResponse.data.success 
          ? trainingFinanceResponse.data.data.totalPaid || 0
          : 0;

        setServiceBudgetTotal(serviceBudgetTotal);
        setItemProfitTotal(itemProfitTotal);
        setTrainingIncomeTotal(trainingIncome);
        setTotalCustomers(customerResponse.data.length);
        setTotalExpenses(totalExpenses);
        
        // Total Revenue = Service Revenue + Items Profit + Training Income
        const totalRevenueCalc = serviceBudgetTotal + itemProfitTotal + trainingIncome;
        setTotalRevenue(totalRevenueCalc);
        
        // Set student stats
        if (studentStatsResponse.data.success) {
          setTotalStudents(studentStatsResponse.data.data.total || 0);
          setActiveStudents(studentStatsResponse.data.data.active || 0);
        }
      } catch (error) {
        console.error("Error fetching totals:", error);
        toast.error("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTotals();
  }, []);

  // Net Income = Service Revenue + Items Profit + Training Finance income - Expenses
  const netIncome = serviceBudgetTotal + itemProfitTotal + trainingIncomeTotal - totalExpenses;
  const profitMargin = totalRevenue > 0 ? ((netIncome / totalRevenue) * 100).toFixed(1) : 0;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    toast.success('Logged out successfully!');
    navigate('/signin');
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#0B03AF] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-10 border-b border-gray-100">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden text-gray-600 hover:text-[#0B03AF] transition-colors"
              >
                <FaBars size={24} />
              </button>
              <div className="flex items-center">
                <img src={logo} alt="Kifaax Computers & Repairing" className="h-10 w-auto" />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-1.5">
                <FaSearch className="text-gray-400 text-sm" />
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="bg-transparent border-none focus:outline-none text-sm ml-2 w-40 text-gray-600 placeholder-gray-400"
                />
              </div>

              <NavLink 
                to="/messages" 
                className="relative p-2 text-gray-500 hover:text-[#0B03AF] hover:bg-gray-100 rounded-lg transition-colors group"
                title="Messages"
              >
                <FaEnvelope size={20} />
                <span className="absolute -top-1 -right-1 bg-[#EB5E00] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  3
                </span>
              </NavLink>

              <button className="relative p-2 text-gray-500 hover:text-[#0B03AF] hover:bg-gray-100 rounded-lg transition-colors group">
                <FaBell size={20} />
                <span className="absolute -top-1 -right-1 bg-[#EB5E00] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  5
                </span>
              </button>

              <NavLink 
                to="/profile"
                className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <div className="relative">
                  {user?.profilePicture ? (
                    <img 
                      src={`http://localhost:3000${user.profilePicture}`}
                      alt={user?.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<div class="w-8 h-8 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] rounded-full flex items-center justify-center text-white font-medium border-2 border-white shadow-sm">${getInitials(user?.name)}</div>`;
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] rounded-full flex items-center justify-center text-white font-medium border-2 border-white shadow-sm">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-800 group-hover:text-[#0B03AF]">
                    {user?.name?.split(' ')[0] || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'Superadmin'}</p>
                </div>
              </NavLink>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className={`${showMobileMenu ? 'block' : 'hidden'} lg:block w-full lg:w-72 flex-shrink-0`}>
            <nav className="bg-white rounded-xl shadow-lg border border-gray-100 sticky top-20 overflow-hidden">
              <div className="bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] p-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white text-xl font-bold backdrop-blur-sm">
                    {getInitials(user?.name)}
                  </div>
                  <div className="text-white">
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-sm text-white/80 capitalize">{user?.role}</p>
                  </div>
                </div>
              </div>
              
              <ul className="p-3 space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Repair Management Section */}
                <li className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Repair Management
                </li>
                
                {[
                  { href: '/newCustomer', label: 'Add Customer', icon: <FaUser />, color: 'text-blue-500' },
                  { href: '/customers', label: 'Customers', icon: <IoIosPeople />, color: 'text-green-500' },
                  { href: '/solvedRepairs', label: 'Solved Repairs', icon: <FaTools />, color: 'text-purple-500' },
                  { href: '/unsolvedRepairs', label: 'Unsolved Repairs', icon: <FaTools />, color: 'text-orange-500' },
                  { href: '/takenRepairs', label: 'Taken Repairs', icon: <FaTshirt />, color: 'text-pink-500' },
                ].map((item, index) => (
                  <li key={index}>
                    <NavLink
                      to={item.href}
                      onClick={() => setShowMobileMenu(false)}
                      className={({ isActive }) => 
                        `flex items-center justify-between p-3 rounded-lg transition-all duration-200 group ${
                          isActive 
                            ? 'bg-[#0B03AF]/10 text-[#0B03AF] font-medium border-l-4 border-[#0B03AF]' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`
                      }
                    >
                      <div className="flex items-center">
                        <span className={`mr-3 text-lg ${item.color} group-hover:scale-110 transition-transform`}>{item.icon}</span> 
                        <span>{item.label}</span>
                      </div>
                      <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  </li>
                ))}

                {/* Training Academy Section */}
                <li className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-4">
                  Training Academy
                </li>
                
                {[
                  { href: '/training-register', label: 'Register Student', icon: <FaUserGraduate />, color: 'text-[#EB5E00]' },
                  { href: '/training-students', label: 'All Students', icon: <FaUsers />, color: 'text-blue-500' },
                  { href: '/examinations', label: 'Examinations', icon: <MdAssessment />, color: 'text-purple-500' },
                  { href: '/training-finance', label: 'Training Finance', icon: <FaDollarSign />, color: 'text-green-500' },
                ].map((item, index) => (
                  <li key={index}>
                    <NavLink
                      to={item.href}
                      onClick={() => setShowMobileMenu(false)}
                      className={({ isActive }) => 
                        `flex items-center justify-between p-3 rounded-lg transition-all duration-200 group ${
                          isActive 
                            ? 'bg-[#EB5E00]/10 text-[#EB5E00] font-medium border-l-4 border-[#EB5E00]' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`
                      }
                    >
                      <div className="flex items-center">
                        <span className={`mr-3 text-lg ${item.color} group-hover:scale-110 transition-transform`}>{item.icon}</span> 
                        <span>{item.label}</span>
                      </div>
                      <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  </li>
                ))}

                {/* Inventory & Finance Section */}
                <li className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-4">
                  Inventory & Finance
                </li>
                
                {[
                  { href: '/itemCost', label: 'Item Cost', icon: <FaMoneyBillWave />, color: 'text-indigo-500' },
                  { href: '/inventoryPage', label: 'Inventory', icon: <FaBoxOpen />, color: 'text-teal-500' },
                  { href: '/expensesPage', label: 'Expenses', icon: <FaReceipt />, color: 'text-red-500' },
                ].map((item, index) => (
                  <li key={index}>
                    <NavLink
                      to={item.href}
                      onClick={() => setShowMobileMenu(false)}
                      className={({ isActive }) => 
                        `flex items-center justify-between p-3 rounded-lg transition-all duration-200 group ${
                          isActive 
                            ? 'bg-[#0B03AF]/10 text-[#0B03AF] font-medium border-l-4 border-[#0B03AF]' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`
                      }
                    >
                      <div className="flex items-center">
                        <span className={`mr-3 text-lg ${item.color} group-hover:scale-110 transition-transform`}>{item.icon}</span> 
                        <span>{item.label}</span>
                      </div>
                      <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  </li>
                ))}

                {/* User Management Section */}
                <li className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-4">
                  Administration
                </li>
                
                {[
                  { href: '/technicianPerformance', label: 'Technicians', icon: <FaUsers />, color: 'text-cyan-500' },
                  { href: '/user-management', label: 'User Management', icon: <FaUserCircle />, color: 'text-orange-500' },
                ].map((item, index) => (
                  <li key={index}>
                    <NavLink
                      to={item.href}
                      onClick={() => setShowMobileMenu(false)}
                      className={({ isActive }) => 
                        `flex items-center justify-between p-3 rounded-lg transition-all duration-200 group ${
                          isActive 
                            ? 'bg-[#0B03AF]/10 text-[#0B03AF] font-medium border-l-4 border-[#0B03AF]' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`
                      }
                    >
                      <div className="flex items-center">
                        <span className={`mr-3 text-lg ${item.color} group-hover:scale-110 transition-transform`}>{item.icon}</span> 
                        <span>{item.label}</span>
                      </div>
                      <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  </li>
                ))}
                
                <li className="border-t border-gray-200 my-2"></li>
                
                <li>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-between p-3 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200 group"
                  >
                    <div className="flex items-center">
                      <FaSignOutAlt className="mr-3 text-lg group-hover:scale-110 transition-transform" />
                      <span>Logout</span>
                    </div>
                    <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
              </ul>
            </nav>
          </aside>

          {showMobileMenu && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowMobileMenu(false)}
            ></div>
          )}

          {/* Dashboard Content */}
          <main className="flex-1">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] rounded-xl p-6 mb-8 text-white shadow-lg">
              <h2 className="text-2xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}!</h2>
              <p className="text-white/80">Here's what's happening with your business today.</p>
            </div>

            {/* Stats Grid - First Row - Fixed Height Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {/* Total Customers Card */}
              <NavLink to="/customers" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[140px] flex flex-col">
                  <div className="flex items-center justify-between flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Total Customers</p>
                      <h3 className="text-3xl font-bold text-gray-800">{totalCustomers}</h3>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl group-hover:bg-blue-100 transition-colors">
                      <FaUsers className="text-[#0B03AF] text-2xl" />
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <span className="text-sm text-gray-500 flex items-center">
                      <FaUser className="mr-1 text-xs" />
                      Repair customers
                    </span>
                  </div>
                </div>
              </NavLink>

              {/* Total Students Card */}
              <NavLink to="/training/students" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[140px] flex flex-col">
                  <div className="flex items-center justify-between flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Total Students</p>
                      <h3 className="text-3xl font-bold text-gray-800">{totalStudents}</h3>
                    </div>
                    <div className="bg-[#EB5E00]/10 p-4 rounded-xl group-hover:bg-[#EB5E00]/20 transition-colors">
                      <FaGraduationCap className="text-[#EB5E00] text-2xl" />
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <span className="text-sm text-gray-500 flex items-center">
                      <FaUserGraduate className="mr-1 text-[#EB5E00] text-xs" />
                      {activeStudents} active students
                    </span>
                  </div>
                </div>
              </NavLink>

              {/* Service Revenue Card */}
              <NavLink to="/serviceBudget" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[140px] flex flex-col">
                  <div className="flex items-center justify-between flex-1">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Service Revenue</p>
                      <h3 className="text-2xl font-bold text-gray-800">${serviceBudgetTotal.toFixed(2)}</h3>
                    </div>
                    <div className="bg-green-50 p-4 rounded-xl group-hover:bg-green-100 transition-colors">
                      <FaTools className="text-[#0B03AF] text-2xl" />
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <span className="text-sm text-gray-500 flex items-center">
                      <MdTrendingUp className="mr-1 text-green-500" />
                      From repairs
                    </span>
                  </div>
                </div>
              </NavLink>
            </div>

            {/* Second Row Stats - Fixed Height Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Items Profit Card */}
              <NavLink to="/itemProfit" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[130px] flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Items Profit</p>
                      <h3 className="text-2xl font-bold text-gray-800">${itemProfitTotal.toFixed(2)}</h3>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-xl group-hover:bg-purple-100 transition-colors">
                      <GiProfit className="text-[#0B03AF] text-2xl" />
                    </div>
                  </div>
                </div>
              </NavLink>

              {/* Training Income Card */}
              <NavLink to="/training-finance" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[130px] flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Training Income</p>
                      <h3 className="text-2xl font-bold text-[#EB5E00]">${trainingIncomeTotal.toFixed(2)}</h3>
                    </div>
                    <div className="bg-[#EB5E00]/10 p-4 rounded-xl group-hover:bg-[#EB5E00]/20 transition-colors">
                      <FaGraduationCap className="text-[#EB5E00] text-2xl" />
                    </div>
                  </div>
                </div>
              </NavLink>

              {/* Expenses Card */}
              <NavLink to="/expensesPage" className="transform hover:scale-105 transition-transform duration-300 block">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[130px] flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">Total Expenses</p>
                      <h3 className="text-2xl font-bold text-gray-800">${totalExpenses.toFixed(2)}</h3>
                    </div>
                    <div className="bg-red-50 p-4 rounded-xl group-hover:bg-red-100 transition-colors">
                      <BsGraphDown className="text-red-500 text-2xl" />
                    </div>
                  </div>
                </div>
              </NavLink>

              {/* Net Income Card */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all h-[130px] flex flex-col justify-center">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Net Income</p>
                    <h3 className={`text-2xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${netIncome.toFixed(2)}
                    </h3>
                  </div>
                  <div className="bg-[#EB5E00]/10 p-4 rounded-xl group-hover:bg-[#EB5E00]/20 transition-colors">
                    <FaDollarSign className="text-[#EB5E00] text-2xl" />
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Profit Margin</span>
                    <span className={`font-semibold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {profitMargin}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                    <div 
                      className={`h-1 rounded-full ${profitMargin >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(Math.abs(profitMargin), 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Income Breakdown Section - Fixed Height */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center">
                <FaChartLine className="mr-2 text-[#EB5E00]" />
                Income Breakdown
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg h-[120px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500 mb-1">Service Revenue</p>
                  <p className="text-2xl font-bold text-blue-600">${serviceBudgetTotal.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {totalRevenue > 0 ? ((serviceBudgetTotal / totalRevenue) * 100).toFixed(1) : 0}% of total
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg h-[120px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500 mb-1">Items Profit</p>
                  <p className="text-2xl font-bold text-purple-600">${itemProfitTotal.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {totalRevenue > 0 ? ((itemProfitTotal / totalRevenue) * 100).toFixed(1) : 0}% of total
                  </p>
                </div>
                <div className="text-center p-4 bg-[#EB5E00]/10 rounded-lg h-[120px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500 mb-1">Training Income</p>
                  <p className="text-2xl font-bold text-[#EB5E00]">${trainingIncomeTotal.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {totalRevenue > 0 ? ((trainingIncomeTotal / totalRevenue) * 100).toFixed(1) : 0}% of total
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 text-center">
                <p className="text-sm text-gray-500">
                  <span className="font-semibold">Total Revenue:</span> ${totalRevenue.toFixed(2)} | 
                  <span className="font-semibold ml-2">Net Income:</span> 
                  <span className={netIncome >= 0 ? 'text-green-600' : 'text-red-600'}> ${netIncome.toFixed(2)}</span>
                </p>
              </div>
            </div>

            {/* Quick Actions Section - Fixed Height Grid Items */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-8">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center">
                <MdBusinessCenter className="mr-2 text-[#EB5E00]" />
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Add Customer', icon: <FaUser />, href: '/newCustomer', color: 'text-blue-500' },
                  { label: 'Register Student', icon: <FaGraduationCap />, href: '/training-register', color: 'text-[#EB5E00]' },
                  { label: 'Add Expense', icon: <FaReceipt />, href: '/expensesPage', color: 'text-red-500' },
                  { label: 'Record Payment', icon: <FaMoneyBillWave />, href: '/training-finance', color: 'text-green-500' },
                  { label: 'View Inventory', icon: <FaBoxOpen />, href: '/inventoryPage', color: 'text-teal-500' },
                  { label: 'Examinations', icon: <MdAssessment />, href: '/examinations', color: 'text-purple-500' },
                ].map((action, idx) => (
                  <NavLink
                    key={idx}
                    to={action.href}
                    className="flex flex-col items-center p-4 rounded-lg bg-gray-50 hover:bg-gradient-to-r hover:from-[#0B03AF]/5 hover:to-[#EB5E00]/5 transition-all group h-[100px] justify-center"
                  >
                    <div className={`${action.color} text-2xl mb-2 group-hover:scale-110 transition-transform`}>
                      {action.icon}
                    </div>
                    <span className="text-sm text-gray-600 group-hover:text-[#0B03AF] font-medium text-center">
                      {action.label}
                    </span>
                  </NavLink>
                ))}
              </div>
            </div>

            {/* Training Academy Overview - Fixed Height */}
            <div className="bg-gradient-to-r from-[#0B03AF]/5 to-[#EB5E00]/5 rounded-xl p-6 border border-[#EB5E00]/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center">
                  <MdSchool className="mr-2 text-[#EB5E00] text-xl" />
                  Training Academy Overview
                </h3>
                <NavLink to="/training-students" className="text-[#0B03AF] text-sm hover:underline">
                  View All →
                </NavLink>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg p-4 h-[90px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500">Active Students</p>
                  <p className="text-2xl font-bold text-gray-800">{activeStudents}</p>
                </div>
                <div className="bg-white rounded-lg p-4 h-[90px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-2xl font-bold text-gray-800">{totalStudents}</p>
                </div>
                <div className="bg-white rounded-lg p-4 h-[90px] flex flex-col justify-center">
                  <p className="text-sm text-gray-500">Training Income</p>
                  <p className="text-2xl font-bold text-[#EB5E00]">${trainingIncomeTotal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

// <ul className="p-3 space-y-1 max-h-[calc(100vh-250px)] overflow-y-auto">
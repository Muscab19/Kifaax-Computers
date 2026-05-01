import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from "../assets/landskape.png";
import { NavLink } from 'react-router-dom';
import { 
  FaUser, FaClipboardList, FaSignOutAlt, FaEnvelope, 
  FaUsers, FaCheckCircle, FaExclamationCircle, 
  FaClipboardCheck, FaBox, FaTshirt, FaUserCircle,
  FaBell, FaBars, FaArrowRight
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import axios from 'axios';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signin');
    } else {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      if (decoded.role !== 'admin') {
        navigate('/signin');  
      }
      // Fetch user profile for profile picture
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

  // Animation variants
  const cardVariants = {
    offscreen: {
      y: 50,
      opacity: 0
    },
    onscreen: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        bounce: 0.4,
        duration: 0.8
      }
    }
  };

  const hoverEffect = {
    scale: 1.03,
    boxShadow: "0 10px 25px -5px rgba(30, 0, 248, 0.1), 0 10px 10px -5px rgba(30, 0, 248, 0.04)",
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans">
      {/* Header with WAAYA ARAG Electronics branding */}
      <header className="bg-[#1E00F8] shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Left side - Logo and mobile menu button */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden text-white hover:text-white/80 transition-colors"
              >
                <FaBars size={24} />
              </button>
              <div className="flex items-center">
                <img src={logo} alt="WAAYA ARAG Electronics" className="h-10 w-auto" />
              </div>
            </div>

            {/* Right side - Icons and Profile */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Messages Icon with badge */}
              <NavLink 
                className="relative p-2 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-colors group"
                title="Messages"
              >
                <FaEnvelope size={20} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  3
                </span>
              </NavLink>

              {/* Notifications Icon with badge */}
              <button className="relative p-2 text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-colors group">
                <FaBell size={20} />
                <span className="absolute -top-1 -right-1 bg-white text-[#1E00F8] text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  5
                </span>
              </button>

              {/* Profile Picture/Icon */}
              <NavLink 
                to="/profile"
                className="flex items-center gap-2 p-1 hover:bg-white/10 rounded-lg transition-colors group"
              >
                <div className="relative">
                  {user?.profilePicture ? (
                    <img 
                      src={`http://localhost:3000${user.profilePicture}`}
                      alt={user?.name}
                      className="w-8 h-8 rounded-full object-cover border-2 border-white"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-medium border-2 border-white">${getInitials(user?.name)}</div>`;
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-medium border-2 border-white">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-white group-hover:text-white/90">
                    {user?.name?.split(' ')[0] || 'Admin'}
                  </p>
                  <p className="text-xs text-white/80 capitalize">{user?.role || 'Admin'}</p>
                </div>
              </NavLink>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar - Hidden on mobile, toggleable */}
          <aside className={`${showMobileMenu ? 'block' : 'hidden'} lg:block w-full md:w-64 flex-shrink-0`}>
            <nav className="bg-white/80 backdrop-blur-md rounded-xl shadow-sm border border-[#1E00F8]/20 sticky top-20">
              {/* Sidebar Header with User Info */}
              <div className="bg-gradient-to-r from-[#1E00F8] to-[#1E00F8]/80 p-4 rounded-t-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold">
                    {getInitials(user?.name)}
                  </div>
                  <div className="text-white">
                    <p className="font-semibold text-sm">{user?.name || 'Admin User'}</p>
                    <p className="text-xs text-white/80 capitalize">{user?.role || 'Admin'}</p>
                  </div>
                </div>
              </div>
              
              <ul className="p-3 space-y-1">
                {[
                  { href: '/newCustomer', label: 'Add Customer', icon: <FaUser className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                  { href: '/customers', label: 'Customers', icon: <FaUsers className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                  { href: '/solvedRepairs', label: 'Solved Repairs', icon: <FaCheckCircle className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                  { href: '/unsolvedRepairs', label: 'Unsolved Repairs', icon: <FaExclamationCircle className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                  { href: '/takenRepairs', label: 'Taken Repairs', icon: <FaTshirt className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                  { href: '/inventoryPage', label: 'Inventory', icon: <FaBox className="text-gray-500 group-hover:text-[#1E00F8]" /> },
                ].map((item, index) => (
                  <li key={index}>
                    <NavLink
                      to={item.href}
                      onClick={() => setShowMobileMenu(false)}
                      className={({ isActive }) => 
                        `group flex items-center justify-between p-3 rounded-lg transition-all ${isActive 
                          ? 'bg-[#1E00F8]/10 text-[#1E00F8] font-medium shadow-inner border-l-4 border-[#1E00F8]' 
                          : 'text-gray-600 hover:bg-[#1E00F8]/5 hover:text-black'}`
                      }
                    >
                      <div className="flex items-center">
                        <span className="mr-3 text-lg transition-colors group-hover:text-[#1E00F8]">{item.icon}</span> 
                        <span className="group-hover:text-black">{item.label}</span>
                      </div>
                      <FaArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                  </li>
                ))}
                
                {/* Divider */}
                <li className="border-t border-gray-200 my-2"></li>
                
                {/* Logout Button at the end of sidebar */}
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

          {/* Mobile Menu Overlay */}
          {showMobileMenu && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowMobileMenu(false)}
            ></div>
          )}

          {/* Dashboard Content */}
          <main className="flex-1">
            {/* Stats Grid with WAAYA ARAG Electronics colors */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* All Customers Card */}
              <motion.div
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.2 }}
                variants={cardVariants}
              >
                <NavLink to="/remainingPayments">
                  <motion.div 
                    whileHover={hoverEffect}
                    className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/60 relative overflow-hidden group"
                  >
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#1E00F8]/5 rounded-full group-hover:bg-[#1E00F8]/10 transition-all"></div>
                    <div className="relative flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Resto Page</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">∞</h3>
                      </div>
                      <div className="bg-[#1E00F8]/5 p-3 rounded-lg backdrop-blur-sm group-hover:bg-[#1E00F8]/10 transition-all">
                        <FaUsers className="text-[#1E00F8] text-xl" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#1E00F8] to-[#1E00F8]/30 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                  </motion.div>
                </NavLink>
              </motion.div>

              {/* Solved Repairs Card */}
              <motion.div
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.2 }}
                variants={cardVariants}
                transition={{ delay: 0.1 }}
              >
                <NavLink to="/solvedRepairs">
                  <motion.div 
                    whileHover={hoverEffect}
                    className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/60 relative overflow-hidden group"
                  >
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#1E00F8]/5 rounded-full group-hover:bg-[#1E00F8]/10 transition-all"></div>
                    <div className="relative flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Solved Repairs</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">∞</h3>
                      </div>
                      <div className="bg-[#1E00F8]/5 p-3 rounded-lg backdrop-blur-sm group-hover:bg-[#1E00F8]/10 transition-all">
                        <FaCheckCircle className="text-[#1E00F8] text-xl" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#1E00F8] to-[#1E00F8]/30 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                  </motion.div>
                </NavLink>
              </motion.div>

              {/* Unsolved Repairs Card */}
              <motion.div
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.2 }}
                variants={cardVariants}
                transition={{ delay: 0.2 }}
              >
                <NavLink to="/unsolvedRepairs">
                  <motion.div 
                    whileHover={hoverEffect}
                    className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/60 relative overflow-hidden group"
                  >
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#1E00F8]/5 rounded-full group-hover:bg-[#1E00F8]/10 transition-all"></div>
                    <div className="relative flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Unsolved Repairs</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">∞</h3>
                      </div>
                      <div className="bg-[#1E00F8]/5 p-3 rounded-lg backdrop-blur-sm group-hover:bg-[#1E00F8]/10 transition-all">
                        <FaExclamationCircle className="text-[#1E00F8] text-xl" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#1E00F8] to-[#1E00F8]/30 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                  </motion.div>
                </NavLink>
              </motion.div>

              {/* Taken Repairs Card */}
              <motion.div
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true, amount: 0.2 }}
                variants={cardVariants}
                transition={{ delay: 0.3 }}
              >
                <NavLink to="/takenRepairs">
                  <motion.div 
                    whileHover={hoverEffect}
                    className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/60 relative overflow-hidden group"
                  >
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#1E00F8]/5 rounded-full group-hover:bg-[#1E00F8]/10 transition-all"></div>
                    <div className="relative flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Taken Repairs</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">∞</h3>
                      </div>
                      <div className="bg-[#1E00F8]/5 p-3 rounded-lg backdrop-blur-sm group-hover:bg-[#1E00F8]/10 transition-all">
                        <FaTshirt className="text-[#1E00F8] text-xl" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#1E00F8] to-[#1E00F8]/30 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                  </motion.div>
                </NavLink>
              </motion.div>
            </div>

            {/* Quick Actions Section with WAAYA ARAG Electronics colors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-sm border border-[#1E00F8]/20"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-black">
                  Quick Actions
                </span>
                <span className="ml-2 text-[#1E00F8] animate-pulse">→</span>
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <motion.div whileHover={{ y: -5 }}>
                  <NavLink 
                    to="/newCustomer" 
                    className="bg-gradient-to-br from-[#1E00F8]/5 to-[#1E00F8]/10 hover:from-[#1E00F8]/10 hover:to-[#1E00F8]/20 p-5 rounded-xl flex flex-col items-center transition-all shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/40 group"
                  >
                    <div className="bg-[#1E00F8]/10 p-4 rounded-lg mb-3 group-hover:bg-[#1E00F8]/20 transition-colors">
                      <FaUser className="text-[#1E00F8] text-2xl" />
                    </div>
                    <span className="font-semibold text-gray-800 text-center group-hover:text-black">Add New Customer</span>
                  </NavLink>
                </motion.div>

                <motion.div whileHover={{ y: -5 }}>
                  <NavLink 
                    to="/customers" 
                    className="bg-gradient-to-br from-[#1E00F8]/5 to-[#1E00F8]/10 hover:from-[#1E00F8]/10 hover:to-[#1E00F8]/20 p-5 rounded-xl flex flex-col items-center transition-all shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/40 group"
                  >
                    <div className="bg-[#1E00F8]/10 p-4 rounded-lg mb-3 group-hover:bg-[#1E00F8]/20 transition-colors">
                      <FaUsers className="text-[#1E00F8] text-2xl" />
                    </div>
                    <span className="font-semibold text-gray-800 text-center group-hover:text-black">View Customers</span>
                  </NavLink>
                </motion.div>

                <motion.div whileHover={{ y: -5 }}>
                  <NavLink 
                    to="/unsolvedRepairs" 
                    className="bg-gradient-to-br from-[#1E00F8]/5 to-[#1E00F8]/10 hover:from-[#1E00F8]/10 hover:to-[#1E00F8]/20 p-5 rounded-xl flex flex-col items-center transition-all shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/40 group"
                  >
                    <div className="bg-[#1E00F8]/10 p-4 rounded-lg mb-3 group-hover:bg-[#1E00F8]/20 transition-colors">
                      <FaExclamationCircle className="text-[#1E00F8] text-2xl" />
                    </div>
                    <span className="font-semibold text-gray-800 text-center group-hover:text-black">Pending Repairs</span>
                  </NavLink>
                </motion.div>

                <motion.div whileHover={{ y: -5 }}>
                  <NavLink 
                    to="/inventoryPage" 
                    className="bg-gradient-to-br from-[#1E00F8]/5 to-[#1E00F8]/10 hover:from-[#1E00F8]/10 hover:to-[#1E00F8]/20 p-5 rounded-xl flex flex-col items-center transition-all shadow-sm border border-[#1E00F8]/20 hover:border-[#1E00F8]/40 group"
                  >
                    <div className="bg-[#1E00F8]/10 p-4 rounded-lg mb-3 group-hover:bg-[#1E00F8]/20 transition-colors">
                      <FaBox className="text-[#1E00F8] text-2xl" />
                    </div>
                    <span className="font-semibold text-gray-800 text-center group-hover:text-black">Inventory</span>
                  </NavLink>
                </motion.div>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

// All rights reserved
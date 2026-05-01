import { NavLink } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/landskape.png'; 
import { FaFacebook, FaTiktok, FaWhatsapp, FaStar, FaTools, FaLaptop, FaShieldAlt, FaHeadset, FaClock, FaMapMarkerAlt, FaPhone, FaEnvelope, FaCogs, FaMicrochip, FaDatabase, FaNetworkWired, FaBolt, FaChevronRight, FaArrowRight, FaCheckCircle, FaWrench, FaLaptopHouse, FaHdd, FaShieldVirus, FaUsers, FaAward, FaSmile, FaScrewdriver, FaMemory, FaBatteryFull, FaHardHat, FaGraduationCap, FaChalkboardTeacher, FaUserGraduate, FaCalendarAlt, FaLaptopCode, FaMobileAlt, FaPrint, FaDesktop, FaCertificate, FaBookOpen, FaClipboardCheck, FaMoneyBillWave, FaUserPlus, FaClipboardList, FaShoppingCart, FaTabletAlt, FaHeadphones, FaCamera, FaBoxOpen } from 'react-icons/fa';
import { IoMdMail } from 'react-icons/io';
import { BsFillPatchCheckFill, BsGear, BsCpu, BsMemory, BsMotherboard, BsDisplay, BsKeyboard, BsCheckCircleFill, BsLaptop, BsPhone, BsPrinter, BsRouter } from 'react-icons/bs';
import { MdSecurity, MdSpeed, MdSupportAgent, MdComputer, MdDevices, MdBuild, MdSchool, MdStore, MdOutlineDevices, MdOutlineHealthAndSafety } from 'react-icons/md';
import { HiOutlineLightBulb, HiChip, HiAcademicCap } from 'react-icons/hi';
import { GiProcessor, GiCircuitry, GiTeacher } from 'react-icons/gi';
import { SiGoogleclassroom } from 'react-icons/si';

const Home = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedName = localStorage.getItem('name');
    if (storedName) {
      setName(storedName);
    }
  }, []);

  const formatName = (fullName) => {
    if (!fullName) return '';
    const [firstName, ...rest] = fullName.split(' ');
    return `${firstName.charAt(0).toUpperCase()}${firstName.slice(1).toLowerCase()} ${rest.join(' ')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      await axios.post('http://localhost:3000/api/message', { 
        name, 
        phone, 
        message 
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Message sent successfully!');
      setName('');
      setPhone('');
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error.response?.data);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    setName('');
    toast.success('Logged out successfully!');
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const brandBlue = '#0B03AF';
  const brandOrange = '#EB5E00';

  // Product categories data
  const productCategories = [
    { name: 'Laptops & Computers', icon: <BsLaptop />, image: 'https://media.licdn.com/dms/image/v2/C4D12AQE1GlwyRdoE2Q/article-cover_image-shrink_600_2000/article-cover_image-shrink_600_2000/0/1616750668513?e=2147483647&v=beta&t=wuBeLViyWoMeAqoIemq7cbPF1GRZxVprdHs2QyFdGow', description: 'Latest models from top brands' },
    { name: 'Smartphones & Tablets', icon: <FaMobileAlt />, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', description: 'Quality tested devices' },
    { name: 'Accessories & Peripherals', icon: <FaHeadphones />, image: 'https://i.pcmag.com/imagery/articles/02x2SyNeg0E9zXEHpvGr7Ne-1..v1704470519.jpg', description: 'Keyboards, mice, headphones & more' },
    { name: 'Networking Equipment', icon: <BsRouter />, image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', description: 'Routers, switches & network solutions' }
  ];

  return (
    <div className="bg-white min-h-screen relative overflow-x-hidden">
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
      
      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-3 z-50">
        <a 
          href="https://wa.me/252617572028" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-[#25D366] text-white p-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 animate-bounce"
        >
          <FaWhatsapp className="text-2xl" />
        </a>
      </div>

      {/* Header */}
      <header className="bg-white text-gray-800 px-6 py-4 flex justify-between items-center z-40 shadow-md sticky top-0 border-b border-gray-100">
        <NavLink to="/">
          <div className="flex items-center space-x-3">
            <img src={logoImage} alt="Kifaax Computers & Repairing Logo" className="h-14 w-auto" />
          </div>
        </NavLink>
        
        <button 
          className="md:hidden text-2xl focus:outline-none text-[#0B03AF]"
          onClick={toggleMenu}
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:block">
          <ul className="flex space-x-8 text-base font-medium">
            <li><a href="#home" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">HOME<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#what-we-do" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">ABOUT<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#repair-services" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">SERVICES<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#electronics-sales" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">SHOP<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#training" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">TRAINING<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#why-us" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">WHY US<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
            <li><a href="#contact" className="text-gray-700 hover:text-[#EB5E00] transition duration-300 cursor-pointer relative group py-2">CONTACT<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB5E00] group-hover:w-full transition-all duration-300"></span></a></li>
          </ul>
        </nav>

        <div className="hidden md:flex space-x-4 items-center">
          {(() => {
            const token = localStorage.getItem('token');
            const userData = localStorage.getItem('user');
            let displayName = name;
            let userRole = null;
            
            if (userData) {
              try {
                const user = JSON.parse(userData);
                displayName = user.name || name;
                userRole = user.role;
              } catch (e) {}
            }
            
            return token && displayName ? (
              <>
                <div className="flex items-center space-x-3">
                  <span className="text-base font-semibold text-[#0B03AF] flex items-center bg-gray-100 border border-gray-200 px-4 py-2 rounded-full">
                    <BsFillPatchCheckFill className="text-[#EB5E00] mr-2" />
                    {formatName(displayName)}
                  </span>
                  <button onClick={handleLogout} className="bg-[#0B03AF] text-white hover:bg-[#09029b] py-2.5 px-6 rounded-full transition duration-300 shadow-md flex items-center font-medium">Logout</button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/signIn"><button className="bg-transparent border-2 border-[#0B03AF] text-[#0B03AF] hover:bg-[#0B03AF] hover:text-white py-2.5 px-6 rounded-full transition duration-300 font-medium">Login</button></NavLink>
                <NavLink to="/signUp"><button className="bg-[#EB5E00] text-white hover:bg-[#d45200] py-2.5 px-6 rounded-full transition duration-300 shadow-md font-medium">Register</button></NavLink>
              </>
            )
          })()}
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-30 pt-24 px-6 shadow-lg">
          <nav>
            <ul className="space-y-6 text-lg">
              {['HOME', 'WHAT WE DO', 'REPAIR SERVICES', 'ELECTRONICS', 'TRAINING', 'WHY US', 'CONTACT'].map((item) => (
                <li key={item}>
                  <a href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} className="block py-3 text-gray-700 hover:text-[#EB5E00] transition duration-300 border-b border-gray-100" onClick={() => setIsMenuOpen(false)}>{item}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-12 space-y-6">
            {(() => {
              const token = localStorage.getItem('token');
              const userData = localStorage.getItem('user');
              let displayName = name;
              let userRole = null;
              
              if (userData) {
                try {
                  const user = JSON.parse(userData);
                  displayName = user.name || name;
                  userRole = user.role;
                } catch (e) {}
              }
              
              return token && displayName ? (
                <>
                  <div className="text-base font-semibold text-[#0B03AF] bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div>Welcome, {formatName(displayName)}</div>
                    {userRole && <div className="text-xs mt-1 text-gray-500">Role: {userRole}</div>}
                  </div>
                  <NavLink to={userRole === 'superadmin' ? '/dashboard' : userRole === 'admin' ? '/adminDashboard' : '/userDashboard'} onClick={() => setIsMenuOpen(false)} className="block">
                    <button className="w-full bg-[#0B03AF] text-white hover:bg-[#09029b] py-4 px-4 rounded-lg transition duration-300 font-medium">Go to Dashboard</button>
                  </NavLink>
                  <button onClick={handleLogout} className="w-full bg-transparent border-2 border-[#0B03AF] text-[#0B03AF] hover:bg-[#0B03AF] hover:text-white py-4 px-4 rounded-lg transition duration-300">Logout</button>
                </>
              ) : (
                <>
                  <NavLink to="/signIn" className="block" onClick={() => setIsMenuOpen(false)}>
                    <button className="w-full bg-transparent border-2 border-[#0B03AF] text-[#0B03AF] hover:bg-[#0B03AF] hover:text-white py-4 px-4 rounded-lg transition duration-300 font-medium">Login</button>
                  </NavLink>
                  <NavLink to="/signUp" className="block" onClick={() => setIsMenuOpen(false)}>
                    <button className="w-full bg-[#EB5E00] text-white hover:bg-[#d45200] py-4 px-4 rounded-lg transition duration-300 font-medium">Register</button>
                  </NavLink>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* ============================================= */}
{/* HERO SECTION 1: Text + Image Split Layout */}
{/* ============================================= */}
<section id="home" className="relative bg-white px-4 pt-12 pb-16 overflow-hidden">
  <div className="container mx-auto px-6">
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      {/* Left Column - Text Content */}
      <div>
        <div className="inline-flex items-center bg-[#EB5E00]/10 rounded-full px-4 py-2 mb-6">
          <span className="relative flex h-3 w-3 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EB5E00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#EB5E00]"></span>
          </span>
          <span className="text-sm font-semibold text-[#EB5E00]">Somalia's #1 Tech Hub</span>
        </div>
        
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight">
          <span className="text-[#0B03AF]">Expert Device Repair</span>
          <span className="block text-[#EB5E00] mt-2">& Quality Devices for Sale</span>
        </h1>
        
        <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-lg">
          We restore devices to reliable performance and provide tested electronics, giving you dependable solutions for repair and replacement in one place.
        </p>
        
        <div className="flex flex-wrap gap-4 mb-8">
          <a href="#contact" className="bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            Repair Now
          </a>
          <a href="#electronics-sales" className="border-2 border-[#EB5E00] text-[#EB5E00] px-8 py-3 rounded-full font-semibold hover:bg-[#EB5E00] hover:text-white transition-all duration-300">
            Shop Devices
          </a>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex -space-x-3">
            <img src="https://randomuser.me/api/portraits/men/1.jpg" className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
            <img src="https://randomuser.me/api/portraits/women/2.jpg" className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
            <img src="https://randomuser.me/api/portraits/men/3.jpg" className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
          </div>
          <div>
            <div className="flex text-[#EB5E00]">
              <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
            </div>
            <p className="text-sm text-gray-500">5000+ Happy Customers</p>
          </div>
        </div>
      </div>
      
      {/* Right Column - Image */}
      <div className="relative">
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          <img 
            src="https://img.magnific.com/premium-photo/unrecognizable-technician-repairing-system-unit-computer_249974-19881.jpg?semt=ais_hybrid&w=740&q=80" 
            alt="Technician repairing device" 
            className="w-full h-[500px] object-cover"
          />
        </div>
        {/* Floating Card 1 */}
        <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl p-4 border-l-4 border-[#EB5E00]">
          <div className="flex items-center gap-3">
            <FaTools className="text-[#EB5E00] text-2xl" />
            <div>
              <div className="font-bold text-gray-900">Same Day Repair</div>
              <div className="text-sm text-gray-500">90% done in 24h</div>
            </div>
          </div>
        </div>
        {/* Floating Card 2 */}
        <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border-l-4 border-[#0B03AF]">
          <div className="flex items-center gap-3">
            <FaShieldAlt className="text-[#0B03AF] text-2xl" />
            <div>
              <div className="font-bold text-gray-900">Warranty</div>
              <div className="text-sm text-gray-500">90-day guarantee</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

      {/* ============================================= */}
      {/* WHAT WE DO SECTION - 3 CARDS */}
      {/* ============================================= */}
      <section id="what-we-do" className="py-20 px-4 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#0B03AF]/10 text-[#0B03AF] font-semibold rounded-full mb-4">OUR CORE SERVICES</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              What <span className="text-[#EB5E00]">We Do</span>
            </h2>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Device Repair Card */}
            <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src="https://img.magnific.com/premium-photo/technician39s-hands-repairing-laptop-ai-generated_145713-14071.jpg" 
                  alt="Device Repair" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="w-16 h-16 bg-[#EB5E00] rounded-2xl flex items-center justify-center text-3xl text-white mb-4 shadow-lg">
                    <FaTools />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Device Repair</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-4 leading-relaxed">
                  Professional repair services for all your electronic devices. From smartphones to laptops, our expert technicians diagnose and fix issues quickly.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Screen & Battery Replacement</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Motherboard & Component Repair</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Data Recovery & Software Fixes</li>
                </ul>
                <a href="#repair-services" className="inline-flex items-center text-[#0B03AF] font-semibold hover:text-[#EB5E00] transition-colors">
                  Learn More <FaArrowRight className="ml-2 text-sm" />
                </a>
              </div>
            </div>

            {/* Electronics Sales Card */}
            <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src="https://computerspace.co.ke/wp-content/uploads/2026/02/All-laptops-in-kenya-new-and-refurbished-computerspace.co_.ke_.webp" 
                  alt="Electronics Sales" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="w-16 h-16 bg-[#0B03AF] rounded-2xl flex items-center justify-center text-3xl text-white mb-4 shadow-lg">
                    <FaShoppingCart />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Electronics Sales</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-4 leading-relaxed">
                  Quality tested electronics at competitive prices. Each device undergoes rigorous testing to ensure reliable performance.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Laptops & Desktop Computers</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Smartphones & Tablets</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Accessories & Peripherals</li>
                </ul>
                <a href="#electronics-sales" className="inline-flex items-center text-[#0B03AF] font-semibold hover:text-[#EB5E00] transition-colors">
                  Shop Now <FaArrowRight className="ml-2 text-sm" />
                </a>
              </div>
            </div>

            {/* Training Academy Card */}
            <div className="group relative bg-white rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src="https://www.georgetelegraph.com/assets/img/blog/mobile-repair-training-center-14-01-2025.jpg" 
                  alt="Training Academy" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="w-16 h-16 bg-[#EB5E00] rounded-2xl flex items-center justify-center text-3xl text-white mb-4 shadow-lg">
                    <FaGraduationCap />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Training Academy</h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-4 leading-relaxed">
                  Start your tech career with our comprehensive training programs. Hands-on learning with real devices and expert instructors.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Computer Hardware & Software</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Mobile Phone Repair</li>
                  <li className="flex items-center text-sm text-gray-600"><FaCheckCircle className="text-[#EB5E00] mr-2 text-xs" /> Networking & IT Support</li>
                </ul>
                <a href="/training-register" className="inline-flex items-center text-[#0B03AF] font-semibold hover:text-[#EB5E00] transition-colors">
                  Join Academy <FaArrowRight className="ml-2 text-sm" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id='services' className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#0B03AF]/10 text-[#0B03AF] font-semibold rounded-full mb-4">REPAIR SERVICES</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              What <span className="text-[#EB5E00]">We Fix</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive repair solutions for all your devices
            </p>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full mt-6"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <BsCpu />, title: 'Computer & Laptop', desc: 'Hardware, software, and screen repairs', color: 'from-[#0B03AF] to-[#EB5E00]' },
              { icon: <GiProcessor />, title: 'Motherboard Repair', desc: 'Component-level motherboard fixing', color: 'from-[#EB5E00] to-[#0B03AF]' },
              { icon: <FaHdd />, title: 'Data Recovery', desc: 'Recover lost files from damaged drives', color: 'from-[#0B03AF] to-[#EB5E00]' },
              { icon: <BsDisplay />, title: 'Screen Replacement', desc: 'Cracked or broken screen repair', color: 'from-[#EB5E00] to-[#0B03AF]' },
              { icon: <FaBatteryFull />, title: 'Battery Service', desc: 'Battery replacement and diagnostics', color: 'from-[#0B03AF] to-[#EB5E00]' },
              { icon: <FaShieldVirus />, title: 'Virus Removal', desc: 'Malware cleanup and security setup', color: 'from-[#EB5E00] to-[#0B03AF]' }
            ].map((service, idx) => (
              <div key={idx} className="group bg-white rounded-2xl p-8 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 relative overflow-hidden">
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${service.color} opacity-10 rounded-bl-full`}></div>
                <div className="w-16 h-16 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-2xl flex items-center justify-center text-2xl text-white mb-6 group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{service.title}</h3>
                <p className="text-gray-600 mb-4">{service.desc}</p>
                <a href="#contact" className="inline-flex items-center text-[#0B03AF] font-semibold hover:text-[#EB5E00] transition-colors">
                  <span>Request Quote</span>
                  <FaChevronRight className="ml-2 text-sm" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================= */}
      {/* ELECTRONICS SALES SECTION */}
      {/* ============================================= */}
      <section id="electronics-sales" className="py-20 px-4 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#0B03AF]/10 text-[#0B03AF] font-semibold rounded-full mb-4">SHOP WITH CONFIDENCE</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Quality Devices <span className="text-[#EB5E00]">You Can Rely On</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every device is tested and certified before it reaches you
            </p>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full mt-6"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {productCategories.map((category, idx) => (
              <div key={idx} className="group bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                <div className="relative h-52 overflow-hidden">
                  <img 
                    src={category.image} 
                    alt={category.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors"></div>
                  <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center">
                    <span className="text-[#EB5E00] mr-1">{category.icon}</span>
                    <span className="text-sm font-semibold text-gray-800">{category.name}</span>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-gray-600 text-sm mb-3">{category.description}</p>
                  <a href="#contact" className="text-[#0B03AF] font-medium hover:text-[#EB5E00] transition-colors inline-flex items-center text-sm">
                    Inquire Now <FaArrowRight className="ml-1 text-xs" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <div className="inline-flex flex-wrap justify-center gap-6 bg-gray-50 p-6 rounded-2xl">
              <div className="flex items-center"><FaCheckCircle className="text-[#EB5E00] mr-2" /><span className="text-gray-700">100% Tested Devices</span></div>
              <div className="flex items-center"><FaCheckCircle className="text-[#EB5E00] mr-2" /><span className="text-gray-700">30-Day Return Policy</span></div>
              <div className="flex items-center"><FaCheckCircle className="text-[#EB5E00] mr-2" /><span className="text-gray-700">Competitive Pricing</span></div>
              <div className="flex items-center"><FaCheckCircle className="text-[#EB5E00] mr-2" /><span className="text-gray-700">Warranty Included</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================= */}
      {/* TRAINING ACADEMY SECTION */}
      {/* ============================================= */}
      <section id="training" className="py-20 px-4 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#EB5E00]/10 text-[#EB5E00] font-semibold rounded-full mb-4">START YOUR JOURNEY</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Start Your <span className="text-[#0B03AF]">Tech Career With Us</span>
            </h2>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full mt-6"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden shadow-xl">
                  <img src="https://tiimg.tistatic.com/fp/1/007/344/laptop-repairing-services-all-parts-can-repair-troubleshooting-resolving-problems-136.jpg" alt="Hands-on training" className="w-full h-64 object-cover" />
                </div>
                <div className="rounded-2xl overflow-hidden shadow-xl mt-8">
                  <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" alt="Students learning" className="w-full h-64 object-cover" />
                </div>
              </div>
              <div className="absolute -bottom-6 -left-6 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] rounded-xl p-5 shadow-xl">
                <div className="text-white">
                  <div className="text-2xl font-black">Limited Seats!</div>
                  <div className="text-sm opacity-90">Enroll today</div>
                </div>
              </div>
            </div>

            <div>
              <div className="space-y-6">
                <div className="flex items-start space-x-4 p-4 bg-white rounded-xl shadow-md">
                  <div className="w-12 h-12 bg-[#EB5E00]/10 rounded-xl flex items-center justify-center text-[#EB5E00] text-xl"><FaTools /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">Hands-on practical learning</h4>
                    <p className="text-gray-600">Work with real devices and equipment, not just theory. Learn by doing with guidance from expert technicians.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 p-4 bg-white rounded-xl shadow-md">
                  <div className="w-12 h-12 bg-[#0B03AF]/10 rounded-xl flex items-center justify-center text-[#0B03AF] text-xl"><FaLaptop /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">Real device experience</h4>
                    <p className="text-gray-600">Practice on actual devices including laptops, smartphones, and desktop computers to build genuine repair skills.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4 p-4 bg-white rounded-xl shadow-md">
                  <div className="w-12 h-12 bg-[#EB5E00]/10 rounded-xl flex items-center justify-center text-[#EB5E00] text-xl"><FaCertificate /></div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">Certificate upon completion</h4>
                    <p className="text-gray-600">Earn an industry-recognized certification that validates your skills and boosts your career opportunities.</p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <a href="/training-register" className="inline-flex items-center bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  Enroll Now <FaArrowRight className="ml-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================= */}
      {/* WHY CHOOSE US SECTION */}
      {/* ============================================= */}
      <section id="why-us" className="py-20 px-4 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#0B03AF]/10 text-[#0B03AF] font-semibold rounded-full mb-4">OUR ADVANTAGE</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Why <span className="text-[#EB5E00]">Choose Us</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We bring expertise, quality, and integrity to everything we do
            </p>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full mt-6"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {[
              { icon: <FaUsers className="text-3xl" />, title: 'Expert Team', description: 'Certified technicians with over 10 years of combined experience', stat: '10+ Years' },
              { icon: <FaShieldAlt className="text-3xl" />, title: 'Quality Guarantee', description: 'All repairs come with a 90-day warranty on parts and labor', stat: '100% Guaranteed' },
              { icon: <MdSpeed className="text-3xl" />, title: 'Fast Turnaround', description: 'Most repairs completed within 24 hours of drop-off', stat: 'Same Day Service' },
              { icon: <FaHeadset className="text-3xl" />, title: 'Customer Support', description: 'Dedicated support team available 24/7 for assistance', stat: '24/7 Support' }
            ].map((item, idx) => (
              <div key={idx} className="text-center group p-6 rounded-2xl hover:shadow-xl transition-all duration-300">
                <div className="w-24 h-24 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-2xl flex items-center justify-center text-white mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 mb-3 text-sm">{item.description}</p>
                <div className="text-[#EB5E00] font-bold text-sm bg-orange-50 inline-block px-3 py-1 rounded-full">{item.stat}</div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-[#0B03AF] to-[#09029b] rounded-2xl p-12 text-white">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-black mb-2 flex items-center justify-center"><FaSmile className="mr-2 text-[#EB5E00]" /> 5000+</div>
                <div className="text-white/80">Happy Customers</div>
              </div>
              <div>
                <div className="text-4xl font-black mb-2 flex items-center justify-center"><FaTools className="mr-2 text-[#EB5E00]" /> 98%</div>
                <div className="text-white/80">Repair Success Rate</div>
              </div>
              <div>
                <div className="text-4xl font-black mb-2 flex items-center justify-center"><MdDevices className="mr-2 text-[#EB5E00]" /> 15K+</div>
                <div className="text-white/80">Devices Repaired</div>
              </div>
              <div>
                <div className="text-4xl font-black mb-2 flex items-center justify-center"><FaGraduationCap className="mr-2 text-[#EB5E00]" /> 200+</div>
                <div className="text-white/80">Students Trained</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================= */}
      {/* GET SUPPORT SECTION */}
      {/* ============================================= */}
      <section id="contact" className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[#EB5E00]/10 text-[#EB5E00] font-semibold rounded-full mb-4">GET SUPPORT</span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Need <span className="text-[#0B03AF]">Assistance?</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're here to help with all your tech needs
            </p>
            <div className="w-24 h-1 bg-[#EB5E00] mx-auto rounded-full mt-6"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div className="bg-white rounded-2xl p-10 shadow-xl">
              <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                <FaWrench className="text-[#EB5E00] mr-3" />
                Request Support
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-gray-700 font-medium mb-2">Full Name</label>
                  <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 transition-all" placeholder="Enter your name" required />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">Phone Number</label>
                  <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 transition-all" placeholder="Enter your phone number" required />
                </div>
                <div>
                  <label htmlFor="message" className="block text-gray-700 font-medium mb-2">How can we help?</label>
                  <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#0B03AF] focus:ring-2 focus:ring-[#0B03AF]/20 transition-all h-32" placeholder="Describe your issue or inquiry..." required></textarea>
                </div>
                <button type="submit" className="w-full px-8 py-4 bg-gradient-to-r from-[#0B03AF] to-[#09029b] text-white font-bold text-lg rounded-lg hover:shadow-xl transition-all duration-300">Send Message</button>
              </form>
            </div>

            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-10 shadow-xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
                  <FaHeadset className="text-[#EB5E00] mr-3" />
                  Contact Information
                </h3>
                <div className="space-y-6">
                  <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-4 shadow-sm"><FaMapMarkerAlt className="text-[#EB5E00] text-xl" /></div>
                    <div><h4 className="font-bold text-gray-900 mb-1">Location</h4><p className="text-gray-600">Bakaraha, Mogadishu, Somalia</p></div>
                  </div>
                  <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-4 shadow-sm"><FaPhone className="text-[#EB5E00] text-xl" /></div>
                    <div><h4 className="font-bold text-gray-900 mb-1">Phone / WhatsApp</h4><p className="text-gray-600">+252 61 7572028</p><p className="text-gray-500 text-sm">+252 61 2116161</p></div>
                  </div>
                  <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-4 shadow-sm"><FaClock className="text-[#EB5E00] text-xl" /></div>
                    <div><h4 className="font-bold text-gray-900 mb-1">Working Hours</h4><p className="text-gray-600">Saturday - Thursday: 9 AM - 9 PM</p><p className="text-gray-500 text-sm">Friday: Closed</p></div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-[#0B03AF] to-[#09029b] rounded-2xl p-8 text-center text-white">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaWhatsapp className="text-3xl text-[#EB5E00]" />
                </div>
                <h4 className="text-xl font-bold mb-2">Emergency Support</h4>
                <p className="text-white/80 mb-4">Need urgent help? Contact us on WhatsApp</p>
                <a href="https://wa.me/252617572028" target="_blank" rel="noopener noreferrer" className="inline-block bg-[#25D366] text-white px-6 py-3 rounded-full font-bold hover:bg-[#20b858] transition-colors">
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            <div>
              <img src={logoImage} alt="Kifaax Computers & Repairing Logo" className="h-12 w-auto mb-6 brightness-0 invert" />
              <p className="text-gray-400 mb-6">Your trusted partner for computer and electronics repair services and professional training in Mogadishu.</p>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-[#EB5E00] rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors duration-300"><FaFacebook /></a>
                <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-[#EB5E00] rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors duration-300"><FaTiktok /></a>
                <a href="#" className="w-10 h-10 bg-gray-800 hover:bg-[#EB5E00] rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors duration-300"><FaWhatsapp /></a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6">Quick Links</h4>
              <ul className="space-y-3">
                {['Home', 'What We Do', 'Repair Services', 'Electronics Sales', 'Training', 'Why Us', 'Contact'].map((link) => (
                  <li key={link}><a href={`#${link.toLowerCase().replace(/\s+/g, '-')}`} className="text-gray-400 hover:text-[#EB5E00] transition-colors duration-300">{link}</a></li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6">Our Services</h4>
              <ul className="space-y-3">
                {['Computer Repairs', 'Laptop Servicing', 'Data Recovery', 'Screen Replacement', 'Virus Removal', 'Training Academy', 'Device Sales'].map((service) => (
                  <li key={service}><a href="#repair-services" className="text-gray-400 hover:text-[#EB5E00] transition-colors duration-300">{service}</a></li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6">Contact Info</h4>
              <ul className="space-y-4">
                <li className="flex items-start"><FaMapMarkerAlt className="mt-1 mr-3 text-[#EB5E00]" /><span className="text-gray-400">Bakaraha, Mogadishu, Somalia</span></li>
                <li className="flex items-center"><FaPhone className="mr-3 text-[#EB5E00]" /><span className="text-gray-400">+252 61 7572028</span></li>
                <li className="flex items-center"><FaWhatsapp className="mr-3 text-[#EB5E00]" /><span className="text-gray-400">+252 61 2116161</span></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-800 text-center">
            <p className="text-gray-500">&copy; {new Date().getFullYear()} Kifaax Computers & Repairing. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;

// Join Academy
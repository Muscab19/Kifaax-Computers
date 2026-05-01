import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { APIClient } from "../helpers/api_helper";
import { SingIn } from "../helpers/url_helper"; 
import { useAuth } from '../context/AuthContext';
import { FaEnvelope, FaLock, FaSignInAlt, FaArrowLeft, FaUserGraduate } from 'react-icons/fa';
import { BsShieldLock, BsLaptop } from 'react-icons/bs';

function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const navigate = useNavigate();
  const { login, user, logout } = useAuth();

  // Brand colors
  const brandBlue = '#0B03AF';
  const brandOrange = '#EB5E00';

  // Clear localStorage and logout when signin page is loaded
  useEffect(() => {
    console.log('SignIn page loaded - clearing authentication data');
    
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Call logout from AuthContext if user exists
    if (user) {
      logout();
    }
    
    setInitialCheckDone(true);
  }, []);

  // Only check and redirect if user is already logged in (via context)
  useEffect(() => {
    // If user is somehow still logged in after clearing, redirect
    if (user && initialCheckDone) {
      console.log('User still found after clearing?', user);
      redirectBasedOnRole(user.role);
    }
  }, [user, initialCheckDone, navigate]);

  const redirectBasedOnRole = (role) => {
    const routes = {
      superadmin: '/dashboard',
      admin: '/adminDashboard',
    };
    navigate(routes[role] || '/');
  };

  const validateInputs = () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateInputs()) return;
    
    setError('');
    setLoading(true);

    try {
      const data = await APIClient({
        Uri: SingIn,
        Method: "POST",
        data: { email: email.trim(), password }
      });

      if (!data.success) throw new Error(data.msg || 'Login failed');

      const userData = {
        name: data.name,
        role: data.role,
        email: email.trim(),
        id: data.id || null
      };

      // Use the login function from AuthContext
      login(userData, data.token);
      
      toast.success('Login successful!');
      
    } catch (error) {
      const errorMsg = getErrorMessage(error.message);
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getErrorMessage = (msg) => {
    const lowerMsg = msg.toLowerCase();
    if (lowerMsg.includes('network') || lowerMsg.includes('failed to fetch')) {
      return 'Network error. Please check your connection.';
    }
    if (lowerMsg.includes('credentials')) {
      return 'Invalid email or password. Please try again.';
    }
    return msg || 'Login failed. Please check your credentials.';
  };

  // Don't render anything until initial check is done
  if (!initialCheckDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B03AF]"></div>
      </div>
    );
  }

  const ErrorDisplay = () => error ? (
    <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r">
      <div className="flex items-center">
        <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        <span className="font-medium">{error}</span>
      </div>
    </div>
  ) : null;

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center">
      <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Signing in...
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center p-4">
      {/* Back to Home Button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 flex items-center text-gray-600 hover:text-[#0B03AF] transition-all duration-300 group"
      >
        <FaArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home</span>
      </button>

      <div className="w-full max-w-md">
        {/* Logo Area */}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-[#0B03AF]/10 to-[#EB5E00]/10 rounded-full mb-4">
            <BsLaptop className="text-4xl text-[#0B03AF]" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Kifaax Computers</h1>
          <p className="text-gray-500 mt-2">Welcome back! Please sign in to your account</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <ErrorDisplay />
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaEnvelope className="text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent outline-none transition duration-200 disabled:opacity-50 bg-gray-50"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>
              
              {/* Password Field */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaLock className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent outline-none transition duration-200 disabled:opacity-50 bg-gray-50"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`
                  w-full px-4 py-3 rounded-lg font-semibold text-white 
                  transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0B03AF]
                  disabled:transform-none disabled:hover:scale-100
                  flex items-center justify-center
                  ${loading ? 'bg-gray-400' : 'bg-gradient-to-r from-[#0B03AF] to-[#09029b] hover:shadow-lg'}
                `}
              >
                {loading ? <LoadingSpinner /> : (
                  <>
                    <FaSignInAlt className="mr-2" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">New to Kifaax Computers?</span>
              </div>
            </div>

            {/* Sign Up Link */}
            <div className="text-center">
              <a 
                href="/signUp" 
                className="inline-flex items-center justify-center w-full px-4 py-3 border-2 border-[#EB5E00] text-[#EB5E00] hover:bg-[#EB5E00] hover:text-white rounded-lg font-semibold transition-all duration-300 group"
                onClick={(e) => loading && e.preventDefault()}
              >
                Create New Account
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Kifaax Computers & Repairing. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
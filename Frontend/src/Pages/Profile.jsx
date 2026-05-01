import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  FaUser, FaEnvelope, FaLock, FaSave, FaEdit,
  FaCamera, FaArrowLeft, FaShieldAlt, FaCalendarAlt,
  FaCheckCircle, FaTimesCircle, FaKey, FaUserCircle,
  FaEye, FaEyeSlash, FaTrash, FaChartLine, FaClock,
  FaMobileAlt, FaLaptop, FaTools, FaStar
} from 'react-icons/fa';
import { MdSecurity, MdVerified } from 'react-icons/md';
import { BsShieldCheck, BsShieldFillCheck } from 'react-icons/bs';
import { GiProcessor } from 'react-icons/gi';
import logo from "../assets/landskape.png";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [updating, setUpdating] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const navigate = useNavigate();

  // Brand colors
  const brandBlue = '#0B03AF';
  const brandOrange = '#EB5E00';

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://68.183.31.91:3000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUser(response.data.user);
        setFormData({
          name: response.data.user.name,
          email: response.data.user.email
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
      if (error.response?.status === 401) {
        navigate('/signin');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        'http://68.183.31.91:3000/api/profile',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success('Profile updated successfully');
        setUser(prev => ({
          ...prev,
          name: formData.name,
          email: formData.email
        }));
        setEditMode(false);
        
        // Update localStorage name if changed
        localStorage.setItem('name', formData.name);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.msg || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setUpdating(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        'http://68.183.31.91:3000/api/profile/password',
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success('Password changed successfully');
        setChangePassword(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.msg || 'Failed to change password');
    } finally {
      setUpdating(false);
    }
  };

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.match(/image.*/)) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', file);
    setUploadingPicture(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://68.183.31.91:3000/api/profile/picture',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.success('Profile picture updated');
        setUser(prev => ({
          ...prev,
          profilePicture: response.data.profilePicture
        }));
      }
    } catch (error) {
      console.error('Error uploading picture:', error);
      toast.error(error.response?.data?.msg || 'Failed to upload picture');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleRemovePicture = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) return;

    setUploadingPicture(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete('http://68.183.31.91:3000/api/profile/picture', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Profile picture removed');
        setUser(prev => ({
          ...prev,
          profilePicture: null
        }));
      }
    } catch (error) {
      console.error('Error removing picture:', error);
      toast.error(error.response?.data?.msg || 'Failed to remove picture');
    } finally {
      setUploadingPicture(false);
    }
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

  const getRoleBadgeColor = (role) => {
    switch(role) {
      case 'superadmin':
        return 'bg-orange-100 text-[#EB5E00] border-orange-200';
      case 'admin':
        return 'bg-blue-100 text-[#0B03AF] border-blue-200';
      default:
        return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'superadmin':
        return <BsShieldFillCheck className="text-[#EB5E00]" />;
      case 'admin':
        return <MdSecurity className="text-[#0B03AF]" />;
      default:
        return <FaUser className="text-green-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#0B03AF] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
          <p className="text-gray-600 mb-4">No user data available</p>
          <button
            onClick={() => navigate('/signin')}
            className="px-6 py-3 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white rounded-xl hover:shadow-lg transition-all"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <ToastContainer position="top-center" autoClose={3000} />
      
      {/* Header - Light with Orange accent */}
      <header className="bg-white shadow-md sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <img src={logo} alt="Kifaax Computers & Repairing" className="h-12 w-auto" />
              <span className="ml-3 text-lg font-bold text-gray-800 hidden sm:inline">Kifaax<span className="text-[#EB5E00]">Profile</span></span>
            </div>            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white hover:shadow-lg py-2 px-5 rounded-xl transition-all font-medium"
              >
                <FaArrowLeft className="mr-2" />
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header - Redesigned Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8 relative overflow-hidden">
          {/* Decorative background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#0B03AF]/5 to-[#EB5E00]/5 rounded-full blur-3xl -z-0"></div>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
            {/* Profile Picture */}
            <div className="relative group">
              <div className="w-36 h-36 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-xl">
                {user.profilePicture ? (
                  <img 
                    src={`http://68.183.31.91:3000${user.profilePicture}`} 
                    alt={user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="text-5xl font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                )}
              </div>
              
              {/* Upload Button */}
              <label className={`absolute bottom-0 right-0 bg-[#EB5E00] text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-[#d45200] transition-all ${uploadingPicture ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {uploadingPicture ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <FaCamera />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureUpload}
                  className="hidden"
                  disabled={uploadingPicture}
                />
              </label>

              {/* Remove Picture Button */}
              {user.profilePicture && !uploadingPicture && (
                <button
                  onClick={handleRemovePicture}
                  className="absolute -bottom-0 -right-0 bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                  style={{ transform: 'translate(50%, 50%)' }}
                  title="Remove picture"
                >
                  <FaTrash size={12} />
                </button>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name}
                </h1>
                <span className={`px-3 py-1 inline-flex items-center text-sm font-semibold rounded-full border ${getRoleBadgeColor(user.role)}`}>
                  {getRoleIcon(user.role)}
                  <span className="ml-1 capitalize">{user.role}</span>
                </span>
              </div>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-4">
                <span className={`px-3 py-1 inline-flex items-center text-sm font-semibold rounded-full ${
                  user.isActive !== false 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {user.isActive !== false ? (
                    <>
                      <FaCheckCircle className="mr-1 text-green-500" />
                      Active Account
                    </>
                  ) : (
                    <>
                      <FaTimesCircle className="mr-1 text-gray-500" />
                      Inactive
                    </>
                  )}
                </span>
                
                <span className="px-3 py-1 inline-flex items-center text-sm font-semibold rounded-full bg-gray-100 text-gray-600">
                  <MdVerified className="mr-1 text-[#0B03AF]" />
                  Verified Member
                </span>
              </div>

              <div className="space-y-2 text-gray-600">
                <div className="flex items-center justify-center md:justify-start">
                  <div className="w-8 h-8 bg-[#0B03AF]/10 rounded-lg flex items-center justify-center mr-3">
                    <FaEnvelope className="text-[#0B03AF]" />
                  </div>
                  {user.email}
                </div>
                <div className="flex items-center justify-center md:justify-start">
                  <div className="w-8 h-8 bg-[#0B03AF]/10 rounded-lg flex items-center justify-center mr-3">
                    <FaCalendarAlt className="text-[#EB5E00]" />
                  </div>
                  Joined {new Date(user.createdAt).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric',
                    day: 'numeric'
                  })}
                </div>
              </div>
            </div>

            {/* Edit Button */}
            {!editMode && !changePassword && (
              <button
                onClick={() => setEditMode(true)}
                className="px-6 py-3 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white rounded-xl hover:shadow-lg transition-all flex items-center font-medium"
              >
                <FaEdit className="mr-2" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Profile Information Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center pb-3 border-b border-gray-100">
              <div className="w-10 h-10 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-xl flex items-center justify-center mr-3">
                <FaUser className="text-white" />
              </div>
              Personal Information
            </h2>

            {editMode ? (
              <form onSubmit={handleProfileUpdate}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent transition-all"
                      required
                    />
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={updating}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center font-medium"
                    >
                      {updating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <FaSave className="mr-2" />
                          Save Changes
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditMode(false);
                        setFormData({
                          name: user.name,
                          email: user.email
                        });
                      }}
                      className="px-4 py-3 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Full Name</span>
                  <span className="font-semibold text-gray-900">{user.name}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Email Address</span>
                  <span className="font-semibold text-gray-900">{user.email}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">User ID</span>
                  <span className="font-mono text-sm text-gray-500">{user.id?.slice(0, 8)}...</span>
                </div>
              </div>
            )}
          </div>

          {/* Security Section - Redesigned */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center pb-3 border-b border-gray-100">
              <div className="w-10 h-10 bg-gradient-to-br from-[#EB5E00] to-[#0B03AF] rounded-xl flex items-center justify-center mr-3">
                <FaKey className="text-white" />
              </div>
              Security Settings
            </h2>

            {changePassword ? (
              <form onSubmit={handlePasswordUpdate}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.current ? 'text' : 'password'}
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent pr-12 transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('current')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.new ? 'text' : 'password'}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent pr-12 transition-all"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords.confirm ? 'text' : 'password'}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0B03AF] focus:border-transparent pr-12 transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  {passwordData.newPassword && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-xl">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-gray-500">Password strength:</span>
                        <span className="text-xs font-medium">
                          {passwordData.newPassword.length < 6 ? 'Too Short' : 
                           passwordData.newPassword.length < 8 ? 'Fair' : 
                           passwordData.newPassword.length < 10 ? 'Good' : 'Strong'}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            passwordData.newPassword.length < 6 ? 'bg-red-500' :
                            passwordData.newPassword.length < 8 ? 'bg-yellow-500' :
                            passwordData.newPassword.length < 10 ? 'bg-blue-500' : 'bg-green-500'
                          }`} 
                          style={{ width: `${Math.min((passwordData.newPassword.length / 12) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={updating}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-[#0B03AF] to-[#EB5E00] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center font-medium"
                    >
                      {updating ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Updating...
                        </>
                      ) : (
                        <>
                          <FaSave className="mr-2" />
                          Update Password
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChangePassword(false);
                        setPasswordData({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: ''
                        });
                      }}
                      className="px-4 py-3 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-all font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <button
                  onClick={() => setChangePassword(true)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#0B03AF]/10 to-[#EB5E00]/10 text-[#0B03AF] rounded-xl hover:from-[#0B03AF]/20 hover:to-[#EB5E00]/20 transition-all flex items-center justify-center font-medium"
                >
                  <FaLock className="mr-2" />
                  Change Password
                </button>

                <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <BsShieldCheck className="mr-2 text-[#EB5E00] text-lg" />
                    Account Security Status
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-500" size={12} />
                      Password protection enabled
                    </li>
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-500" size={12} />
                      Account active and secure
                    </li>
                    <li className="flex items-center">
                      <FaCheckCircle className="mr-2 text-green-500" size={12} />
                      2FA available
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Activity Summary - Redesigned with icons */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center pb-3 border-b border-gray-100">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0B03AF] to-[#EB5E00] rounded-xl flex items-center justify-center mr-3">
              <FaChartLine className="text-white" />
            </div>
            Account Activity
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-xl text-center border border-blue-100">
              <div className="w-12 h-12 bg-[#0B03AF]/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FaTools className="text-[#0B03AF] text-xl" />
              </div>
              <div className="text-2xl font-bold text-gray-900">0</div>
              <div className="text-sm text-gray-500">Repairs Completed</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-orange-50 to-white rounded-xl text-center border border-orange-100">
              <div className="w-12 h-12 bg-[#EB5E00]/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FaStar className="text-[#EB5E00] text-xl" />
              </div>
              <div className="text-2xl font-bold text-gray-900">0</div>
              <div className="text-sm text-gray-500">Reviews Given</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-green-50 to-white rounded-xl text-center border border-green-100">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FaEnvelope className="text-green-600 text-xl" />
              </div>
              <div className="text-2xl font-bold text-gray-900">0</div>
              <div className="text-sm text-gray-500">Support Tickets</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-50 to-white rounded-xl text-center border border-purple-100">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FaClock className="text-purple-600 text-xl" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {user.createdAt ? Math.floor((new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) : '-'}
              </div>
              <div className="text-sm text-gray-500">Days Active</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
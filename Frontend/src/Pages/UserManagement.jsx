import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  FaUsers, FaUserCog, FaUserShield, FaUserTie, 
  FaUser, FaTrash, FaEdit, FaCheck, FaTimes,
  FaSearch, FaFilter, FaSort, FaSortUp, FaSortDown,
  FaExclamationTriangle, FaShieldAlt, FaUserPlus,
  FaEnvelope, FaCalendarAlt, FaToggleOn, FaToggleOff,
  FaArrowLeft
} from 'react-icons/fa';
import { MdSecurity, MdAdminPanelSettings } from 'react-icons/md';
import { BsShieldLock, BsShieldCheck } from 'react-icons/bs';
import logo from "../assets/landskape.png";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://68.183.31.91:3000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setUsers(response.data.users);
        setFilteredUsers(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => 
        statusFilter === 'active' ? user.isActive !== false : user.isActive === false
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    setFilteredUsers(filtered);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="ml-1 text-gray-400" />;
    return sortConfig.direction === 'asc' ? 
      <FaSortUp className="ml-1 text-[#1E00F8]" /> : 
      <FaSortDown className="ml-1 text-[#1E00F8]" />;
  };

  const handleRoleUpdate = async (userId, newRole) => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://68.183.31.91:3000/api/admin/users/${userId}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success(`Role updated to ${newRole}`);
        fetchUsers(); // Refresh the list
        setShowRoleModal(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error(error.response?.data?.msg || 'Failed to update role');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://68.183.31.91:3000/api/admin/users/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success('User deleted successfully');
        fetchUsers(); // Refresh the list
        setShowDeleteModal(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.msg || 'Failed to delete user');
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://68.183.31.91:3000/api/admin/users/${userId}/status`,
        { isActive: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'}`);
        fetchUsers(); // Refresh the list
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error(error.response?.data?.msg || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'superadmin':
        return <FaUserShield className="text-red-500" />;
      case 'admin':
        return <FaUserTie className="text-[#1E00F8]" />;
      default:
        return <FaUser className="text-green-500" />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch(role) {
      case 'superadmin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'admin':
        return 'bg-[#1E00F8]/10 text-[#1E00F8] border-[#1E00F8]/20';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#1E00F8] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer position="top-center" autoClose={3000} />
      
      {/* Header */}
      <header className="bg-[#1E00F8] shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <img src={logo} alt="WAAYA ARAG Electronics" className="h-12" />
            </div>            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center bg-white text-[#1E00F8] hover:bg-gray-100 py-2 px-4 rounded-md shadow-lg transition-all font-medium"
              >
                <FaArrowLeft className="mr-2" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FaUsers className="mr-3 text-[#1E00F8]" />
            User Management
          </h1>
          <p className="text-gray-600 mt-2">
            Manage users, roles, and permissions across the system
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E00F8] focus:border-transparent"
              />
            </div>

            {/* Role Filter */}
            <div className="relative">
              <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E00F8] focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Roles</option>
                <option value="superadmin">Superadmin</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="relative">
              <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E00F8] focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Stats */}
            <div className="bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between">
              <span className="text-gray-600">Total Users:</span>
              <span className="font-bold text-[#1E00F8]">{filteredUsers.length}</span>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('name')}>
                    <div className="flex items-center">
                      User
                      {getSortIcon('name')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('role')}>
                    <div className="flex items-center">
                      Role
                      {getSortIcon('role')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('createdAt')}>
                    <div className="flex items-center">
                      Joined
                      {getSortIcon('createdAt')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-[#1E00F8]/10 rounded-full flex items-center justify-center">
                          <span className="text-[#1E00F8] font-medium">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600">
                        <FaEnvelope className="mr-2 text-gray-400" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex items-center text-xs leading-5 font-semibold rounded-full border ${getRoleBadgeColor(user.role)}`}>
                        {getRoleIcon(user.role)}
                        <span className="ml-1 capitalize">{user.role}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex items-center text-xs leading-5 font-semibold rounded-full ${
                        user.isActive !== false 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.isActive !== false ? (
                          <>
                            <FaCheck className="mr-1 text-green-500" size={10} />
                            Active
                          </>
                        ) : (
                          <>
                            <FaTimes className="mr-1 text-gray-500" size={10} />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <div className="flex items-center">
                        <FaCalendarAlt className="mr-2 text-gray-400" />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {/* Toggle Status Button */}
                        <button
                          onClick={() => handleToggleStatus(user._id, user.isActive !== false)}
                          disabled={updating || user.role === 'superadmin'}
                          className={`p-2 rounded-lg transition-colors ${
                            user.isActive !== false
                              ? 'text-green-600 hover:bg-green-50'
                              : 'text-gray-600 hover:bg-gray-50'
                          } ${user.role === 'superadmin' ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title={user.isActive !== false ? 'Deactivate' : 'Activate'}
                        >
                          {user.isActive !== false ? <FaToggleOn size={20} /> : <FaToggleOff size={20} />}
                        </button>

                        {/* Change Role Button */}
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowRoleModal(true);
                          }}
                          disabled={user.role === 'superadmin'}
                          className={`p-2 text-[#1E00F8] hover:bg-[#1E00F8]/10 rounded-lg transition-colors ${
                            user.role === 'superadmin' ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          title="Change Role"
                        >
                          <FaUserCog size={18} />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDeleteModal(true);
                          }}
                          disabled={user.role === 'superadmin'}
                          className={`p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors ${
                            user.role === 'superadmin' ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                          title="Delete User"
                        >
                          <FaTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <FaUsers className="mx-auto text-gray-300 text-5xl mb-4" />
              <p className="text-gray-500">No users found</p>
            </div>
          )}
        </div>

        {/* Role Change Modal */}
        {showRoleModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <FaUserCog className="mr-2 text-[#1E00F8]" />
                Change User Role
              </h3>
              
              <div className="mb-6">
                <p className="text-gray-600 mb-2">User: <span className="font-medium">{selectedUser.name}</span></p>
                <p className="text-gray-600 mb-4">Email: <span className="font-medium">{selectedUser.email}</span></p>
                
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select New Role
                </label>
                <div className="space-y-2">
                  {['user', 'admin', 'superadmin'].map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleUpdate(selectedUser._id, role)}
                      disabled={updating}
                      className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                        selectedUser.role === role
                          ? 'bg-[#1E00F8] text-white border-[#1E00F8]'
                          : 'hover:bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center">
                        {role === 'superadmin' && <FaUserShield className="mr-2" />}
                        {role === 'admin' && <FaUserTie className="mr-2" />}
                        {role === 'user' && <FaUser className="mr-2" />}
                        <span className="capitalize">{role}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <div className="flex items-center justify-center mb-4 text-red-500">
                <FaExclamationTriangle className="text-5xl" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Delete User
              </h3>
              
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to delete <span className="font-medium">{selectedUser.name}</span>? 
                This action cannot be undone.
              </p>

              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteUser(selectedUser._id)}
                  disabled={updating}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {updating ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
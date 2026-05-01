import React, { useState, useEffect, useMemo } from 'react';
import { APIClient } from "../helpers/api_helper";
import { TechnicianPerformancePage } from "../helpers/url_helper";
import {
  FiChevronLeft,
  FiChevronRight,
  FiBarChart2,
  FiCalendar,
  FiDollarSign,
  FiUser,
  FiTool,
  FiEye,
  FiSearch,
  FiTrendingUp,
  FiTrendingDown,
  FiChevronDown,
  FiChevronUp,
  FiHash,
  FiEdit,
  FiCheck
} from 'react-icons/fi';
import {
  FaPhone,
  FaToolbox,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaUsers,
  FaSave,
  FaPercentage
} from 'react-icons/fa';

const TechnicianPerformance = () => {
  const [technicianData, setTechnicianData] = useState([]);
  const [repairCategories, setRepairCategories] = useState([]);
  const [repairIndividualCommissions, setRepairIndividualCommissions] = useState({});
  const [technicianCommissions, setTechnicianCommissions] = useState({}); // New state for technician-level commissions
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [activeTab, setActiveTab] = useState('categories');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'totalRevenue', direction: 'desc' });
  const [expandedCategories, setExpandedCategories] = useState({});
  const [editingCommission, setEditingCommission] = useState(null);
  const [newCommissionRate, setNewCommissionRate] = useState('');
  const [editingTechCommission, setEditingTechCommission] = useState(null); // New state for editing technician commission
  const [newTechCommissionRate, setNewTechCommissionRate] = useState(''); // New state for new technician commission rate

  // Format month for display
  const formatMonth = (date) => {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  // Navigate months
  const changeMonth = (direction) => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setCurrentMonth(newMonth);
  };

  // Fetch service budget data
  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        setLoading(true);
        const response = await APIClient({
          Uri: TechnicianPerformancePage,
          Method: "POST",
          data: {}
        });
        console.log("API Response:", response);
        
        // Handle different response structures
        let data = [];
        
        if (Array.isArray(response)) {
          data = response;
        } else if (response && Array.isArray(response.data)) {
          data = response.data;
        } else if (response && response.repairs && Array.isArray(response.repairs)) {
          data = response.repairs;
        } else {
          console.warn('Unexpected response structure:', response);
          data = [];
        }
        
        if (data.length > 0) {
          processRepairData(data);
        } else {
          setRepairCategories([]);
          setTechnicianData([]);
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching service data:", error);
        setLoading(false);
      }
    };

    fetchServiceData();
  }, []);

  // Process repair data into categories
  const processRepairData = (data) => {
    const categoriesMap = {};
    const technicianStats = {};
    const individualCommissions = {};
    const techCommissions = {}; // Initialize technician commissions

    data.forEach((entry, index) => {
      const techName = entry.technician || 'Unassigned';
      const issue = entry.issue || 'Unspecified Issue';
      const categoryKey = `${techName}||${issue}`;
      const repairId = entry._id || `repair-${index}`;
      
      // Initialize technician stats
      if (!technicianStats[techName]) {
        technicianStats[techName] = {
          name: techName,
          totalRepairs: 0,
          totalRevenue: 0,
          uniqueIssues: new Set(),
          repairs: []
        };
        
        // Set default technician commission rate (can be edited later)
        techCommissions[techName] = {
          rate: 10, // Default 10%
          totalCommission: 0
        };
      }

      // Initialize category if it doesn't exist
      if (!categoriesMap[categoryKey]) {
        categoriesMap[categoryKey] = {
          id: categoryKey,
          technician: techName,
          issue: issue,
          repairs: [],
          totalRepairs: 0,
          totalRevenue: 0,
          totalCommission: 0,
          avgRepairValue: 0
        };
      }

      // Calculate total value (service fee only, no profit)
      const serviceFee = parseFloat(entry.serviceFee) || 0;
      const totalValue = serviceFee;
      
      // Default commission rate (will be overridden by technician commission if set)
      const defaultCommissionRate = techCommissions[techName]?.rate || 10;
      const commission = totalValue * (defaultCommissionRate / 100);

      const repairEntry = {
        ...entry,
        id: repairId,
        date: entry.date || entry.createdAt || new Date().toISOString(),
        customerName: entry.name || entry.customer || 'Unknown Customer',
        deviceModel: entry.model || 'Unknown Device',
        contact: entry.contact || 'N/A',
        serviceFee: serviceFee,
        totalValue: totalValue,
        commissionRate: defaultCommissionRate,
        commission: commission
      };

      // Store individual commission rate
      individualCommissions[repairId] = {
        rate: defaultCommissionRate,
        commission: commission
      };

      // Add to category
      categoriesMap[categoryKey].repairs.push(repairEntry);
      categoriesMap[categoryKey].totalRepairs += 1;
      categoriesMap[categoryKey].totalRevenue += repairEntry.totalValue;
      categoriesMap[categoryKey].totalCommission += repairEntry.commission;

      // Add to technician stats
      technicianStats[techName].totalRepairs += 1;
      technicianStats[techName].totalRevenue += repairEntry.totalValue;
      technicianStats[techName].uniqueIssues.add(issue);
      technicianStats[techName].repairs.push(repairEntry);
      
      // Update technician total commission
      techCommissions[techName].totalCommission = (techCommissions[techName].totalCommission || 0) + commission;
    });

    // Convert maps to arrays and calculate averages
    const categoriesArray = Object.values(categoriesMap).map(category => ({
      ...category,
      avgRepairValue: category.totalRepairs > 0 ? category.totalRevenue / category.totalRepairs : 0,
      avgCommission: category.totalRepairs > 0 ? category.totalCommission / category.totalRepairs : 0
    }));

    const techniciansArray = Object.values(technicianStats).map(tech => ({
      ...tech,
      uniqueIssueCount: tech.uniqueIssues.size,
      avgRevenuePerRepair: tech.totalRepairs > 0 ? tech.totalRevenue / tech.totalRepairs : 0
    }));

    // Sort categories by total revenue descending
    categoriesArray.sort((a, b) => b.totalRevenue - a.totalRevenue);
    techniciansArray.sort((a, b) => b.totalRevenue - a.totalRevenue);

    setRepairCategories(categoriesArray);
    setTechnicianData(techniciansArray);
    setRepairIndividualCommissions(individualCommissions);
    setTechnicianCommissions(techCommissions);
  };

  // Update technician commission
  const handleTechnicianCommissionChange = (techName, rate) => {
    const newRate = parseInt(rate);
    
    // Update technician commission
    setTechnicianCommissions(prev => ({
      ...prev,
      [techName]: {
        ...prev[techName],
        rate: newRate
      }
    }));

    // Update all repairs for this technician with the new commission rate
    const updatedCategories = repairCategories.map(category => {
      if (category.technician === techName) {
        // Update each repair in this technician's categories
        const updatedRepairs = category.repairs.map(repair => {
          const newCommission = repair.totalValue * (newRate / 100);
          
          // Update individual commission record
          setRepairIndividualCommissions(prev => ({
            ...prev,
            [repair.id]: {
              rate: newRate,
              commission: newCommission
            }
          }));

          return {
            ...repair,
            commissionRate: newRate,
            commission: newCommission
          };
        });

        // Recalculate category totals
        const newTotalCommission = updatedRepairs.reduce((sum, repair) => sum + repair.commission, 0);

        return {
          ...category,
          repairs: updatedRepairs,
          totalCommission: newTotalCommission,
          avgCommission: updatedRepairs.length > 0 ? newTotalCommission / updatedRepairs.length : 0
        };
      }
      return category;
    });

    // Update technician total commission
    setTechnicianCommissions(prev => {
      const techTotalCommission = updatedCategories
        .filter(cat => cat.technician === techName)
        .reduce((sum, cat) => sum + cat.totalCommission, 0);
      
      return {
        ...prev,
        [techName]: {
          ...prev[techName],
          totalCommission: techTotalCommission
        }
      };
    });

    setRepairCategories(updatedCategories);
    
    // If this technician's category is selected, update that too
    if (selectedCategory && selectedCategory.technician === techName) {
      const updatedSelectedCategory = updatedCategories.find(cat => cat.id === selectedCategory.id);
      if (updatedSelectedCategory) {
        setSelectedCategory(updatedSelectedCategory);
      }
    }
  };

  // Start editing technician commission
  const startEditingTechCommission = (techName, currentRate) => {
    setEditingTechCommission(techName);
    setNewTechCommissionRate(currentRate.toString());
  };

  // Save technician commission change
  const saveTechCommissionChange = (techName) => {
    if (newTechCommissionRate && !isNaN(parseInt(newTechCommissionRate))) {
      const rate = parseInt(newTechCommissionRate);
      if (rate >= 1 && rate <= 30) {
        handleTechnicianCommissionChange(techName, rate);
      }
    }
    setEditingTechCommission(null);
    setNewTechCommissionRate('');
  };

  // Update individual repair commission (keeping existing functionality)
  const handleIndividualCommissionChange = (repairId, rate) => {
    const newRate = parseInt(rate);
    const updatedCommissions = { ...repairIndividualCommissions };
    
    // Update the individual repair commission
    if (updatedCommissions[repairId]) {
      // Find the repair in categories to get its total value
      let repairValue = 0;
      let technicianName = '';
      repairCategories.forEach(category => {
        const repair = category.repairs.find(r => r.id === repairId);
        if (repair) {
          repairValue = repair.totalValue;
          technicianName = category.technician;
        }
      });
      
      updatedCommissions[repairId] = {
        rate: newRate,
        commission: repairValue * (newRate / 100)
      };
    }
    
    setRepairIndividualCommissions(updatedCommissions);
    
    // Update the category total commission
    const updatedCategories = repairCategories.map(category => {
      const categoryRepairs = category.repairs.map(repair => {
        if (repair.id === repairId) {
          return {
            ...repair,
            commissionRate: newRate,
            commission: updatedCommissions[repairId]?.commission || 0
          };
        }
        return repair;
      });
      
      const newTotalCommission = categoryRepairs.reduce((sum, repair) => {
        return sum + (repairIndividualCommissions[repair.id]?.commission || repair.commission);
      }, 0);
      
      return {
        ...category,
        repairs: categoryRepairs,
        totalCommission: newTotalCommission,
        avgCommission: categoryRepairs.length > 0 ? newTotalCommission / categoryRepairs.length : 0
      };
    });
    
    setRepairCategories(updatedCategories);
    
    // Update technician total commission
    updatedCategories.forEach(category => {
      const techName = category.technician;
      const techTotalCommission = updatedCategories
        .filter(cat => cat.technician === techName)
        .reduce((sum, cat) => sum + cat.totalCommission, 0);
      
      setTechnicianCommissions(prev => ({
        ...prev,
        [techName]: {
          ...prev[techName],
          totalCommission: techTotalCommission
        }
      }));
    });
    
    // If this repair is in the selected category, update that too
    if (selectedCategory && selectedCategory.repairs.some(r => r.id === repairId)) {
      const updatedSelectedCategory = updatedCategories.find(cat => cat.id === selectedCategory.id);
      if (updatedSelectedCategory) {
        setSelectedCategory(updatedSelectedCategory);
      }
    }
  };

  // Start editing commission
  const startEditingCommission = (repairId, currentRate) => {
    setEditingCommission(repairId);
    setNewCommissionRate(currentRate.toString());
  };

  // Save commission change
  const saveCommissionChange = (repairId) => {
    if (newCommissionRate && !isNaN(parseInt(newCommissionRate))) {
      handleIndividualCommissionChange(repairId, parseInt(newCommissionRate));
    }
    setEditingCommission(null);
    setNewCommissionRate('');
  };

  // View category details
  const viewCategoryDetails = (category) => {
    setSelectedCategory(category);
    setActiveTab('details');
  };

  // Toggle category expansion
  const toggleCategoryExpansion = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  // Sort categories
  const sortedCategories = useMemo(() => {
    const sortableCategories = [...repairCategories];
    
    sortableCategories.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sortableCategories;
  }, [repairCategories, sortConfig]);

  // Filter categories based on search
  const filteredCategories = sortedCategories.filter(category =>
    category.technician.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.issue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get current month's data
  const getCurrentMonthData = () => {
    const month = currentMonth.getMonth();
    const year = currentMonth.getFullYear();
    
    const monthCategories = repairCategories.filter(category => {
      return category.repairs.some(repair => {
        const repairDate = new Date(repair.date);
        return repairDate.getMonth() === month && repairDate.getFullYear() === year;
      });
    });

    const totalRepairs = monthCategories.reduce((sum, cat) => sum + cat.totalRepairs, 0);
    const totalRevenue = monthCategories.reduce((sum, cat) => sum + cat.totalRevenue, 0);
    const totalCommission = monthCategories.reduce((sum, cat) => sum + cat.totalCommission, 0);

    return { totalRepairs, totalRevenue, totalCommission };
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400 ml-1" />;
    return sortConfig.direction === 'asc' 
      ? <FaSortUp className="text-[#1D00F7] ml-1" /> 
      : <FaSortDown className="text-[#1D00F7] ml-1" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1D00F7] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading performance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#1D00F7] rounded-lg">
                <FiTool className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Repair Performance Analytics</h1>
                <p className="text-gray-600">Categorized by issue and technician</p>
              </div>
            </div>
            
            {activeTab === 'details' && (
              <button
                onClick={() => setActiveTab('categories')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
              >
                <FiChevronLeft /> Back to Categories
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 bg-gray-100 rounded-lg p-1 mb-8">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-6 py-3 rounded-md flex items-center gap-2 transition-colors ${
                activeTab === 'categories' 
                  ? 'bg-white shadow text-[#1D00F7]' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiBarChart2 /> Issue Categories
            </button>
            <button
              onClick={() => setActiveTab('technicians')}
              className={`px-6 py-3 rounded-md flex items-center gap-2 transition-colors ${
                activeTab === 'technicians' 
                  ? 'bg-white shadow text-[#1D00F7]' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaUsers /> Technician Summary
            </button>
          </div>
        </div>

        {/* Issue Categories Tab */}
        {activeTab === 'categories' && (
          <>
            {/* Month Navigation and Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <div className="flex items-center mb-4 md:mb-0">
                  <FiCalendar className="text-[#1D00F7] mr-2" />
                  <span className="text-lg font-medium text-gray-700">Current Month:</span>
                </div>
                
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => changeMonth('prev')}
                    className="p-3 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <FiChevronLeft className="text-gray-600" />
                  </button>
                  
                  <div className="text-center">
                    <span className="text-2xl font-bold text-[#1D00F7]">
                      {formatMonth(currentMonth)}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => changeMonth('next')}
                    disabled={currentMonth.getMonth() === new Date().getMonth() && 
                              currentMonth.getFullYear() === new Date().getFullYear()}
                    className="p-3 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <FiChevronRight className="text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Monthly Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-emerald-50 p-4 rounded-lg">
                  <p className="text-sm text-emerald-700">Categories This Month</p>
                  <p className="text-2xl font-bold text-emerald-800">
                    {repairCategories.filter(cat => 
                      cat.repairs.some(r => {
                        const date = new Date(r.date);
                        return date.getMonth() === currentMonth.getMonth() && 
                               date.getFullYear() === currentMonth.getFullYear();
                      })
                    ).length}
                  </p>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-700">Total Repairs</p>
                  <p className="text-2xl font-bold text-blue-800">{getCurrentMonthData().totalRepairs}</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-purple-700">Total Commission</p>
                  <p className="text-2xl font-bold text-purple-800">
                    {formatCurrency(getCurrentMonthData().totalCommission)}
                  </p>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow p-6 mb-8">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by technician or issue..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Categories Table */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Repair Categories ({filteredCategories.length})
                  </h2>
                  <div className="text-sm text-gray-600">
                    Grouped by Technician + Issue
                  </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Category Details
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('totalRepairs')}
                      >
                        <div className="flex items-center">
                          Repairs
                          {getSortIcon('totalRepairs')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('totalRevenue')}
                      >
                        <div className="flex items-center">
                          Total Revenue
                          {getSortIcon('totalRevenue')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('totalCommission')}
                      >
                        <div className="flex items-center">
                          Total Commission
                          {getSortIcon('totalCommission')}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCategories.map((category) => {
                      const isExpanded = expandedCategories[category.id];
                      
                      return (
                        <React.Fragment key={category.id}>
                          {/* Main Category Row */}
                          <tr className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <button
                                  onClick={() => toggleCategoryExpansion(category.id)}
                                  className="mr-3 text-gray-400 hover:text-gray-600"
                                >
                                  {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                                </button>
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className="h-8 w-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                      <FiUser className="text-[#1D00F7] text-sm" />
                                    </div>
                                    <span className="font-medium text-gray-900">{category.technician}</span>
                                  </div>
                                  <div className="text-sm text-gray-600 pl-10">
                                    {category.issue}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <FiHash className="text-gray-400 mr-2" />
                                <span className="font-medium">{category.totalRepairs}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-semibold text-gray-900">
                                {formatCurrency(category.totalRevenue)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatCurrency(category.avgRepairValue)} avg
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-bold text-[#1D00F7]">
                                {formatCurrency(category.totalCommission)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatCurrency(category.avgCommission)} avg
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => viewCategoryDetails(category)}
                                className="px-4 py-2 text-sm bg-emerald-50 text-[#1D00F7] rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-2"
                              >
                                <FiEye /> View All Details
                              </button>
                            </td>
                          </tr>
                          
                          {/* Expanded Details Row */}
                          {isExpanded && category.repairs.length > 0 && (
                            <tr>
                              <td colSpan="5" className="px-6 py-4 bg-gray-50">
                                <div className="pl-10">
                                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                                    Individual Repairs ({category.repairs.length})
                                  </h4>
                                  <div className="overflow-x-auto">
                                    <table className="min-w-full bg-white rounded-lg border border-gray-200">
                                      <thead className="bg-gray-100">
                                        <tr>
                                          <th className="px-4 py-2 text-xs text-gray-600">Date</th>
                                          <th className="px-4 py-2 text-xs text-gray-600">Customer</th>
                                          <th className="px-4 py-2 text-xs text-gray-600">Device</th>
                                          <th className="px-4 py-2 text-xs text-gray-600">Service Fee</th>
                                          <th className="px-4 py-2 text-xs text-gray-600">Commission %</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {category.repairs.map((repair, idx) => (
                                          <tr key={repair.id} className="border-t border-gray-100">
                                            <td className="px-4 py-2 text-xs">{formatDate(repair.date)}</td>
                                            <td className="px-4 py-2 text-xs">{repair.customerName}</td>
                                            <td className="px-4 py-2 text-xs">{repair.deviceModel}</td>
                                            <td className="px-4 py-2 text-xs font-medium">
                                              {formatCurrency(repair.serviceFee)}
                                            </td>
                                            <td className="px-4 py-2 text-xs">
                                              <div className="flex items-center gap-2">
                                                {editingCommission === repair.id ? (
                                                  <>
                                                    <input
                                                      type="number"
                                                      min="1"
                                                      max="30"
                                                      value={newCommissionRate}
                                                      onChange={(e) => setNewCommissionRate(e.target.value)}
                                                      className="w-16 p-1 border border-gray-300 rounded text-center"
                                                    />
                                                    <button
                                                      onClick={() => saveCommissionChange(repair.id)}
                                                      className="text-green-600 hover:text-green-800"
                                                    >
                                                      <FaSave size={12} />
                                                    </button>
                                                  </>
                                                ) : (
                                                  <>
                                                    <span className="font-medium text-[#1D00F7]">
                                                      {repairIndividualCommissions[repair.id]?.rate || repair.commissionRate}%
                                                    </span>
                                                    <button
                                                      onClick={() => startEditingCommission(repair.id, repairIndividualCommissions[repair.id]?.rate || repair.commissionRate)}
                                                      className="text-gray-400 hover:text-gray-600"
                                                    >
                                                      <FiEdit size={12} />
                                                    </button>
                                                  </>
                                                )}
                                              </div>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                    
                    {filteredCategories.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <FaToolbox className="text-gray-400 text-3xl mb-3" />
                            <p className="text-gray-500">No repair categories found</p>
                            {searchTerm && (
                              <button
                                onClick={() => setSearchTerm('')}
                                className="mt-2 text-sm text-[#1D00F7] hover:text-emerald-700"
                              >
                                Clear search
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Technician Summary Tab */}
        {activeTab === 'technicians' && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Technician Summary</h2>
              <p className="text-sm text-gray-600 mt-1">
                Edit technician commission rate to apply to all their repairs
              </p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Technician
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total Repairs
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Unique Issues
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total Revenue
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Commission Rate
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Total Commission
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {technicianData.map((tech, index) => {
                    // Get technician commission data
                    const techCommission = technicianCommissions[tech.name] || { rate: 10, totalCommission: 0 };
                    
                    return (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="h-10 w-10 bg-emerald-100 rounded-full flex items-center justify-center">
                              <FiUser className="text-[#1D00F7]" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{tech.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{tech.totalRepairs}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{tech.uniqueIssueCount}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {formatCurrency(tech.totalRevenue)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatCurrency(tech.avgRevenuePerRepair)} avg
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {editingTechCommission === tech.name ? (
                              <>
                                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                  <input
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={newTechCommissionRate}
                                    onChange={(e) => setNewTechCommissionRate(e.target.value)}
                                    className="w-16 p-2 text-center focus:outline-none"
                                  />
                                  <span className="px-2 bg-gray-100 text-gray-600">%</span>
                                </div>
                                <button
                                  onClick={() => saveTechCommissionChange(tech.name)}
                                  className="text-green-600 hover:text-green-800 p-1"
                                  title="Save"
                                >
                                  <FaSave size={16} />
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingTechCommission(null);
                                    setNewTechCommissionRate('');
                                  }}
                                  className="text-gray-400 hover:text-gray-600 p-1"
                                  title="Cancel"
                                >
                                  ✕
                                </button>
                              </>
                            ) : (
                              <>
                                <span className="text-sm font-medium text-[#1D00F7] bg-emerald-50 px-3 py-1 rounded-lg">
                                  {techCommission.rate}%
                                </span>
                                <button
                                  onClick={() => startEditingTechCommission(tech.name, techCommission.rate)}
                                  className="text-gray-400 hover:text-gray-600 p-1"
                                  title="Edit commission rate"
                                >
                                  <FiEdit size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-[#1D00F7]">
                            {formatCurrency(techCommission.totalCommission)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Category Details Tab */}
        {activeTab === 'details' && selectedCategory && (
          <>
            {/* Category Header */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center">
                    <FiUser className="text-[#1D00F7] text-2xl" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedCategory.technician}</h2>
                    <p className="text-lg text-gray-600">{selectedCategory.issue}</p>
                    <div className="flex gap-4 mt-2">
                      <span className="text-sm text-gray-500">
                        {selectedCategory.totalRepairs} repairs
                      </span>
                      <span className="text-sm text-gray-500">
                        Total: {formatCurrency(selectedCategory.totalRevenue)}
                      </span>
                      <span className="text-sm text-[#1D00F7] font-medium">
                        Commission: {formatCurrency(selectedCategory.totalCommission)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Repair Details Table */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">All Repairs in This Category</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Showing {selectedCategory.repairs.length} individual repairs
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Device
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Service Fee
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Commission
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedCategory.repairs.map((repair, index) => (
                      <tr key={repair.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{formatDate(repair.date)}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{repair.customerName}</div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <FaPhone className="mr-1" /> {repair.contact}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{repair.deviceModel}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {formatCurrency(repair.serviceFee)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div>
                              <div className="text-sm font-bold text-[#1D00F7]">
                                {formatCurrency(repairIndividualCommissions[repair.id]?.commission || repair.commission)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {repairIndividualCommissions[repair.id]?.rate || repair.commissionRate}% rate
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {editingCommission === repair.id ? (
                                <>
                                  <input
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={newCommissionRate}
                                    onChange={(e) => setNewCommissionRate(e.target.value)}
                                    className="w-20 p-1 border border-gray-300 rounded text-center"
                                  />
                                  <button
                                    onClick={() => saveCommissionChange(repair.id)}
                                    className="text-green-600 hover:text-green-800 p-1"
                                  >
                                    <FaSave size={14} />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingCommission(null);
                                      setNewCommissionRate('');
                                    }}
                                    className="text-gray-400 hover:text-gray-600 p-1"
                                  >
                                    ✕
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => startEditingCommission(repair.id, repairIndividualCommissions[repair.id]?.rate || repair.commissionRate)}
                                  className="text-gray-400 hover:text-gray-600 p-1"
                                >
                                  <FiEdit size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Repairs are grouped by technician and issue. Edit technician commission rate in the Technician Summary tab to apply to all their repairs.</p>
        </div>
      </div>
    </div>
  );
};

export default TechnicianPerformance;
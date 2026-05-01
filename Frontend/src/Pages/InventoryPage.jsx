import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaUserCog, FaBoxes } from 'react-icons/fa';
import { RiUserSettingsLine } from 'react-icons/ri';

const InventoryPage = () => {
  // State for inventory management
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [newItemData, setNewItemData] = useState({
    name: '',
    qty: '',
    cost: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('inventory');
  
  // State for technician management
  const [technicians, setTechnicians] = useState([]);
  const [showTechForm, setShowTechForm] = useState(false);
  const [editTechnician, setEditTechnician] = useState(null);
  const [newTechnicianData, setNewTechnicianData] = useState({
    name: '',
    specialty: '',
    contact: '',
    status: 'Available'
  });

  const itemsPerPage = 15;

  // Fetch data based on active tab
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (activeTab === 'inventory') {
          const response = await axios.get('http://68.183.31.91:3000/api/inventory');
          setInventory(response.data);
        } else {
          const response = await axios.get('http://68.183.31.91:3000/api/technicians');
          setTechnicians(response.data);
        }
        setLoading(false);
      } catch (error) {
        console.error(error);
        setError('Failed to fetch data');
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  // Inventory handlers
  const handleInventoryInputChange = (e) => {
    const { name, value } = e.target;
    setNewItemData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleInventorySubmit = (e) => {
    e.preventDefault();
    if (!newItemData.name || newItemData.qty === '' || newItemData.cost === '') {
      alert('Please provide valid Name, Quantity, and Cost.');
      return;
    }

    if (editItem) {
      axios.put(`http://68.183.31.91:3000/api/inventory/${editItem._id}`, newItemData)
        .then(response => {
          setInventory(inventory.map(item =>
            item._id === editItem._id ? response.data : item
          ));
          setEditItem(null);
          setShowForm(false);
          setNewItemData({ name: '', qty: '', cost: '' });
        })
        .catch(error => console.error(error));
    } else {
      axios.post('http://68.183.31.91:3000/api/newItem', newItemData)
        .then(response => {
          setInventory([...inventory, response.data]);
          setShowForm(false);
          setNewItemData({ name: '', qty: '', cost: '' });
        })
        .catch(error => console.error(error));
    }
  };

  const handleInventoryEdit = (item) => {
    setEditItem(item);
    setNewItemData({
      name: item.name,
      qty: item.qty,
      cost: item.cost,
    });
    setShowForm(true);
  };

  const handleInventoryDelete = (id) => {
    axios.delete(`http://68.183.31.91:3000/api/inventory/${id}`)
      .then(() => {
        setInventory(inventory.filter(item => item._id !== id));
      })
      .catch(error => console.error(error));
  };

  // Technician handlers
  const handleTechInputChange = (e) => {
    const { name, value } = e.target;
    setNewTechnicianData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleTechSubmit = (e) => {
    e.preventDefault();
    if (!newTechnicianData.name || !newTechnicianData.specialty || !newTechnicianData.contact) {
      alert('Please fill all required fields');
      return;
    }

    if (editTechnician) {
      axios.put(`http://68.183.31.91:3000/api/technicians/${editTechnician._id}`, newTechnicianData)
        .then(response => {
          setTechnicians(technicians.map(tech =>
            tech._id === editTechnician._id ? response.data : tech
          ));
          setEditTechnician(null);
          setShowTechForm(false);
          setNewTechnicianData({ name: '', specialty: '', contact: '', status: 'Available' });
        })
        .catch(error => console.error(error));
    } else {
      axios.post('http://68.183.31.91:3000/api/technicians', newTechnicianData)
        .then(response => {
          setTechnicians([...technicians, response.data]);
          setShowTechForm(false);
          setNewTechnicianData({ name: '', specialty: '', contact: '', status: 'Available' });
        })
        .catch(error => console.error(error));
    }
  };

  const handleTechEdit = (tech) => {
    setEditTechnician(tech);
    setNewTechnicianData({
      name: tech.name,
      specialty: tech.specialty,
      contact: tech.contact,
      status: tech.status
    });
    setShowTechForm(true);
  };

  const handleTechDelete = (id) => {
    axios.delete(`http://68.183.31.91:3000/api/technicians/${id}`)
      .then(() => {
        setTechnicians(technicians.filter(tech => tech._id !== id));
      })
      .catch(error => console.error(error));
  };

  // Common UI functions
  const filteredData = activeTab === 'inventory' 
    ? inventory.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : technicians.filter(tech => tech.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div>Loading data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div>Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl text-[#1D00F7] font-bold text-center mb-6">Inventory Management</h1>

      {/* Tab Navigation */}
      <div className="flex justify-center mb-6">
        <div className="flex space-x-1 bg-gray-200 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-md flex items-center ${activeTab === 'inventory' ? 'bg-[#1D00F7] text-white' : 'bg-white text-gray-700'}`}
          >
            <FaBoxes className="mr-2" /> Inventory
          </button>
          <button
            onClick={() => setActiveTab('technicians')}
            className={`px-4 py-2 rounded-md flex items-center ${activeTab === 'technicians' ? 'bg-[#1D00F7] text-white' : 'bg-white text-gray-700'}`}
          >
            <RiUserSettingsLine className="mr-2" /> Technicians
          </button>
        </div>
      </div>

      <div className="flex justify-between mb-6">
        <input
          type="text"
          placeholder={`Search by ${activeTab === 'inventory' ? 'item name' : 'technician name'}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-3/4 px-4 py-2 border rounded-md"
        />
        <button
          onClick={() => activeTab === 'inventory' ? setShowForm(!showForm) : setShowTechForm(!showTechForm)}
          className="bg-[#1D00F7] text-white px-6 py-2 rounded-lg hover:bg-[#3EB055] flex items-center"
        >
          {activeTab === 'inventory' ? 
            (showForm ? 'Cancel' : 'Add New Item') : 
            (showTechForm ? 'Cancel' : 'Add Technician')}
        </button>
      </div>

      {/* Inventory Table */}
      {activeTab === 'inventory' && (
        <div className="overflow-x-auto shadow-md sm:rounded-lg">
          <table className="min-w-full table-auto text-sm">
            <thead className="bg-[#1D00F7] text-white">
              <tr>
                <th className="px-4 py-2">Item</th>
                <th className="px-4 py-2">QTY</th>
                <th className="px-4 py-2">Cost</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map(item => (
                <tr key={item._id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{item.name}</td>
                  <td className="px-4 py-3">{item.qty}</td>
                  <td className="px-4 py-3">${item.cost}</td>
                  <td className="px-4 py-3 flex space-x-3">
                    <button onClick={() => handleInventoryEdit(item)} className="text-blue-500 hover:text-blue-700">
                      <FaEdit />
                    </button>
                    <button onClick={() => handleInventoryDelete(item._id)} className="text-red-500 hover:text-red-700">
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Technicians Table */}
      {activeTab === 'technicians' && (
        <div className="overflow-x-auto shadow-md sm:rounded-lg">
          <table className="min-w-full table-auto text-sm">
            <thead className="bg-[#1D00F7] text-white">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Specialty</th>
                <th className="px-4 py-2">Contact</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map(tech => (
                <tr key={tech._id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{tech.name}</td>
                  <td className="px-4 py-3">{tech.specialty}</td>
                  <td className="px-4 py-3">{tech.contact}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      tech.status === 'Available' ? 'bg-green-100 text-green-800' :
                      tech.status === 'Busy' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {tech.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex space-x-3">
                    <button onClick={() => handleTechEdit(tech)} className="text-blue-500 hover:text-blue-700">
                      <FaEdit />
                    </button>
                    <button onClick={() => handleTechDelete(tech._id)} className="text-red-500 hover:text-red-700">
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 rounded-l-md"
        >
          Previous
        </button>
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index}
            onClick={() => handlePageChange(index + 1)}
            className={`px-4 py-2 ${currentPage === index + 1 ? 'bg-[#1D00F7] text-white' : 'bg-gray-200'}`}
          >
            {index + 1}
          </button>
        ))}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-4 py-2 bg-gray-300 rounded-r-md"
        >
          Next
        </button>
      </div>

      {/* Add/Edit Item Form */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-1/3">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl">{editItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">
                &times;
              </button>
            </div>
            <form onSubmit={handleInventorySubmit}>
              <div className="mb-4">
                <label className="block text-sm">Item Name</label>
                <input
                  type="text"
                  name="name"
                  value={newItemData.name}
                  onChange={handleInventoryInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm">Quantity</label>
                <input
                  type="number"
                  name="qty"
                  value={newItemData.qty}
                  onChange={handleInventoryInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm">Cost</label>
                <input
                  type="number"
                  name="cost"
                  value={newItemData.cost}
                  onChange={handleInventoryInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-[#1D00F7] text-white px-4 py-2 rounded-md hover:bg-[#3EB055]"
              >
                {editItem ? 'Update Item' : 'Add Item'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Technician Form */}
      {showTechForm && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-1/3">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl">{editTechnician ? 'Edit Technician' : 'Add New Technician'}</h2>
              <button onClick={() => setShowTechForm(false)} className="text-gray-500 hover:text-gray-700">
                &times;
              </button>
            </div>
            <form onSubmit={handleTechSubmit}>
              <div className="mb-4">
                <label className="block text-sm">Name</label>
                <input
                  type="text"
                  name="name"
                  value={newTechnicianData.name}
                  onChange={handleTechInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm">Specialty</label>
                <input
                  type="text"
                  name="specialty"
                  value={newTechnicianData.specialty}
                  onChange={handleTechInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm">Contact</label>
                <input
                  type="text"
                  name="contact"
                  value={newTechnicianData.contact}
                  onChange={handleTechInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm">Status</label>
                <select
                  name="status"
                  value={newTechnicianData.status}
                  onChange={handleTechInputChange}
                  className="w-full px-4 py-2 border rounded-md"
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-[#1D00F7] text-white px-4 py-2 rounded-md hover:bg-[#3EB055]"
              >
                {editTechnician ? 'Update Technician' : 'Add Technician'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
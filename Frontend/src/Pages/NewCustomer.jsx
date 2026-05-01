import React, { useState, useEffect } from 'react';
import logo from "../assets/landskape.png";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from 'axios';
import { APIClient } from "../helpers/api_helper";
import { NewCustomerApi } from "../helpers/url_helper";

const NewCustomer = () => {
  const [customerData, setCustomerData] = useState({
    name: '',
    contact: '',
    model: '',
    issue: '',
    item: '',
    budget: '',
    time: '',
    technician: '',
    description: '',
    serviceFee: '',
    itemCost: '',
    itemProfit: '',
  });

  const [inventoryItems, setInventoryItems] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Inventory Items and Technicians on Component Mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [inventoryRes, techRes] = await Promise.all([
          axios.get("http://68.183.31.91:3000/api/inventory"),
          axios.get("http://68.183.31.91:3000/api/technicians")
        ]);
        
        setInventoryItems(inventoryRes.data);
        setTechnicians(techRes.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to fetch data. Please try again.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update State on Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomerData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Update State When Item Is Selected
  const handleItemChange = (e) => {
    const selectedItemName = e.target.value;
    const item = inventoryItems.find((item) => item.name === selectedItemName);

    if (item) {
      setCustomerData((prevData) => ({
        ...prevData,
        item: selectedItemName,
        itemCost: item.cost,
        itemProfit: prevData.budget ? prevData.budget - item.cost : '',
      }));
    } else {
      setCustomerData((prevData) => ({
        ...prevData,
        item: '',
        itemCost: '',
        itemProfit: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await APIClient({
      Uri: NewCustomerApi,
      Method: "POST",
      data: customerData
    });

    // Check different possible response structures
    if (response && response.data) {
      // Response has data property
      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to add customer');
      }
      toast.success(response.data.message);
    } else if (response && response.success !== undefined) {
      // Response itself has success property (no data wrapper)
      if (!response.success) {
        throw new Error(response.error || 'Failed to add customer');
      }
      toast.success(response.message);
    } else if (response) {
      // Response exists but has unknown structure - assume success
      console.log('Response structure:', response);
      toast.success('Customer added successfully');
    } else {
      throw new Error('No response received from server');
    }

    // Handle inventory update
    if (customerData.item) {
      try {
        await axios.put(`http://68.183.31.91:3000/api/inventory/decrease/${customerData.item}`);
        toast.success('Item quantity decreased by 1');
      } catch (error) {
        console.error('Error updating inventory:', error);
        toast.error('Failed to update inventory quantity');
      }
    }
  } catch (error) {
    console.error('Error adding customer:', error);
    toast.error(error.message || 'Error adding customer');
  }
};

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
        <div className="text-center">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-6 rounded-lg ml-[200px] shadow-md w-full max-w-sm">
        <div className="flex flex-col items-center mb-4">
          <img src={logo} alt="Company Logo" className="h-12 w-auto mb-2" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {[ 
            { label: "Name", name: "name", type: "text" },
            { label: "Contact", name: "contact", type: "text" },
            { label: "Model", name: "model", type: "text" },
            { label: "Issue", name: "issue", type: "text" },
            { label: "Budget", name: "budget", type: "number" },
            { label: "Service Fee", name: "serviceFee", type: "number" },
            { label: "Time", name: "time", type: "text" },
          ].map((field, index) => (
            <div key={index} className="flex items-center">
              <label className="w-1/3 text-xs font-medium text-gray-700 mr-2">{field.label}:</label>
              <input
                type={field.type}
                name={field.name}
                value={customerData[field.name]}
                onChange={handleChange}
                className="flex-1 p-1 border border-gray-300 rounded text-xs"
                required
              />
            </div>
          ))}

          {/* Technician Field */}
          <div className="flex items-center">
            <label className="w-1/3 text-xs font-medium text-gray-700 mr-2">Technician:</label>
            <select
              name="technician"
              value={customerData.technician}
              onChange={handleChange}
              className="flex-1 p-1 border border-gray-300 rounded text-xs"
              required
            >
              <option value="">Select Technician</option>
              {technicians.map((tech, index) => (
                <option key={index} value={tech.name}>
                  {tech.name} ({tech.status})
                </option>
              ))}
            </select>
          </div>

          {/* Inventory Item */}
          <div className="flex items-center">
            <label className="w-1/3 text-xs font-medium text-gray-700 mr-2">Item:</label>
            <select
              name="item"
              value={customerData.item}
              onChange={handleItemChange}
              className="flex-1 p-1 border border-gray-300 rounded text-xs"
              required
            >
              <option value="">Select Item</option>
              {inventoryItems.map((item, index) => (
                <option key={index} value={item.name}>{item.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#1D00F7] text-white px-3 py-1 rounded hover:bg-[#3826c2] transition-colors text-sm"
          >
            Submit
          </button>
        </form>
      </div>
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar />
    </div>
  );
};

export default NewCustomer;
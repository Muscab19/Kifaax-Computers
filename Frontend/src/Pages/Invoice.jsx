import React, { useState } from 'react';
import logo from "../assets/landskape.png";

const Invoice = () => {
  const [customerData, setCustomerData] = useState({
    name: '',
    contact: '',
    model: '',
    time: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomerData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  return (
    <div className="max-w-xs mr-[300px] mx-auto my-6 bg-white w-[300px] p-4 border-2 border-[#1D00F7] rounded-lg shadow-lg">
      {/* Logo with Master Electronics styling */}
      <img src={logo} alt="Master Electronics" className="h-10 mx-auto mb-3" />
      
      {/* Decorative line in brand color */}
      <div className="w-16 h-1 bg-[#1D00F7] mx-auto mb-4 rounded-full"></div>
      
      {/* Customer Info Fields */}
      <div className="mt-6 mb-6 px-2">
        {[
          { label: 'Name:', name: 'name', value: customerData.name },
          { label: 'Contact:', name: 'contact', value: customerData.contact },
          { label: 'Model:', name: 'model', value: customerData.model },
          { label: 'Time:', name: 'time', value: customerData.time },
        ].map((item, index) => (
          <div key={index} className="border-b border-gray-200 pb-2 mb-3 flex text-sm">
            <span className="font-semibold text-black w-20">{item.label}</span>
            <input
              type="text"
              name={item.name}
              value={item.value}
              onChange={handleChange}
              className="text-gray-700 flex-1 border-none outline-none focus:ring-1 focus:ring-[#1D00F7] rounded px-1"
              placeholder={`Enter ${item.label.toLowerCase().replace(':', '')}`}
            />
          </div>
        ))}
      </div>

      {/* Contact Information - Master Electronics Style */}
      <div className="space-y-2 mt-4">
        <h2 className="text-center text-white font-semibold text-lg bg-[#1D00F7] rounded-md py-2 shadow-md hover:bg-black transition-colors cursor-default">
          📞 +252 61 5791504
        </h2>
        <div className="text-center text-xs text-gray-600">
          <p>Bakaaro, Taree biyaano, Zoobe</p>
          <p className="text-[#1D00F7] font-medium">@masterelectronics</p>
        </div>
      </div>

      {/* Invoice Footer with Brand Colors */}
      <div className="mt-4 pt-2 border-t border-dashed border-gray-300 text-center">
        <p className="text-xs text-gray-500">Thank you for choosing Master Electronics</p>
        <p className="text-xs font-semibold text-black">Quality Repair Meets Quality Products</p>
      </div>
    </div>
  );
};

export default Invoice;

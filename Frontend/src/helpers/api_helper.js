import axios from "./axios_setting";

export const APIClient = ({ Uri, data, Method = "POST", headers = {} }) => {
  console.log("Uri", Uri);
  console.log("data", data);

  // Get token from localStorage
  const token = localStorage.getItem('token');
  
  // Set default headers
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };
  
  // Add Authorization header if token exists
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method: Method,
    url: Uri,
    headers: defaultHeaders,
    data: data,
  };

  return axios(config)
    .then(response => {
      return response.data;
    })
    .catch(error => {
      // Handle authentication errors
      if (error.response) {
        const { status, data } = error.response;
        
        if (status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          
          // Redirect to login if not already there
          if (!window.location.pathname.includes('/signIn')) {
            window.location.href = '/signIn';
          }
          throw new Error(data.msg || 'Session expired. Please login again.');
        }
        
        if (status === 403) {
          throw new Error(data.msg || 'Access denied. Insufficient permissions.');
        }
        
        throw new Error(data.msg || `Request failed with status ${status}`);
      }
      
      throw new Error('Network error. Please check your connection.');
    });
};

// Add GET, PUT, DELETE methods for convenience
export const APIGet = (Uri, headers = {}) => {
  return APIClient({ Uri, Method: "GET", headers });
};

export const APIPost = (Uri, data, headers = {}) => {
  return APIClient({ Uri, data, Method: "POST", headers });
};

export const APIPut = (Uri, data, headers = {}) => {
  return APIClient({ Uri, data, Method: "PUT", headers });
};

export const APIDelete = (Uri, headers = {}) => {
  return APIClient({ Uri, Method: "DELETE", headers });
};
const API_URL = 'http://localhost:5001/api';

// Helper function for API calls
export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ============================================
// AUTH API CALLS
// ============================================

export const authAPI = {
  signup: (userData) => apiCall('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  login: (credentials) => apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  getMe: () => apiCall('/auth/me'),
};

// ============================================
// VEHICLE API CALLS
// ============================================

export const vehicleAPI = {
  getAll: async (params = '') => {
    try {
      const response = await apiCall(`/vehicles${params}`);
      return {
        vehicles: Array.isArray(response?.vehicles) ? response.vehicles : [],
        totalPages: response?.totalPages || 0,
        currentPage: response?.currentPage || 1,
        total: response?.total || 0
      };
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      return {
        vehicles: [],
        totalPages: 0,
        currentPage: 1,
        total: 0
      };
    }
  },
  getById: async (id) => {
    try {
      return await apiCall(`/vehicles/${id}`);
    } catch (error) {
      console.error('Error fetching vehicle:', error);
      throw error;
    }
  },
  create: (formData) => {
    const token = localStorage.getItem('token');
    return fetch(`${API_URL}/vehicles`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create vehicle');
      }
      return data;
    });
  },
  update: (id, formData) => {
    const token = localStorage.getItem('token');
    return fetch(`${API_URL}/vehicles/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update vehicle');
      }
      return data;
    });
  },
  delete: (id) => apiCall(`/vehicles/${id}`, {
    method: 'DELETE',
  }),
  getMyVehicles: async () => {
    try {
      const response = await apiCall('/vehicles/user/my-vehicles');
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.error('Error fetching user vehicles:', error);
      return [];
    }
  },
};

// ============================================
// DEFAULT EXPORT
// ============================================

export default {
  apiCall,
  authAPI,
  vehicleAPI,
};
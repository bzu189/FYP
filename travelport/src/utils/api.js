const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to set auth token
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: async (userData) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },
  login: async (email, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    return response;
  },
  logout: () => {
    setAuthToken(null);
    localStorage.removeItem('user');
  },
  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  }
};

// Routes API
export const routesAPI = {
  getAll: async () => {
    return apiRequest('/routes');
  },
  getById: async (id) => {
    return apiRequest(`/routes/${id}`);
  },
  getPopular: async () => {
    return apiRequest('/routes/popular/list');
  }
};

// Buses API
export const busesAPI = {
  search: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.from) queryParams.append('from', filters.from);
    if (filters.to) queryParams.append('to', filters.to);
    if (filters.date) queryParams.append('date', filters.date);
    if (filters.returnDate) queryParams.append('returnDate', filters.returnDate);
    if (filters.busType) queryParams.append('busType', filters.busType);
    if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);

    const queryString = queryParams.toString();
    return apiRequest(`/buses${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => {
    return apiRequest(`/buses/${id}`);
  }
};

// Packages API
export const packagesAPI = {
  getAll: async () => {
    return apiRequest('/packages');
  },
  getById: async (id) => {
    return apiRequest(`/packages/${id}`);
  }
};

// Seats API
export const seatsAPI = {
  getBySchedule: async (scheduleId) => {
    return apiRequest(`/seats/${scheduleId}`);
  },
  checkAvailability: async (scheduleId, seatNumbers) => {
    return apiRequest('/seats/check', {
      method: 'POST',
      body: JSON.stringify({ scheduleId, seatNumbers })
    });
  }
};

// Bookings API
export const bookingsAPI = {
  create: async (bookingData) => {
    return apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  },
  getMyBookings: async () => {
    return apiRequest('/bookings/my-bookings');
  },
  getById: async (id) => {
    return apiRequest(`/bookings/${id}`);
  },
  cancel: async (id) => {
    return apiRequest(`/bookings/${id}/cancel`, {
      method: 'PATCH'
    });
  }
};

// Contact API
export const contactAPI = {
  submit: async (formData) => {
    return apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
  }
};

// Upload API
export const uploadAPI = {
  uploadSingle: async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/upload/single`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }
    return data;
  }
};


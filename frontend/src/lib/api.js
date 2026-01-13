// API client for backend communication

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Helper function to get auth token
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

// Helper function to make authenticated requests
const fetchWithAuth = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// Auth API
export const authAPI = {
  register: async (userData) => {
    return fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  login: async (email, password) => {
    return fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getMe: async () => {
    return fetchWithAuth('/auth/me');
  },

  getProfile: async () => {
    return fetchWithAuth('/auth/profile');
  },

  changePassword: async (currentPassword, newPassword) => {
    return fetchWithAuth('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

// HOD API
export const hodAPI = {
  login: async (email, password) => {
    return fetchWithAuth('/hod/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  verify: async () => {
    return fetchWithAuth('/hod/verify');
  },

  getRequests: async () => {
    return fetchWithAuth('/hod/requests');
  },

  approveRequest: async (requestId) => {
    return fetchWithAuth(`/hod/request/${requestId}/approve`, {
      method: 'PUT',
    });
  },

  rejectRequest: async (requestId) => {
    return fetchWithAuth(`/hod/request/${requestId}/reject`, {
      method: 'PUT',
    });
  },

  generateToken: async (requestId) => {
    return fetchWithAuth(`/hod/request/${requestId}/generate-token`, {
      method: 'PUT',
    });
  },

  deleteRequest: async (requestId) => {
    return fetchWithAuth(`/hod/request/${requestId}`, {
      method: 'DELETE',
    });
  },

  clearApprovedRequests: async () => {
    return fetchWithAuth('/hod/requests/clear-approved', {
      method: 'DELETE',
    });
  },
};

// TG API
export const tgAPI = {
  login: async (email, password) => {
    return fetchWithAuth('/tg/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getRequests: async () => {
    return fetchWithAuth('/tg/requests');
  },

  forwardRequest: async (requestId, hodId) => {
    return fetchWithAuth(`/tg/requests/${requestId}/forward`, {
      method: 'POST',
      body: JSON.stringify({ hodId }),
    });
  },

  getHODs: async () => {
    return fetchWithAuth('/tg/hods');
  },
};

// Student API
export const studentAPI = {
  getRequests: async () => {
    return fetchWithAuth('/student/requests');
  },

  getApprovedRequest: async (requestId) => {
    return fetchWithAuth(`/student/approved-request/${requestId}`);
  },

  getGatepassByEnrollment: async (enrollmentNumber) => {
    return fetchWithAuth(`/student/gatepass/${enrollmentNumber}`);
  },

  getRequestToken: async (requestId) => {
    return fetchWithAuth(`/student/request/${requestId}/token`);
  },
};

// Gatepass API
export const gatepassAPI = {
  getTGs: async () => {
    const response = await fetch(`${API_URL}/gatepass/tgs`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch TGs');
    }
    return data;
  },

  createRequest: async (reason, tgEmail) => {
    return fetchWithAuth('/gatepass/requests', {
      method: 'POST',
      body: JSON.stringify({ reason, tg: tgEmail }),
    });
  },

  getRequests: async () => {
    return fetchWithAuth('/gatepass/requests');
  },

  updateStatus: async (requestId, status) => {
    return fetchWithAuth(`/gatepass/${requestId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

// Admin API
export const adminAPI = {
  login: async (email, password) => {
    return fetchWithAuth('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getUsers: async () => {
    return fetchWithAuth('/admin/users');
  },

  addUser: async (userData) => {
    return fetchWithAuth('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  updateUser: async (userId, userData) => {
    return fetchWithAuth(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  deleteUser: async (userId) => {
    return fetchWithAuth(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },

  getStats: async () => {
    return fetchWithAuth('/admin/stats');
  },
};

export default {
  auth: authAPI,
  hod: hodAPI,
  tg: tgAPI,
  student: studentAPI,
  gatepass: gatepassAPI,
  admin: adminAPI,
};

/**
 * QuickBite API Service
 * Centralizes all HTTP communication with the Express/MongoDB backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

/**
 * Generic request helper with automatic JSON handling and Bearer token attachment
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // If token is provided, attach Authorization Bearer header
  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, error.message);
    throw error;
  }
}

export const api = {
  /**
   * Authenticate customer or create demo session
   * POST /auth/login
   */
  async login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  /**
   * Fetch all restaurants from backend
   * GET /restaurants
   */
  async getRestaurants() {
    return request('/restaurants', {
      method: 'GET',
    });
  },

  /**
   * Fetch single restaurant by ID
   * GET /restaurants/:id
   */
  async getRestaurantById(id) {
    return request(`/restaurants/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Create a new order (Protected)
   * POST /orders
   */
  async createOrder(orderData, token) {
    return request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
      token,
    });
  },

  /**
   * Fetch customer orders or all orders for dashboard (Protected)
   * GET /orders
   */
  async getOrders(token, customerOnly = false) {
    const query = customerOnly ? '?customerOnly=true' : '';
    return request(`/orders${query}`, {
      method: 'GET',
      token,
    });
  },

  /**
   * Update an order's status (Protected)
   * PATCH /orders/:id/status
   */
  async updateOrderStatus(orderId, status, token) {
    return request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      token,
    });
  },

  /**
   * Toggle restaurant open/closed status
   * PATCH /restaurants/:id/toggle-status
   */
  async toggleRestaurantStatus(restaurantId) {
    return request(`/restaurants/${restaurantId}/toggle-status`, {
      method: 'PATCH',
    });
  },
};

export default api;

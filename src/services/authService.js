const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('authToken');
    this.user = this.token ? this.parseTokenPayload(this.token) : null;
  }

  // Parse JWT payload (client-side only for user info, not for validation)
  parseTokenPayload(token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error parsing token:', error);
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    if (!this.token) return false;
    
    // Check if token is expired (client-side check)
    try {
      const payload = this.parseTokenPayload(this.token);
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        this.logout();
        return false;
      }
      return true;
    } catch (error) {
      this.logout();
      return false;
    }
  }

  // Get auth header for API requests
  getAuthHeader() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  // Register new user
  async signup(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user info
      this.token = data.token;
      this.user = data.user;
      localStorage.setItem('authToken', this.token);

      console.log('✅ User registered successfully:', data.user.email);
      return data;
    } catch (error) {
      console.error('❌ Signup error:', error);
      throw error;
    }
  }

  // Login user
  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token and user info
      this.token = data.token;
      this.user = data.user;
      localStorage.setItem('authToken', this.token);

      console.log('✅ User logged in successfully:', data.user.email);
      return data;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    }
  }

  // Get current user profile
  async getProfile() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.message || 'Failed to get profile');
      }

      this.user = data.user;
      return data.user;
    } catch (error) {
      console.error('❌ Get profile error:', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          this.logout();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(data.message || 'Failed to update profile');
      }

      this.user = data.user;
      console.log('✅ Profile updated successfully');
      return data.user;
    } catch (error) {
      console.error('❌ Update profile error:', error);
      throw error;
    }
  }

  // Logout user
  async logout() {
    try {
      if (this.token) {
        // Call logout endpoint to notify server
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...this.getAuthHeader(),
          },
        });
      }
    } catch (error) {
      console.error('❌ Logout error:', error);
    } finally {
      // Clean up local storage regardless of API call success
      this.token = null;
      this.user = null;
      localStorage.removeItem('authToken');
      console.log('✅ User logged out');
    }
  }

  // Get current user
  getCurrentUser() {
    return this.user;
  }

  // Make authenticated API requests
  async authenticatedFetch(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeader(),
        ...options.headers,
      },
    });

    if (response.status === 401) {
      this.logout();
      throw new Error('Session expired. Please log in again.');
    }

    return response;
  }
}

export default new AuthService();

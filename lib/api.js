const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://mydev.caseparts.com/core/api/';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

// Log API configuration on module load (client-side only)
if (typeof window !== 'undefined') {
  console.log('API Client Configuration:', {
    API_BASE_URL,
    API_KEY_exists: !!API_KEY,
    API_KEY_length: API_KEY ? API_KEY.length : 0,
    API_KEY_preview: API_KEY ? `${API_KEY.substring(0, 4)}...${API_KEY.slice(-4)}` : 'NOT SET'
  });
}

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`;
    if (typeof window !== 'undefined') {
      console.log('ApiClient initialized with baseURL:', this.baseURL);
    }
  }

  getToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('jwt_token');
    }
    return null;
  }

  setToken(token) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jwt_token', token);
    }
  }

  removeToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('jwt_token');
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add API Key for login endpoint
    if (endpoint.includes('/authenticate/login') && API_KEY) {
      headers['ApiKey'] = API_KEY;
    }

    // Add JWT token for authenticated requests
    if (token && !endpoint.includes('/authenticate/login')) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      // Create a safe version of headers for logging (mask sensitive values)
      const safeHeaders = {};
      const sensitiveHeaders = ['ApiKey', 'Authorization'];
      for (const [key, value] of Object.entries(headers)) {
        if (sensitiveHeaders.includes(key)) {
          safeHeaders[key] = value ? `***${value.slice(-4)}` : undefined; // Show last 4 chars for verification
        } else {
          safeHeaders[key] = value;
        }
      }
      
      // Log request body for login endpoint
      let requestBody = null;
      if (config.body) {
        try {
          requestBody = JSON.parse(config.body);
        } catch (e) {
          requestBody = config.body;
        }
      }
      
      const logData = { 
        url, 
        method: config.method, 
        headers: safeHeaders,
        headerNames: Object.keys(headers),
        hasApiKey: !!headers['ApiKey'],
        apiKeyHeader: headers['ApiKey'] ? 'ApiKey (present)' : 'ApiKey (missing)',
        requestBody: endpoint.includes('/authenticate/login') ? { UserName: requestBody?.UserName, Password: '***', RememberMe: requestBody?.RememberMe } : requestBody
      };
      
      console.log('📤 API Request:', logData);
      console.log('Headers being sent:', Object.keys(headers));
      console.log('Full request config:', {
        url,
        method: config.method,
        headers: Object.keys(headers),
        body: endpoint.includes('/authenticate/login') ? { username: requestBody?.username, password: '***' } : 'N/A'
      });
      
      if (endpoint.includes('/authenticate/login')) {
        console.log('🔑 Login Request Details:', {
          API_KEY_exists: !!API_KEY,
          API_KEY_length: API_KEY ? API_KEY.length : 0,
          ApiKey_header_present: !!headers['ApiKey'],
          UserName_provided: !!requestBody?.UserName,
          Password_provided: !!requestBody?.Password,
          RememberMe: requestBody?.RememberMe,
          request_body_keys: Object.keys(requestBody || {}),
          all_headers: Object.keys(headers),
          request_body_format: 'JSON',
          content_type: headers['Content-Type']
        });
      }
      
      // Store request in sessionStorage for debugging
      if (typeof window !== 'undefined') {
        try {
          const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
          apiLogs.push({ type: 'request', timestamp: new Date().toISOString(), ...logData });
          if (apiLogs.length > 100) apiLogs.shift();
          sessionStorage.setItem('apiLogs', JSON.stringify(apiLogs));
        } catch (e) {}
      }
      
      let response;
      try {
        response = await fetch(url, config);
      } catch (fetchError) {
        // Check if it's a CORS error
        if (fetchError.message.includes('CORS') || fetchError.message.includes('Failed to fetch') || fetchError.name === 'TypeError') {
          console.error('❌ CORS ERROR DETECTED:', {
            error: fetchError.message,
            url,
            suggestion: 'The API may not allow requests from this origin. Consider using the Next.js API proxy route at /api/proxy/'
          });
          
          // Store CORS error for debugging
          if (typeof window !== 'undefined') {
            try {
              const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
              apiLogs.push({ 
                type: 'cors_error', 
                timestamp: new Date().toISOString(), 
                error: fetchError.message,
                url,
                suggestion: 'Use /api/proxy/ route instead'
              });
              sessionStorage.setItem('apiLogs', JSON.stringify(apiLogs));
            } catch (e) {}
          }
        }
        throw fetchError;
      }

      const responseLog = { status: response.status, statusText: response.statusText, ok: response.ok };
      console.log('API Response:', responseLog);
      
      // Log response headers for comparison with Postman
      const responseHeaders = {};
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });
      console.log('Response Headers:', responseHeaders);
      
      // Store response in sessionStorage
      if (typeof window !== 'undefined') {
        try {
          const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
          apiLogs.push({ type: 'response', timestamp: new Date().toISOString(), ...responseLog });
          if (apiLogs.length > 100) apiLogs.shift();
          sessionStorage.setItem('apiLogs', JSON.stringify(apiLogs));
        } catch (e) {}
      }

      if (!response.ok) {
        // Don't redirect on login endpoint errors
        if (response.status === 401 && !endpoint.includes('/authenticate/login')) {
          // Token expired or invalid for authenticated requests
          this.removeToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          throw new Error('Unauthorized');
        }

        let errorData = {};
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json();
          } catch (e) {
            console.error('Failed to parse error response as JSON:', e);
            errorData = { parseError: e.message };
          }
        } else {
          const text = await response.text();
          errorData = { message: text || `HTTP ${response.status}: ${response.statusText}` };
        }
        
        const errorLog = { 
          endpoint, 
          status: response.status, 
          statusText: response.statusText,
          errorData,
          url,
          method: config.method
        };
        console.error('❌ API Error Response:', errorLog);
        console.error('Full error details:', {
          status: response.status,
          statusText: response.statusText,
          errorBody: errorData,
          requestUrl: url,
          requestMethod: config.method,
          requestHeaders: Object.keys(headers)
        });
        
        // Store error in sessionStorage
        if (typeof window !== 'undefined') {
          try {
            const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
            apiLogs.push({ type: 'error', timestamp: new Date().toISOString(), ...errorLog });
            if (apiLogs.length > 100) apiLogs.shift();
            sessionStorage.setItem('apiLogs', JSON.stringify(apiLogs));
          } catch (e) {}
        }
        
        const errorMessage = errorData.message || errorData.error || errorData.Message || `HTTP error! status: ${response.status}`;
        throw new Error(errorMessage);
      }

      const contentType = response.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text;
      }
      
      console.log('API Success Response:', data);
      return data;
    } catch (error) {
      const errorLog = { endpoint, error: error.message, stack: error.stack };
      console.error('API request failed:', errorLog);
      
      // Store network error in sessionStorage
      if (typeof window !== 'undefined') {
        try {
          const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
          apiLogs.push({ type: 'network_error', timestamp: new Date().toISOString(), ...errorLog });
          if (apiLogs.length > 100) apiLogs.shift();
          sessionStorage.setItem('apiLogs', JSON.stringify(apiLogs));
        } catch (e) {}
      }
      
      // Re-throw with more context
      if (error.message) {
        throw error;
      } else {
        throw new Error(`Network error: ${error.message || 'Failed to connect to server'}`);
      }
    }
  }

  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  // Specific API methods
  async login(username, password) {
    const response = await this.post('authenticate/login', {
      UserName: username,
      Password: password,
      RememberMe: false,
    });
    
    // Handle different possible response formats
    if (response.token) {
      this.setToken(response.token);
    } else if (response.accessToken) {
      this.setToken(response.accessToken);
    } else if (response.data && response.data.token) {
      this.setToken(response.data.token);
    } else if (typeof response === 'string') {
      // If response is directly the token string
      this.setToken(response);
    }
    
    return response;
  }

  async logout() {
    this.removeToken();
  }

  async getUsers() {
    return this.get('employee/users');
  }

  async getHolidays() {
    return this.get('employee/holidays');
  }

  async getShippingStats() {
    return this.get('employee/shipping-stats');
  }

  async getCSRStats(location = 'MPK') {
    return this.get(`employee/csr-stats?location=${location}`);
  }
}

export default new ApiClient();


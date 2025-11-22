'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './page.module.css';

// Persistent console logging helper
const logToStorage = (message, data = null) => {
  const timestamp = new Date().toISOString();
  const logEntry = { timestamp, message, data };
  console.log(message, data);
  
  // Store in sessionStorage for debugging
  try {
    const logs = JSON.parse(sessionStorage.getItem('loginLogs') || '[]');
    logs.push(logEntry);
    // Keep only last 50 logs
    if (logs.length > 50) logs.shift();
    sessionStorage.setItem('loginLogs', JSON.stringify(logs));
  } catch (e) {
    // Ignore storage errors
  }
};

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  // Load previous logs on mount for debugging
  useEffect(() => {
    try {
      const logs = JSON.parse(sessionStorage.getItem('loginLogs') || '[]');
      if (logs.length > 0) {
        console.log('Previous login logs:', logs);
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setError('');
    setLoading(true);
    
    logToStorage('=== LOGIN ATTEMPT STARTED ===', { username });

    try {
      logToStorage('Calling login function...');
      const result = await login(username, password);
      logToStorage('Login result received:', result);

      if (result.success) {
        logToStorage('Login successful, will redirect in 500ms');
        // Delay redirect to allow logs to be saved
        setTimeout(() => {
          logToStorage('Redirecting to dashboard...');
          window.location.href = '/';
        }, 500);
        // Don't set loading to false here - let redirect happen
      } else {
        logToStorage('Login failed:', result.error);
        console.error('Login failed:', result.error);
        setError(result.error || 'Login failed');
        setLoading(false);
      }
    } catch (err) {
      logToStorage('Login exception caught:', err);
      console.error('Login error:', err);
      const errorMessage = err.message || 'Network error. Please try again.';
      setError(errorMessage);
      setLoading(false);
    }
  };

  const [showDebug, setShowDebug] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);

  const loadDebugLogs = () => {
    try {
      const logs = JSON.parse(sessionStorage.getItem('loginLogs') || '[]');
      const apiLogs = JSON.parse(sessionStorage.getItem('apiLogs') || '[]');
      setDebugLogs([...logs, ...apiLogs].sort((a, b) => 
        new Date(a.timestamp || 0) - new Date(b.timestamp || 0)
      ));
    } catch (e) {
      console.error('Failed to load debug logs:', e);
    }
  };

  const clearDebugLogs = () => {
    sessionStorage.removeItem('loginLogs');
    sessionStorage.removeItem('apiLogs');
    setDebugLogs([]);
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <h1 className={styles.title}>Employee Portal</h1>
        <h2 className={styles.subtitle}>Login</h2>
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {error && <div className={styles.error}>{error}</div>}
          <div className={styles.formGroup}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading} className={styles.submitButton}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #ddd' }}>
          <button 
            type="button"
            onClick={() => {
              setShowDebug(!showDebug);
              if (!showDebug) loadDebugLogs();
            }}
            style={{ 
              fontSize: '12px', 
              padding: '5px 10px', 
              background: '#f0f0f0', 
              border: '1px solid #ccc',
              cursor: 'pointer'
            }}
          >
            {showDebug ? 'Hide' : 'Show'} Debug Logs
          </button>
          {showDebug && (
            <div style={{ marginTop: '10px' }}>
              <button 
                type="button"
                onClick={clearDebugLogs}
                style={{ 
                  fontSize: '12px', 
                  padding: '5px 10px', 
                  background: '#ff6b6b', 
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  marginLeft: '10px'
                }}
              >
                Clear Logs
              </button>
              <div style={{ 
                marginTop: '10px', 
                maxHeight: '300px', 
                overflow: 'auto', 
                background: '#f9f9f9', 
                padding: '10px', 
                fontSize: '11px',
                fontFamily: 'monospace',
                border: '1px solid #ddd'
              }}>
                {debugLogs.length === 0 ? (
                  <div>No debug logs available</div>
                ) : (
                  debugLogs.map((log, idx) => (
                    <div key={idx} style={{ marginBottom: '5px', padding: '5px', background: log.type === 'error' ? '#ffe6e6' : log.type === 'response' ? '#e6f3ff' : '#fff' }}>
                      <strong>{log.timestamp || 'No timestamp'}</strong> - {log.type || 'log'}: {log.message || JSON.stringify(log)}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

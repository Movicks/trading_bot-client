import React, { useState, useEffect } from 'react';
import './App.css';

interface User {
  id: number;
  username: string;
  email: string;
}

interface LoginData {
  username: string;
  password: string;
}

interface SignupData {
  username: string;
  email: string;
  password: string;
}

interface BotStatus {
  is_running: boolean;
  is_trading_hours: boolean;
  portfolio_value: number;
  daily_pnl: number;
  active_positions: number;
  active_orders: number;
  error_count: number;
  last_error?: string;
  kill_switch_active: boolean;
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [botStatus, setBotStatus] = useState<BotStatus | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const API_BASE = 'http://localhost:8000';

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsLoggedIn(true);
      fetchBotStatus();
    }
  }, []);

  const fetchBotStatus = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE}/bot/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setBotStatus(data);
      }
    } catch (err) {
      console.error('Failed to fetch bot status:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const loginData: LoginData = {
      username: formData.get('username') as string,
      password: formData.get('password') as string
    };

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('authToken', data.access_token);
        setIsLoggedIn(true);
        fetchBotStatus();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const signupData: SignupData = {
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      password: formData.get('password') as string
    };

    // Basic password validation
    if (signupData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(signupData)
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('authToken', data.access_token);
        setIsLoggedIn(true);
        setShowSignup(false);
        fetchBotStatus();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Signup failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setIsLoggedIn(false);
    setUser(null);
    setBotStatus(null);
  };

  const startBot = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE}/bot/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchBotStatus();
      }
    } catch (err) {
      console.error('Failed to start bot:', err);
    }
  };

  const stopBot = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE}/bot/stop`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchBotStatus();
      }
    } catch (err) {
      console.error('Failed to stop bot:', err);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="auth-container">
        {!showSignup ? (
          <div className="auth-form">
            <h2>Trading Bot Login</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="username">Username:</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
              {error && <div className="error-message">{error}</div>}
            </form>
            <p className="auth-switch">
              Don't have an account?{' '}
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setShowSignup(true);
                  setError('');
                }}
              >
                Sign up here
              </button>
            </p>
          </div>
        ) : (
          <div className="auth-form">
            <h2>Create Account</h2>
            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label htmlFor="signup-username">Username:</label>
                <input
                  type="text"
                  id="signup-username"
                  name="username"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="signup-email">Email:</label>
                <input
                  type="email"
                  id="signup-email"
                  name="email"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="signup-password">Password:</label>
                <input
                  type="password"
                  id="signup-password"
                  name="password"
                  required
                  disabled={loading}
                  minLength={8}
                />
                <small>At least 8 characters</small>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
              {error && <div className="error-message">{error}</div>}
            </form>
            <p className="auth-switch">
              Already have an account?{' '}
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setShowSignup(false);
                  setError('');
                }}
              >
                Login here
              </button>
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Trading Bot Dashboard</h1>
        <button onClick={handleLogout} className="btn btn-secondary">
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        {botStatus && (
          <div className="status-grid">
            <div className="status-card">
              <h3>Bot Status</h3>
              <p className={`status ${botStatus.is_running ? 'running' : 'stopped'}`}>
                {botStatus.is_running ? 'Running' : 'Stopped'}
              </p>
            </div>
            <div className="status-card">
              <h3>Portfolio Value</h3>
              <p className="value">${botStatus.portfolio_value.toFixed(2)}</p>
            </div>
            <div className="status-card">
              <h3>Daily P&L</h3>
              <p className={`value ${botStatus.daily_pnl >= 0 ? 'positive' : 'negative'}`}>
                ${botStatus.daily_pnl.toFixed(2)}
              </p>
            </div>
            <div className="status-card">
              <h3>Active Positions</h3>
              <p className="value">{botStatus.active_positions}</p>
            </div>
            <div className="status-card">
              <h3>Active Orders</h3>
              <p className="value">{botStatus.active_orders}</p>
            </div>
            <div className="status-card">
              <h3>Trading Hours</h3>
              <p className={`status ${botStatus.is_trading_hours ? 'active' : 'inactive'}`}>
                {botStatus.is_trading_hours ? 'Active' : 'Closed'}
              </p>
            </div>
            <div className="status-card">
              <h3>Error Count</h3>
              <p className={`value ${botStatus.error_count > 0 ? 'negative' : ''}`}>
                {botStatus.error_count}
              </p>
            </div>
            {botStatus.kill_switch_active && (
              <div className="status-card">
                <h3>Kill Switch</h3>
                <p className="status negative">ACTIVE</p>
              </div>
            )}
          </div>
        )}

        <div className="controls">
          <button
            onClick={startBot}
            className="btn btn-success"
            disabled={botStatus?.is_running}
          >
            Start Bot
          </button>
          <button
            onClick={stopBot}
            className="btn btn-danger"
            disabled={!botStatus?.is_running}
          >
            Stop Bot
          </button>
          <button onClick={fetchBotStatus} className="btn btn-primary">
            Refresh Status
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;

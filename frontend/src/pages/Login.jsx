import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const DEMO_EMAIL = 'demo@producthub.com';
const DEMO_PASSWORD = 'demo1234';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      login({ _id: data._id, name: data.name, email: data.email }, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    setForm({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    try {
      const { data } = await api.post('/auth/login', {
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      });
      login({ _id: data._id, name: data.name, email: data.email }, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Demo account not found. Run: npm run seed in the backend folder first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">📦</div>
          <h1>Welcome Back</h1>
          <p>Sign in to manage your products</p>
        </div>

        {/* Demo Login Banner */}
        <div className="demo-banner">
          <div className="demo-banner-info">
            <span className="demo-tag">DEMO</span>
            <div>
              <p className="demo-label">Try the app instantly</p>
              <p className="demo-creds">demo@producthub.com · demo1234</p>
            </div>
          </div>
          <button
            id="demo-login-btn"
            className="btn btn-demo"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            {loading ? <span className="btn-spinner"></span> : '⚡ Demo Login'}
          </button>
        </div>

        <div className="auth-divider"><span>or sign in manually</span></div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            id="login-btn"
          >
            {loading ? <span className="btn-spinner"></span> : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}

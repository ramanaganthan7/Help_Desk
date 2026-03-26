import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/auth/login', { email, password });
      onLogin(res.data.user, res.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fill credentials and submit immediately
  const quickLogin = async (em, pw) => {
    setEmail(em);
    setPassword(pw);
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/auth/login', { email: em, password: pw });
      onLogin(res.data.user, res.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-2">🎫 Helpdesk</h2>
        <p className="text-center text-sm text-gray-500 mb-8">Sign in to manage support tickets</p>

        {/* Quick demo login */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-3">Demo Accounts</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => quickLogin('admin@helpdesk.com', 'admin123')}
              disabled={loading}
              className="flex flex-col items-center bg-white border border-blue-300 rounded-lg p-3 hover:bg-blue-50 transition-colors disabled:opacity-50"
            >
              <span className="text-2xl mb-1">👑</span>
              <span className="text-xs font-semibold text-blue-800">Admin</span>
              <span className="text-xs text-blue-600">admin@helpdesk.com</span>
            </button>
            <button
              onClick={() => quickLogin('employee@helpdesk.com', 'employee123')}
              disabled={loading}
              className="flex flex-col items-center bg-white border border-green-300 rounded-lg p-3 hover:bg-green-50 transition-colors disabled:opacity-50"
            >
              <span className="text-2xl mb-1">👤</span>
              <span className="text-xs font-semibold text-green-800">Employee</span>
              <span className="text-xs text-green-600">employee@helpdesk.com</span>
            </button>
          </div>
        </div>

        {/* Login form */}
        <div className="bg-white shadow rounded-lg p-8">
          <p className="text-sm font-medium text-gray-700 mb-4">Or sign in manually</p>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white py-2 rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            No account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-medium">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

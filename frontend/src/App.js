import axios from 'axios';
import { Navigate, Route, BrowserRouter as Router, Routes, Link } from 'react-router-dom';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import Register from './components/Register';
import TicketDetail from './components/TicketDetail';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';

// All API calls go to backend
axios.defaults.baseURL = 'http://localhost:3001/api';

// Attach JWT token to every request
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear session and redirect to login
axios.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

function AppContent() {
  const { user, loading, login, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      {user && (
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center space-x-6">
                <h1 className="text-xl font-bold text-gray-900">🎫 Helpdesk</h1>
                <Link to="/tickets" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
                  Tickets
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                    Dashboard
                  </Link>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-700">
                  {user.email}
                  <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    user.role === 'admin'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {user.role === 'admin' ? 'Admin' : 'Employee'}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="bg-red-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Routes>
          {/* Public */}
          <Route path="/login"    element={!user ? <Login onLogin={login} />    : <Navigate to="/tickets" replace />} />
          <Route path="/register" element={!user ? <Register />                 : <Navigate to="/tickets" replace />} />
          {/* Protected */}
          <Route path="/tickets"        element={user ? <TicketList user={user} />   : <Navigate to="/login" replace />} />
          <Route path="/tickets/:id"    element={user ? <TicketDetail user={user} /> : <Navigate to="/login" replace />} />
          <Route path="/create-ticket"  element={user ? <TicketForm user={user} />   : <Navigate to="/login" replace />} />
          <Route path="/admin"          element={user?.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/tickets" replace />} />
          {/* Default */}
          <Route path="/" element={<Navigate to={user ? '/tickets' : '/login'} replace />} />
          <Route path="*" element={<Navigate to={user ? '/tickets' : '/login'} replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <Router>
          <AppContent />
        </Router>
      </WebSocketProvider>
    </AuthProvider>
  );
}

export default App;

import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const TicketList = ({ user }) => {
  const navigate = useNavigate();
  const [tickets, setTickets]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [filters, setFilters]     = useState({ search: '', status: '', priority: '', category: '', userEmail: '' });

  useEffect(() => {
    fetchTickets();
    fetchCategories();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/tickets');
      setTickets(res.data);
      setError('');
    } catch (err) {
      setError('Failed to load tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/tickets/meta/categories');
      setCategories(res.data);
    } catch {}
  };

  const updateTicketStatus = async (ticketId, newStatus) => {
    try {
      await axios.put(`/tickets/${ticketId}`, { status: newStatus });
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));
    } catch {
      setError('Failed to update ticket status');
    }
  };

  const deleteTicket = async (ticketId) => {
    if (!window.confirm('Delete this ticket? This cannot be undone.')) return;
    try {
      await axios.delete(`/tickets/${ticketId}`);
      setTickets(prev => prev.filter(t => t.id !== ticketId));
    } catch {
      setError('Failed to delete ticket');
    }
  };

  // Client-side filtering
  const filtered = tickets.filter(t => {
    if (filters.status    && t.status    !== filters.status)    return false;
    if (filters.priority  && t.priority  !== filters.priority)  return false;
    if (filters.category  && t.category  !== filters.category)  return false;
    if (filters.userEmail && !t.user_email?.toLowerCase().includes(filters.userEmail.toLowerCase())) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!t.title?.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () => setFilters({ search: '', status: '', priority: '', category: '', userEmail: '' });

  const getPriorityBadge = p => ({
    high:   'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low:    'bg-green-100 text-green-800',
  }[p] || 'bg-gray-100 text-gray-800');

  const getStatusBadge = s => ({
    open:        'bg-blue-100 text-blue-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    resolved:    'bg-green-100 text-green-800',
    closed:      'bg-gray-100 text-gray-800',
  }[s] || 'bg-gray-100 text-gray-800');

  const getCategoryBadge = c => ({
    technical:       'bg-red-100 text-red-800',
    billing:         'bg-green-100 text-green-800',
    account:         'bg-purple-100 text-purple-800',
    feature_request: 'bg-blue-100 text-blue-800',
    bug_report:      'bg-orange-100 text-orange-800',
  }[c] || 'bg-gray-100 text-gray-800');

  const categoryLabel = name => categories.find(c => c.name === name)?.description || (name || 'general').replace(/_/g, ' ');
  const formatDate    = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user.role === 'admin' ? 'All Tickets' : 'My Tickets'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {filtered.length} ticket{filtered.length !== 1 ? 's' : ''}
            {filtered.length !== tickets.length && ` (filtered from ${tickets.length})`}
          </p>
        </div>
        <div className="flex gap-3">
          {user.role === 'admin' && (
            <button onClick={() => navigate('/admin')}
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">
              📊 Dashboard
            </button>
          )}
          <button onClick={() => navigate('/create-ticket')}
            className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors">
            + New Ticket
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="bg-white shadow-sm rounded-lg p-4 mb-4 flex gap-3 items-end border border-gray-200">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
          <input
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search by title or description..."
          />
        </div>
        <button onClick={resetFilters}
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-200 transition-colors border border-gray-300">
          Clear
        </button>
      </div>

      {/* Admin filters */}
      {user.role === 'admin' && (
        <div className="bg-white shadow-sm rounded-lg p-4 mb-6 border border-gray-200">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Advanced Filters</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">User Email</label>
              <input value={filters.userEmail} onChange={e => setFilters({ ...filters, userEmail: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Filter by user" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
              <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
              <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.name}>{c.description}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-sm">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="text-5xl mb-4">🎫</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No tickets found</h3>
          <p className="text-gray-500 text-sm mb-4">
            {tickets.length > 0 ? 'Try adjusting your filters.' : 'No tickets have been created yet.'}
          </p>
          <button onClick={() => navigate('/create-ticket')}
            className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-800">
            Create First Ticket
          </button>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  {user.role === 'admin' && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted By</th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map(ticket => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-900">
                        #{ticket.id} — {ticket.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 max-w-xs truncate">
                        {ticket.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getCategoryBadge(ticket.category)}`}>
                        {categoryLabel(ticket.category)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getPriorityBadge(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(ticket.status)}`}>
                        {ticket.status?.replace('_', ' ')}
                      </span>
                    </td>
                    {user.role === 'admin' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {ticket.user_email}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">
                      {formatDate(ticket.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/tickets/${ticket.id}`)}
                          className="text-blue-600 hover:text-blue-900 text-xs font-medium"
                        >
                          View
                        </button>
                        {user.role === 'admin' && (
                          <>
                            <select
                              value={ticket.status}
                              onChange={e => updateTicketStatus(ticket.id, e.target.value)}
                              className="text-xs border border-gray-300 rounded px-1.5 py-1 focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="open">Open</option>
                              <option value="in_progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                              <option value="closed">Closed</option>
                            </select>
                            <button
                              onClick={() => deleteTicket(ticket.id)}
                              className="text-red-500 hover:text-red-700 text-xs font-medium"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketList;

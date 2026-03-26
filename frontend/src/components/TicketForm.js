import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const TicketForm = ({ user }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'general' });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    axios.get('/tickets/meta/categories')
      .then(res => setCategories(res.data))
      .catch(() => setCategories([
        { id: 1, name: 'general',         description: 'General inquiries' },
        { id: 2, name: 'technical',       description: 'Technical support' },
        { id: 3, name: 'billing',         description: 'Billing issues' },
        { id: 4, name: 'account',         description: 'Account management' },
        { id: 5, name: 'feature_request', description: 'Feature requests' },
        { id: 6, name: 'bug_report',      description: 'Bug reports' },
      ]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.post('/tickets', form);
      setSuccess('Ticket created successfully! Redirecting...');
      setForm({ title: '', description: '', priority: 'medium', category: 'general' });
      setTimeout(() => navigate('/tickets'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = { high: 'text-red-600 bg-red-50', medium: 'text-yellow-600 bg-yellow-50', low: 'text-green-600 bg-green-50' };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow-sm rounded-lg border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">Create New Ticket</h1>
          <button onClick={() => navigate('/tickets')} className="text-sm text-gray-500 hover:text-gray-700">
            ← Back
          </button>
        </div>

        <div className="px-6 py-6">
          {error   && <div className="mb-4 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-sm">{error}</div>}
          {success && <div className="mb-4 bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief description of the issue"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority <span className="text-red-500">*</span></label>
                <select
                  value={form.priority}
                  onChange={e => setForm({ ...form, priority: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
                <span className={`mt-1 inline-block px-2 py-0.5 rounded text-xs font-medium ${priorityColors[form.priority]}`}>
                  {form.priority.charAt(0).toUpperCase() + form.priority.slice(1)} Priority
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category <span className="text-red-500">*</span></label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map(c => <option key={c.id} value={c.name}>{c.description}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-500">*</span></label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                required
                rows={6}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the issue in detail..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Provide as much detail as possible to help resolve this quickly.
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-gray-500">
                Submitting as: <strong>{user.email}</strong>
              </p>
              <div className="flex gap-3">
                <button type="button" onClick={() => navigate('/tickets')}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50">
                  {loading ? 'Creating...' : 'Create Ticket'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TicketForm;

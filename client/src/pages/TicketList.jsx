import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../api/client.js';
import { TicketStatusBadge } from '../components/TicketStatusBadge.jsx';
import toast from 'react-hot-toast';

export function TicketList() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    let url = '/api/tickets';
    if (statusFilter) url += `?status=${statusFilter}`;
    api(url)
      .then(setTickets)
      .catch((err) => toast.error(err.message || 'Failed to load tickets'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const canCreate = user?.role === 'student';

  return (
    <div className="page">
      <div className="page-header">
        <h1>{user?.role === 'student' ? 'My tickets' : 'Tickets'}</h1>
        {canCreate && (
          <Link to="/tickets/new" className="btn btn-primary">Report issue</Link>
        )}
      </div>
      {(user?.role === 'network_team' || user?.role === 'admin') && (
        <div className="filter-bar">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      )}
      {loading ? (
        <p className="loading">Loading...</p>
      ) : tickets.length === 0 ? (
        <p className="empty">No tickets found.</p>
      ) : (
        <div className="table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>PC IP</th>
                <th>Title</th>
                <th>Status</th>
                {(user?.role === 'network_team' || user?.role === 'admin') && <th>Reporter</th>}
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="id-cell">{t.id.slice(-6)}</td>
                  <td>{t.pc_ip}</td>
                  <td>{t.title}</td>
                  <td><TicketStatusBadge status={t.status} /></td>
                  {(user?.role === 'network_team' || user?.role === 'admin') && (
                    <td>{t.reporter?.name || '-'}</td>
                  )}
                  <td>{formatDate(t.created_at)}</td>
                  <td>
                    <Link to={`/tickets/${t.id}`} className="link">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatDate(d) {
  if (!d) return '-';
  const date = new Date(d);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

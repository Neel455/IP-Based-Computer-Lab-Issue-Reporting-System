import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { TicketStatusBadge } from '../components/TicketStatusBadge.jsx';
import toast from 'react-hot-toast';

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api('/api/dashboard/stats'),
      api('/api/tickets'),
    ])
      .then(([s, t]) => {
        setStats(s);
        setTickets(t);
      })
      .catch((err) => toast.error(err.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;
  if (!stats) return null;

  const avgMinutes = stats.avg_resolution_ms ? Math.round(stats.avg_resolution_ms / 60000) : 0;

  return (
    <div className="page">
      <h1>Faculty dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats.open}</span>
          <span className="stat-label">Open</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.in_progress}</span>
          <span className="stat-label">In progress</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.resolved}</span>
          <span className="stat-label">Resolved</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.resolved_today}</span>
          <span className="stat-label">Resolved today</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{avgMinutes} min</span>
          <span className="stat-label">Avg resolution time</span>
        </div>
      </div>
      <h2>Recent tickets</h2>
      {tickets.length === 0 ? (
        <p className="empty">No tickets.</p>
      ) : (
        <div className="table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>PC IP</th>
                <th>Title</th>
                <th>Status</th>
                <th>Created</th>
                <th>Resolution time</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td>{t.pc_ip}</td>
                  <td>{t.title}</td>
                  <td><TicketStatusBadge status={t.status} /></td>
                  <td>{formatDate(t.created_at)}</td>
                  <td>{resolutionTime(t)}</td>
                  <td><Link to={`/tickets/${t.id}`} className="link">View</Link></td>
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
  return new Date(d).toLocaleString();
}

function resolutionTime(t) {
  if (t.status !== 'resolved' || !t.resolved_at) return '-';
  const created = new Date(t.created_at).getTime();
  const resolved = new Date(t.resolved_at).getTime();
  const mins = Math.round((resolved - created) / 60000);
  return `${mins} min`;
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../api/client.js';
import { TicketStatusBadge } from '../components/TicketStatusBadge.jsx';
import toast from 'react-hot-toast';

export function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [resolution, setResolution] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api(`/api/tickets/${id}`)
      .then((data) => {
        setTicket(data);
        setStatus(data.status);
        setResolution(data.resolution || '');
      })
      .catch((err) => {
        toast.error(err.message || 'Failed to load ticket');
        navigate('/tickets');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const canUpdate = user?.role === 'network_team' || user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const updated = await api(`/api/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, resolution }),
      });
      setTicket(updated);
      toast.success('Ticket updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update ticket');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !ticket) return <div className="page"><p className="loading">Loading...</p></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Ticket {ticket.id.slice(-8)}</h1>
        <button type="button" className="btn" onClick={() => navigate('/tickets')}>Back to list</button>
      </div>
      <div className="ticket-detail">
        <div className="detail-row">
          <span className="label">PC IP</span>
          <span>{ticket.pc_ip}</span>
        </div>
        <div className="detail-row">
          <span className="label">Title</span>
          <span>{ticket.title}</span>
        </div>
        <div className="detail-row">
          <span className="label">Status</span>
          <TicketStatusBadge status={ticket.status} />
        </div>
        <div className="detail-row">
          <span className="label">Reporter</span>
          <span>{ticket.reporter?.name || '-'} ({ticket.reporter?.email || '-'})</span>
        </div>
        <div className="detail-row">
          <span className="label">Created</span>
          <span>{formatDate(ticket.created_at)}</span>
        </div>
        {ticket.description && (
          <div className="detail-row">
            <span className="label">Description</span>
            <p className="detail-desc">{ticket.description}</p>
          </div>
        )}
        {ticket.status === 'resolved' && ticket.resolution && (
          <div className="detail-row">
            <span className="label">Resolution</span>
            <p className="detail-desc">{ticket.resolution}</p>
          </div>
        )}
        {ticket.resolved_at && (
          <div className="detail-row">
            <span className="label">Resolved at</span>
            <span>{formatDate(ticket.resolved_at)}</span>
          </div>
        )}
      </div>
      {canUpdate && (
        <form className="ticket-update-form" onSubmit={handleUpdate}>
          <h3>Update ticket</h3>
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <label>Resolution (optional)</label>
          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            rows={3}
            placeholder="Resolution notes..."
          />
          <button type="submit" disabled={updating}>
            {updating ? 'Updating...' : 'Update'}
          </button>
        </form>
      )}
    </div>
  );
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString();
}

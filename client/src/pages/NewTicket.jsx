import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

const IPv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

function isValidIP(ip) {
  return typeof ip === 'string' && IPv4Regex.test(ip.trim());
}

export function NewTicket() {
  const [pc_ip, setPcIp] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidIP(pc_ip)) {
      toast.error('Please enter a valid IPv4 address');
      return;
    }
    setSubmitting(true);
    try {
      await api('/api/tickets', {
        method: 'POST',
        body: JSON.stringify({ pc_ip: pc_ip.trim(), title: title.trim(), description: description.trim() }),
      });
      toast.success('Ticket submitted');
      navigate('/tickets');
    } catch (err) {
      toast.error(err.message || 'Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Report an issue</h1>
      <form className="ticket-form" onSubmit={handleSubmit}>
        <label>
          PC IP address <span className="required">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. 192.168.1.10"
          value={pc_ip}
          onChange={(e) => setPcIp(e.target.value)}
          required
        />
        <label>
          Title <span className="required">*</span>
        </label>
        <input
          type="text"
          placeholder="Short summary of the issue"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <label>Description (optional)</label>
        <textarea
          placeholder="More details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit ticket'}
        </button>
      </form>
    </div>
  );
}

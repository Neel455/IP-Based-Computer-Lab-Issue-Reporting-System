export function TicketStatusBadge({ status }) {
  const s = status || '';
  const map = {
    open: { label: 'Open', className: 'status-open' },
    in_progress: { label: 'In progress', className: 'status-in-progress' },
    resolved: { label: 'Resolved', className: 'status-resolved' },
  };
  const { label, className } = map[s] || { label: s, className: '' };
  return <span className={`badge ${className}`}>{label}</span>;
}

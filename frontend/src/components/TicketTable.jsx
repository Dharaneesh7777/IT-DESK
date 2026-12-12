import { Pencil, Trash2, Inbox } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './StatusBadge';

function formatDate(isoString) {
  if (!isoString) return '—';
  const normalized = isoString.includes('T') ? isoString : `${isoString.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TicketTable({
  tickets,
  onEdit,
  onDelete,
  compact = false,
  emptyTitle = 'No tickets found',
  emptySubtitle = 'Create a new support ticket or adjust your search filters.',
}) {
  if (!tickets.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Inbox size={24} />
        </div>
        <h3 className="empty-state-title">{emptyTitle}</h3>
        <p className="empty-state-subtitle">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="tickets-table">
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Employee</th>
            {!compact && <th>Category</th>}
            <th>Priority</th>
            <th>Status</th>
            {!compact && <th>Assigned To</th>}
            {!compact && <th>Created</th>}
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>
                <div className="ticket-cell-main">
                  <span className="ticket-title" title={ticket.title}>
                    {ticket.title}
                  </span>
                  <span className="ticket-desc" title={ticket.description}>
                    {ticket.description}
                  </span>
                  <span className="ticket-id" title={ticket.id}>
                    #{ticket.id.slice(0, 8)}
                  </span>
                </div>
              </td>
              <td>
                {ticket.created_by_name ? (
                  <div className="employee-cell">
                    <span className="employee-name">{ticket.created_by_name}</span>
                    <span className="employee-dept">{ticket.created_by_department}</span>
                  </div>
                ) : (
                  <span className="muted-dash">System</span>
                )}
              </td>
              {!compact && (
                <td>
                  <span className="category-chip">{ticket.category}</span>
                </td>
              )}
              <td>
                <PriorityBadge priority={ticket.priority} />
              </td>
              <td>
                <StatusBadge status={ticket.status} />
              </td>
              {!compact && (
                <td>
                  {ticket.assigned_to ? (
                    <span className="assigned-pill">{ticket.assigned_to}</span>
                  ) : (
                    <span className="muted-dash">Unassigned</span>
                  )}
                </td>
              )}
              {!compact && <td className="td-date">{formatDate(ticket.created_at)}</td>}
              <td className="td-actions">
                <div className="action-buttons">
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => onEdit(ticket)}
                    title="Edit & assign ticket"
                    aria-label={`Edit ${ticket.title}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn icon-action-danger"
                    onClick={() => onDelete(ticket)}
                    title="Delete ticket"
                    aria-label={`Delete ${ticket.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

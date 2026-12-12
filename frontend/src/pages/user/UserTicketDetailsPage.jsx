import { ArrowLeft, Calendar, Tag, UserCheck, MessageSquare } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';

function formatDate(isoString) {
  if (!isoString) return '—';
  const normalized = isoString.includes('T') ? isoString : `${isoString.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString();
}

export default function UserTicketDetailsPage({ ticket, onBack }) {
  if (!ticket) return null;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <button type="button" className="btn btn-ghost btn-sm back-link-btn" onClick={onBack}>
            <ArrowLeft size={15} />
            Back to My Tickets
          </button>
          <h1 className="page-title">{ticket.title}</h1>
          <p className="page-subtitle">
            Ticket ID: <code>{ticket.id}</code>
          </p>
        </div>
        <div className="page-actions">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      <div className="details-grid">
        <div className="card details-main-card">
          <div className="card-header">
            <h2 className="card-title">Ticket Description</h2>
          </div>
          <div className="details-body">
            <p className="details-description">{ticket.description}</p>
          </div>

          <div className="it-updates-box">
            <div className="it-updates-header">
              <MessageSquare size={16} />
              <span>IT Team Updates</span>
            </div>
            {ticket.it_notes ? (
              <p className="it-updates-content">{ticket.it_notes}</p>
            ) : (
              <p className="it-updates-empty">
                No IT team updates yet. Your ticket is in queue and will be updated once reviewed.
              </p>
            )}
          </div>
        </div>

        <div className="card settings-card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            Ticket Metadata
          </h2>
          <dl className="settings-list">
            <div className="settings-row">
              <dt className="inline-icon-text">
                <Tag size={14} />
                <span>Category</span>
              </dt>
              <dd>{ticket.category}</dd>
            </div>
            <div className="settings-row">
              <dt className="inline-icon-text">
                <UserCheck size={14} />
                <span>Assigned IT Specialist</span>
              </dt>
              <dd>{ticket.assigned_to || 'Unassigned'}</dd>
            </div>
            <div className="settings-row">
              <dt className="inline-icon-text">
                <Calendar size={14} />
                <span>Created</span>
              </dt>
              <dd>{formatDate(ticket.created_at)}</dd>
            </div>
            {ticket.updated_at && (
              <div className="settings-row">
                <dt className="inline-icon-text">
                  <Calendar size={14} />
                  <span>Last Updated</span>
                </dt>
                <dd>{formatDate(ticket.updated_at)}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}

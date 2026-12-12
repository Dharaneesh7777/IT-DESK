import { useMemo, useState } from 'react';
import { Search, Filter, Eye, Plus, RefreshCw, X, Inbox } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];

function formatDate(isoString) {
  if (!isoString) return '—';
  const normalized = isoString.includes('T') ? isoString : `${isoString.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function UserMyTicketsPage({
  tickets,
  isLoading,
  onViewTicket,
  onNavigateCreate,
  onRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredTickets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesQuery =
        !query ||
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [tickets, searchQuery, statusFilter]);

  const hasFilters = searchQuery.trim() !== '' || statusFilter !== 'All';

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tickets</h1>
          <p className="page-subtitle">
            View and track all support tickets submitted under your account.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={onNavigateCreate}>
            <Plus size={16} />
            New Ticket
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search my tickets by ID, subject, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <div className="select-wrap">
              <Filter size={14} className="select-icon" />
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {STATUS_FILTERS.map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>
            </div>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="table-meta-bar">
          <span>
            Showing <strong>{filteredTickets.length}</strong> of <strong>{tickets.length}</strong>{' '}
            tickets
          </span>
        </div>

        {!filteredTickets.length ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Inbox size={26} />
            </div>
            <h3 className="empty-state-title">
              {hasFilters ? 'No matching tickets' : 'You have no tickets yet'}
            </h3>
            <p className="empty-state-subtitle">
              {hasFilters
                ? 'Try clearing your search or status filter.'
                : 'Submit a new support ticket and it will appear here.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th className="th-actions">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <code className="serial-code">#{ticket.id.slice(0, 8)}</code>
                    </td>
                    <td>
                      <div className="ticket-cell-main">
                        <span className="ticket-title">{ticket.title}</span>
                        <span className="ticket-desc">{ticket.category}</span>
                      </div>
                    </td>
                    <td>
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="td-date">{formatDate(ticket.created_at)}</td>
                    <td className="td-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onViewTicket(ticket)}
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

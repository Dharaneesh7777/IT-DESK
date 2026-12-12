import { useMemo, useState } from 'react';
import { Plus, Search, Filter, RefreshCw, X } from 'lucide-react';
import TicketTable from '../components/TicketTable';

const STATUS_FILTERS = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_FILTERS = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function TicketsPage({
  tickets,
  isLoading,
  onOpenCreate,
  onEditTicket,
  onDeleteTicket,
  onRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filteredTickets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || ticket.priority === priorityFilter;
      const matchesQuery =
        !query ||
        ticket.title.toLowerCase().includes(query) ||
        ticket.description.toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query) ||
        ticket.id.toLowerCase().includes(query);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [tickets, searchQuery, statusFilter, priorityFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Ticket Management</h1>
          <p className="page-subtitle">
            Search, filter, create, update, and resolve IT support tickets.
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
          <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
            <Plus size={16} />
            Create Ticket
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
              placeholder="Search by title, description, category, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search tickets"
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
                aria-label="Filter by status"
              >
                {STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>
                    Status: {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="select-wrap">
              <select
                className="filter-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
              >
                {PRIORITY_FILTERS.map((priority) => (
                  <option key={priority} value={priority}>
                    Priority: {priority}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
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

        <TicketTable
          tickets={filteredTickets}
          onEdit={onEditTicket}
          onDelete={onDeleteTicket}
          emptyTitle={hasActiveFilters ? 'No matching tickets' : 'No tickets available'}
          emptySubtitle={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query and status/priority filters.'
              : 'Click "Create Ticket" to log a new support ticket.'
          }
        />
      </div>
    </div>
  );
}

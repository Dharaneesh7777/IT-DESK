import { CircleDot, Clock, CheckCircle2, Plus, Ticket, ArrowRight, RefreshCw } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';

export default function UserDashboardPage({
  user,
  tickets,
  isLoading,
  onNavigateCreate,
  onNavigateMyTickets,
  onViewTicket,
  onRefresh,
}) {
  const openCount = tickets.filter((t) => t.status === 'Open').length;
  const progressCount = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;
  const recentTickets = tickets.slice(0, 5);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user.name}</h1>
          <p className="page-subtitle">
            {user.department} Department · Submit IT support requests and track live resolution
            updates.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw size={15} className={isLoading ? 'spin' : ''} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={onNavigateCreate}>
            <Plus size={15} />
            Create Support Ticket
          </button>
        </div>
      </div>

      <section className="user-stats-grid" aria-label="My Ticket Metrics">
        <StatCard
          title="My Open Tickets"
          value={openCount}
          subtitle="Waiting for IT review"
          icon={CircleDot}
          tone="amber"
        />
        <StatCard
          title="In Progress"
          value={progressCount}
          subtitle="Being handled by IT team"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          title="Resolved Tickets"
          value={resolvedCount}
          subtitle="Completed support requests"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Total Requests"
          value={tickets.length}
          subtitle="All tickets submitted by you"
          icon={Ticket}
          tone="indigo"
        />
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Support Requests</h2>
            <p className="card-subtitle">Select any ticket to view status and IT team updates</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onNavigateMyTickets}>
            View My Tickets
            <ArrowRight size={14} />
          </button>
        </div>

        {!recentTickets.length ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Ticket size={24} />
            </div>
            <h3 className="empty-state-title">No support requests yet</h3>
            <p className="empty-state-subtitle">
              Need help with hardware, software, or network access? Create a support ticket to get
              started.
            </p>
          </div>
        ) : (
          <div className="user-recent-list">
            {recentTickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                className="user-recent-item"
                onClick={() => onViewTicket(ticket)}
              >
                <div className="user-recent-main">
                  <div className="user-recent-title">{ticket.title}</div>
                  <div className="user-recent-meta">
                    <span className="ticket-id">#{ticket.id.slice(0, 8)}</span>
                    <span>·</span>
                    <span>{ticket.category}</span>
                    {ticket.assigned_to && (
                      <>
                        <span>·</span>
                        <span>Assigned to {ticket.assigned_to}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="user-recent-badges">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

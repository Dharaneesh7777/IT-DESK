import {
  Ticket,
  CircleDot,
  Clock,
  CheckCircle2,
  Plus,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import TicketTable from '../components/TicketTable';

export default function DashboardPage({
  tickets,
  isLoading,
  onOpenCreate,
  onEditTicket,
  onDeleteTicket,
  onNavigateTickets,
  onRefresh,
}) {
  const totalTickets = tickets.length;
  const openTickets = tickets.filter((t) => t.status === 'Open').length;
  const inProgressTickets = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved').length;

  const recentTickets = tickets.slice(0, 5);

  const priorityCounts = ['Critical', 'High', 'Medium', 'Low'].map((level) => ({
    level,
    count: tickets.filter((t) => t.priority === level).length,
  }));

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">IT Operations Dashboard</h1>
          <p className="page-subtitle">
            Live overview of service desk workload, triage status, and priority distribution.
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
          <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
            <Plus size={15} />
            New Ticket
          </button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Ticket Summary Metrics">
        <StatCard
          title="Total Tickets"
          value={totalTickets}
          subtitle="All logged support requests"
          icon={Ticket}
          tone="indigo"
        />
        <StatCard
          title="Open Tickets"
          value={openTickets}
          subtitle="Awaiting triage or assignment"
          icon={CircleDot}
          tone="amber"
        />
        <StatCard
          title="In Progress"
          value={inProgressTickets}
          subtitle="Actively under investigation"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          title="Resolved Tickets"
          value={resolvedTickets}
          subtitle="Completed & verified fixes"
          icon={CheckCircle2}
          tone="green"
        />
      </section>

      <section className="dashboard-split">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Tickets</h2>
              <p className="card-subtitle">Latest 5 support requests from SQLite</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onNavigateTickets}>
              View All
              <ArrowRight size={14} />
            </button>
          </div>
          <TicketTable
            tickets={recentTickets}
            compact
            onEdit={onEditTicket}
            onDelete={onDeleteTicket}
            emptyTitle="No tickets logged yet"
            emptySubtitle="Click 'New Ticket' to create your first IT support ticket."
          />
        </div>

        <div className="card priority-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Priority Breakdown</h2>
              <p className="card-subtitle">Live distribution across severity</p>
            </div>
          </div>
          <div className="priority-list">
            {priorityCounts.map(({ level, count }) => {
              const pct = totalTickets > 0 ? Math.round((count / totalTickets) * 100) : 0;
              return (
                <div key={level} className="priority-row">
                  <div className="priority-row-top">
                    <span className="priority-name-wrap">
                      <span className={`priority-dot priority-dot-${level.toLowerCase()}`} />
                      <span className="priority-name">{level}</span>
                    </span>
                    <span className="priority-meta">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill progress-${level.toLowerCase()}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

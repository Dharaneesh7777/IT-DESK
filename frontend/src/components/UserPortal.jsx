import { useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Ticket,
  User,
  LogOut,
  Headphones,
  Menu,
  X,
} from 'lucide-react';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import UserCreateTicketPage from '../pages/user/UserCreateTicketPage';
import UserMyTicketsPage from '../pages/user/UserMyTicketsPage';
import UserTicketDetailsPage from '../pages/user/UserTicketDetailsPage';
import UserProfilePage from '../pages/user/UserProfilePage';

const USER_NAV = [
  { id: 'dashboard', label: 'User Dashboard', icon: LayoutDashboard },
  { id: 'create', label: 'Create Ticket', icon: PlusCircle },
  { id: 'tickets', label: 'My Tickets', icon: Ticket },
  { id: 'profile', label: 'My Profile', icon: User },
];

export default function UserPortal({
  user,
  tickets,
  isLoading,
  isSubmitting,
  onCreateTicket,
  onRefresh,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || null;

  const handleViewTicket = (ticket) => {
    setSelectedTicketId(ticket.id);
    setActiveTab('details');
    setMobileMenuOpen(false);
  };

  const handleCreateSubmit = async (payload) => {
    const created = await onCreateTicket(payload);
    if (created) {
      setSelectedTicketId(created.id);
      setActiveTab('details');
      return true;
    }
    return false;
  };

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="user-portal-shell">
      <header className="user-topbar">
        <div className="user-topbar-inner">
          <div className="user-brand-wrap">
            <button
              type="button"
              className="icon-btn user-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="user-brand">
              <div className="user-brand-icon">
                <Headphones size={20} />
              </div>
              <div>
                <div className="user-brand-title">IT DESK</div>
                <div className="user-brand-subtitle">Employee Support Portal</div>
              </div>
            </div>
          </div>

          <nav className="user-topnav" aria-label="Employee Portal Navigation">
            {USER_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id || (activeTab === 'details' && item.id === 'tickets');
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`user-nav-btn ${isActive ? 'user-nav-btn-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="user-topbar-right">
            <div className="user-chip">
              <span className="user-chip-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span>
              <div className="user-chip-info">
                <span className="user-chip-name">{user.name}</span>
                <span className="user-chip-dept">{user.department}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onLogout}
              title="Sign out"
            >
              <LogOut size={15} />
              <span className="hide-sm">Sign Out</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="user-mobile-nav">
            {USER_NAV.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id || (activeTab === 'details' && item.id === 'tickets');
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`user-nav-btn ${isActive ? 'user-nav-btn-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="user-main-content">
        {activeTab === 'dashboard' && (
          <UserDashboardPage
            user={user}
            tickets={tickets}
            isLoading={isLoading}
            onNavigateCreate={() => setActiveTab('create')}
            onNavigateMyTickets={() => setActiveTab('tickets')}
            onViewTicket={handleViewTicket}
            onRefresh={onRefresh}
          />
        )}
        {activeTab === 'create' && (
          <UserCreateTicketPage
            onSubmit={handleCreateSubmit}
            isSubmitting={isSubmitting}
            onCancel={() => setActiveTab('dashboard')}
          />
        )}
        {activeTab === 'tickets' && (
          <UserMyTicketsPage
            tickets={tickets}
            isLoading={isLoading}
            onViewTicket={handleViewTicket}
            onNavigateCreate={() => setActiveTab('create')}
            onRefresh={onRefresh}
          />
        )}
        {activeTab === 'details' && (
          <UserTicketDetailsPage
            ticket={selectedTicket}
            onBack={() => setActiveTab('tickets')}
          />
        )}
        {activeTab === 'profile' && <UserProfilePage user={user} />}
      </main>
    </div>
  );
}

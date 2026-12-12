import {
  LayoutDashboard,
  Ticket,
  HardDrive,
  Settings,
  ShieldCheck,
  LogOut,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tickets', label: 'Tickets', icon: Ticket },
  { id: 'assets', label: 'Assets', icon: HardDrive },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  backendStatus,
  ticketCount,
  assetCount,
  user,
  onLogout,
}) {
  const handleNavClick = (tabId) => {
    onSelectTab(tabId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="brand-title">IT DESK</div>
              <div className="brand-subtitle">Operations Console</div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">IT Admin Workspace</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count =
              item.id === 'tickets' ? ticketCount : item.id === 'assets' ? assetCount : null;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {count !== null && <span className="nav-badge">{count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user-box">
              <div className="sidebar-user-meta">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-role">IT_ADMIN · {user.department}</span>
              </div>
              <button
                type="button"
                className="sidebar-logout-btn"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}

          <div className="health-pill">
            <span
              className={`health-dot ${
                backendStatus === 'connected' ? 'health-dot-ok' : 'health-dot-err'
              }`}
            />
            <div className="health-text">
              <span className="health-title">
                API {backendStatus === 'connected' ? 'Online' : 'Offline'}
              </span>
              <span className="health-url">localhost:8080</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

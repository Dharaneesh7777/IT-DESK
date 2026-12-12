import { useCallback, useEffect, useState } from 'react';
import { Menu, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import UserPortal from './components/UserPortal';
import TicketFormModal from './components/TicketFormModal';
import AssetFormModal from './components/AssetFormModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ToastContainer from './components/Toast';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';
import AssetsPage from './pages/AssetsPage';
import SettingsPage from './pages/SettingsPage';
import {
  checkHealth,
  clearAuthSession,
  createAsset,
  createTicket,
  deleteAsset,
  deleteTicket,
  extractErrorMessage,
  getAssets,
  getCurrentUser,
  getItStaff,
  getStoredToken,
  getStoredUser,
  getTickets,
  setUnauthorizedHandler,
  storeAuthSession,
  updateAsset,
  updateTicket,
} from './services/api';
import './App.css';

export default function App() {
  const [user, setUser] = useState(() => (getStoredToken() ? getStoredUser() : null));
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()));

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [assets, setAssets] = useState([]);
  const [itStaff, setItStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [backendStatus, setBackendStatus] = useState('disconnected');
  const [healthData, setHealthData] = useState(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);

  // Ticket modal state
  const [isTicketFormOpen, setIsTicketFormOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);

  // Asset modal state
  const [isAssetFormOpen, setIsAssetFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [isSubmittingAsset, setIsSubmittingAsset] = useState(false);

  // Shared delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleLogout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setTickets([]);
    setAssets([]);
    setItStaff([]);
    setActiveTab('dashboard');
    setLoadError('');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      handleLogout();
      addToast('Your session expired. Please sign in again.', 'error');
    });
    return () => setUnauthorizedHandler(null);
  }, [handleLogout, addToast]);

  const loadPortalData = useCallback(async (currentUser) => {
    if (!currentUser) return;
    setIsLoading(true);
    setLoadError('');
    try {
      if (currentUser.role === 'IT_ADMIN') {
        const [ticketList, assetList, staffList, health] = await Promise.all([
          getTickets(),
          getAssets(),
          getItStaff(),
          checkHealth(),
        ]);
        setTickets(Array.isArray(ticketList) ? ticketList : []);
        setAssets(Array.isArray(assetList) ? assetList : []);
        setItStaff(Array.isArray(staffList) ? staffList : []);
        setHealthData(health);
        setBackendStatus(health?.database === 'connected' ? 'connected' : 'disconnected');
      } else {
        const [ticketList, health] = await Promise.all([getTickets(), checkHealth()]);
        setTickets(Array.isArray(ticketList) ? ticketList : []);
        setAssets([]);
        setItStaff([]);
        setHealthData(health);
        setBackendStatus(health?.database === 'connected' ? 'connected' : 'disconnected');
      }
    } catch (error) {
      const msg = extractErrorMessage(error, 'Failed to load workspace data from the backend.');
      setLoadError(msg);
      setBackendStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Verify stored token on initial load / browser refresh
  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      return undefined;
    }

    async function restoreSession() {
      try {
        const verifiedUser = await getCurrentUser();
        if (!active) return;
        storeAuthSession(token, verifiedUser);
        setUser(verifiedUser);
        await loadPortalData(verifiedUser);
      } catch {
        if (!active) return;
        clearAuthSession();
        setUser(null);
      } finally {
        if (active) {
          setAuthChecking(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [loadPortalData]);

  const handleAuthenticated = async (token, authenticatedUser) => {
    storeAuthSession(token, authenticatedUser);
    setUser(authenticatedUser);
    setActiveTab('dashboard');
    addToast(`Welcome, ${authenticatedUser.name}!`);
    await loadPortalData(authenticatedUser);
  };

  const fetchHealth = useCallback(async () => {
    setIsCheckingHealth(true);
    try {
      const data = await checkHealth();
      setHealthData(data);
      setBackendStatus(data?.database === 'connected' ? 'connected' : 'disconnected');
    } catch {
      setHealthData(null);
      setBackendStatus('disconnected');
    } finally {
      setIsCheckingHealth(false);
    }
  }, []);

  // Ticket handlers
  const handleCreateUserTicket = async (payload) => {
    setIsSubmittingTicket(true);
    try {
      const created = await createTicket(payload);
      setTickets((prev) => [created, ...prev]);
      addToast(`Support ticket "${created.title}" submitted.`);
      return created;
    } catch (error) {
      addToast(extractErrorMessage(error, 'Failed to submit support ticket.'), 'error');
      return null;
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleOpenCreateTicket = () => {
    setEditingTicket(null);
    setIsTicketFormOpen(true);
  };

  const handleOpenEditTicket = (ticket) => {
    setEditingTicket(ticket);
    setIsTicketFormOpen(true);
  };

  const handleCloseTicketForm = () => {
    if (isSubmittingTicket) return;
    setIsTicketFormOpen(false);
    setEditingTicket(null);
  };

  const handleSubmitAdminTicket = async (payload) => {
    setIsSubmittingTicket(true);
    try {
      if (editingTicket) {
        const updated = await updateTicket(editingTicket.id, payload);
        setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        addToast(`Ticket "${updated.title}" updated successfully.`);
      } else {
        const created = await createTicket(payload);
        setTickets((prev) => [created, ...prev]);
        addToast(`Ticket "${created.title}" created successfully.`);
      }
      setIsTicketFormOpen(false);
      setEditingTicket(null);
      setLoadError('');
      setBackendStatus('connected');
    } catch (error) {
      addToast(extractErrorMessage(error, 'Failed to save ticket.'), 'error');
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Asset handlers
  const handleOpenCreateAsset = () => {
    setEditingAsset(null);
    setIsAssetFormOpen(true);
  };

  const handleOpenEditAsset = (asset) => {
    setEditingAsset(asset);
    setIsAssetFormOpen(true);
  };

  const handleCloseAssetForm = () => {
    if (isSubmittingAsset) return;
    setIsAssetFormOpen(false);
    setEditingAsset(null);
  };

  const handleSubmitAsset = async (payload) => {
    setIsSubmittingAsset(true);
    try {
      if (editingAsset) {
        const updated = await updateAsset(editingAsset.id, payload);
        setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        addToast(`Asset "${updated.asset_name}" updated successfully.`);
      } else {
        const created = await createAsset(payload);
        setAssets((prev) => [created, ...prev]);
        addToast(`Asset "${created.asset_name}" added successfully.`);
      }
      setIsAssetFormOpen(false);
      setEditingAsset(null);
      setLoadError('');
      setBackendStatus('connected');
    } catch (error) {
      addToast(extractErrorMessage(error, 'Failed to save asset.'), 'error');
    } finally {
      setIsSubmittingAsset(false);
    }
  };

  // Delete handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === 'ticket') {
        await deleteTicket(deleteTarget.item.id);
        setTickets((prev) => prev.filter((t) => t.id !== deleteTarget.item.id));
        addToast('Ticket deleted successfully.');
      } else {
        await deleteAsset(deleteTarget.item.id);
        setAssets((prev) => prev.filter((a) => a.id !== deleteTarget.item.id));
        addToast('Asset deleted successfully.');
      }
      setDeleteTarget(null);
    } catch (error) {
      addToast(extractErrorMessage(error, 'Failed to delete item.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (authChecking) {
    return (
      <div className="login-page">
        <div className="loading-panel">
          <Loader2 size={28} className="spin" />
          <p>Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginPage onAuthenticated={handleAuthenticated} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Portal 1: USER (Employee Side)
  if (user.role !== 'IT_ADMIN') {
    return (
      <>
        <UserPortal
          user={user}
          tickets={tickets}
          isLoading={isLoading}
          isSubmitting={isSubmittingTicket}
          onCreateTicket={handleCreateUserTicket}
          onRefresh={() => loadPortalData(user)}
          onLogout={handleLogout}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Portal 2: IT_ADMIN (IT Team Operations Console)
  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        backendStatus={backendStatus}
        ticketCount={tickets.length}
        assetCount={assets.length}
        user={user}
        onLogout={handleLogout}
      />

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <span className="mobile-topbar-title">IT DESK</span>
          <span
            className={`mobile-status-dot ${
              backendStatus === 'connected' ? 'health-dot-ok' : 'health-dot-err'
            }`}
            title={`Backend ${backendStatus}`}
          />
        </header>

        <main className="main-content">
          {loadError && (
            <div className="error-banner" role="alert">
              <div className="error-banner-left">
                <AlertTriangle size={18} />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => loadPortalData(user)}
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {isLoading && tickets.length === 0 && assets.length === 0 ? (
            <div className="loading-panel">
              <Loader2 size={28} className="spin" />
              <p>Loading IT DESK operations console...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardPage
                  tickets={tickets}
                  isLoading={isLoading}
                  onOpenCreate={handleOpenCreateTicket}
                  onEditTicket={handleOpenEditTicket}
                  onDeleteTicket={(item) => setDeleteTarget({ type: 'ticket', item })}
                  onNavigateTickets={() => setActiveTab('tickets')}
                  onRefresh={() => loadPortalData(user)}
                />
              )}
              {activeTab === 'tickets' && (
                <TicketsPage
                  tickets={tickets}
                  isLoading={isLoading}
                  onOpenCreate={handleOpenCreateTicket}
                  onEditTicket={handleOpenEditTicket}
                  onDeleteTicket={(item) => setDeleteTarget({ type: 'ticket', item })}
                  onRefresh={() => loadPortalData(user)}
                />
              )}
              {activeTab === 'assets' && (
                <AssetsPage
                  assets={assets}
                  isLoading={isLoading}
                  onOpenCreate={handleOpenCreateAsset}
                  onEditAsset={handleOpenEditAsset}
                  onDeleteAsset={(item) => setDeleteTarget({ type: 'asset', item })}
                  onRefresh={() => loadPortalData(user)}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsPage
                  backendStatus={backendStatus}
                  healthData={healthData}
                  onCheckHealth={fetchHealth}
                  isCheckingHealth={isCheckingHealth}
                />
              )}
            </>
          )}
        </main>
      </div>

      {isTicketFormOpen && (
        <TicketFormModal
          key={editingTicket ? editingTicket.id : 'create-ticket'}
          isOpen={isTicketFormOpen}
          onClose={handleCloseTicketForm}
          onSubmit={handleSubmitAdminTicket}
          initialTicket={editingTicket}
          itStaff={itStaff}
          isSubmitting={isSubmittingTicket}
        />
      )}

      {isAssetFormOpen && (
        <AssetFormModal
          key={editingAsset ? editingAsset.id : 'create-asset'}
          isOpen={isAssetFormOpen}
          onClose={handleCloseAssetForm}
          onSubmit={handleSubmitAsset}
          initialAsset={editingAsset}
          isSubmitting={isSubmittingAsset}
        />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.type === 'asset' ? 'Asset' : 'Ticket'}
        itemName={
          deleteTarget?.type === 'asset'
            ? deleteTarget?.item?.asset_name
            : deleteTarget?.item?.title
        }
        onClose={() => !isDeleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

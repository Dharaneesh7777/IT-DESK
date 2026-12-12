import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  RefreshCw,
  X,
  HardDrive,
  CheckCircle2,
  UserCheck,
  Wrench,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import AssetTable from '../components/AssetTable';

const STATUS_FILTERS = ['All', 'Available', 'Assigned', 'Maintenance', 'Retired'];
const TYPE_FILTERS = [
  'All',
  'Laptop',
  'Desktop',
  'Monitor',
  'Server',
  'Network Device',
  'Mobile Device',
  'Peripheral',
  'Software License',
];

export default function AssetsPage({
  assets,
  isLoading,
  onOpenCreate,
  onEditAsset,
  onDeleteAsset,
  onRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const totalAssets = assets.length;
  const availableAssets = assets.filter((a) => a.status === 'Available').length;
  const assignedAssets = assets.filter((a) => a.status === 'Assigned').length;
  const maintenanceAssets = assets.filter((a) => a.status === 'Maintenance').length;

  const filteredAssets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return assets.filter((asset) => {
      const matchesStatus = statusFilter === 'All' || asset.status === statusFilter;
      const matchesType = typeFilter === 'All' || asset.asset_type === typeFilter;
      const matchesQuery =
        !query ||
        asset.asset_name.toLowerCase().includes(query) ||
        asset.serial_number.toLowerCase().includes(query) ||
        asset.assigned_to.toLowerCase().includes(query) ||
        asset.department.toLowerCase().includes(query) ||
        asset.asset_type.toLowerCase().includes(query);

      return matchesStatus && matchesType && matchesQuery;
    });
  }, [assets, searchQuery, statusFilter, typeFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'All' || typeFilter !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setTypeFilter('All');
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">IT Asset Management</h1>
          <p className="page-subtitle">
            Track company hardware, serial numbers, assignments, and maintenance status.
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
            Add Asset
          </button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Asset Summary Metrics">
        <StatCard
          title="Total Assets"
          value={totalAssets}
          subtitle="Registered inventory items"
          icon={HardDrive}
          tone="indigo"
        />
        <StatCard
          title="Available"
          value={availableAssets}
          subtitle="Ready for deployment"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Assigned"
          value={assignedAssets}
          subtitle="Allocated to staff"
          icon={UserCheck}
          tone="blue"
        />
        <StatCard
          title="Maintenance"
          value={maintenanceAssets}
          subtitle="Under repair or inspection"
          icon={Wrench}
          tone="amber"
        />
      </section>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by asset name, serial number, assignee, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search assets"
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
                aria-label="Filter by asset status"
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
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by asset type"
              >
                {TYPE_FILTERS.map((type) => (
                  <option key={type} value={type}>
                    Type: {type}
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
            Showing <strong>{filteredAssets.length}</strong> of <strong>{assets.length}</strong>{' '}
            assets
          </span>
        </div>

        <AssetTable
          assets={filteredAssets}
          onEdit={onEditAsset}
          onDelete={onDeleteAsset}
          emptyTitle={hasActiveFilters ? 'No matching assets' : 'No assets registered yet'}
          emptySubtitle={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query and filters.'
              : 'Click "Add Asset" to register your first IT asset.'
          }
        />
      </div>
    </div>
  );
}

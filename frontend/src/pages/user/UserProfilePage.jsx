import { User, Mail, Building2, Shield } from 'lucide-react';

export default function UserProfilePage({ user }) {
  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Your employee account details stored in IT DESK.</p>
        </div>
      </div>

      <div className="card settings-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</div>
          <div>
            <h2 className="card-title">{user.name}</h2>
            <p className="card-subtitle">{user.email}</p>
          </div>
        </div>

        <dl className="settings-list">
          <div className="settings-row">
            <dt className="inline-icon-text">
              <User size={15} />
              <span>Full Name</span>
            </dt>
            <dd>{user.name}</dd>
          </div>
          <div className="settings-row">
            <dt className="inline-icon-text">
              <Mail size={15} />
              <span>Email Address</span>
            </dt>
            <dd>{user.email}</dd>
          </div>
          <div className="settings-row">
            <dt className="inline-icon-text">
              <Building2 size={15} />
              <span>Department</span>
            </dt>
            <dd>{user.department}</dd>
          </div>
          <div className="settings-row">
            <dt className="inline-icon-text">
              <Shield size={15} />
              <span>Account Role</span>
            </dt>
            <dd>
              <span className="badge badge-status-progress">{user.role}</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  ShieldCheck,
  Loader2,
  LogIn,
  UserPlus,
  AlertCircle,
  Eye,
  EyeOff,
  Ticket,
  HardDrive,
  Lock,
} from 'lucide-react';
import { extractErrorMessage, loginUser, registerUser } from '../services/api';

const DEPARTMENTS = [
  'Engineering',
  'Finance',
  'Human Resources',
  'Sales',
  'Marketing',
  'Support',
  'Operations',
];

const IS_DEV = import.meta.env.DEV;

export default function LoginPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState('Engineering');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data =
        mode === 'login'
          ? await loginUser(email.trim(), password)
          : await registerUser({
              name: name.trim(),
              email: email.trim(),
              password,
              department,
            });

      onAuthenticated(data.token, data.user);
    } catch (err) {
      setError(extractErrorMessage(err, 'Authentication failed. Please check your credentials.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dev-only convenience: populates email field only, never password or auto-submit
  const handleQuickFillEmail = (devEmail) => {
    setMode('login');
    setEmail(devEmail);
    setError('');
  };

  return (
    <div className="auth-split-shell">
      <section className="auth-brand-panel" aria-label="IT DESK Overview">
        <div className="auth-brand-grid-bg" aria-hidden="true" />

        <div className="auth-brand-top">
          <div className="auth-brand-logo">
            <div className="auth-logo-mark">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="auth-logo-name">IT DESK</div>
              <div className="auth-logo-sub">Enterprise Service Management</div>
            </div>
          </div>
        </div>

        <div className="auth-hero-copy">
          <span className="auth-hero-eyebrow">Internal IT Operations Platform</span>
          <h1 className="auth-hero-title">
            Unified helpdesk &amp; IT asset operations for modern teams.
          </h1>
          <p className="auth-hero-desc">
            Streamline employee support requests, enforce SLA triage workflows, and maintain full
            visibility across company hardware inventory from a single secure console.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <Ticket size={18} className="auth-feature-icon" />
              <div>
                <div className="auth-feature-title">Self-Service &amp; Triage</div>
                <div className="auth-feature-text">
                  Employees track requests in real time while IT specialists manage priorities and
                  assignments.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <HardDrive size={18} className="auth-feature-icon" />
              <div>
                <div className="auth-feature-title">Hardware Lifecycle Inventory</div>
                <div className="auth-feature-text">
                  Track serial numbers, department allocations, and maintenance status in SQLite.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <Lock size={18} className="auth-feature-icon" />
              <div>
                <div className="auth-feature-title">Role-Based Access Control</div>
                <div className="auth-feature-text">
                  JWT-authenticated APIs separate employee self-service from IT Admin operations.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          IT DESK Enterprise Console · Secured with JWT &amp; Bcrypt
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2 className="auth-form-title">
              {mode === 'login' ? 'Sign in to IT DESK' : 'Create Employee Account'}
            </h2>
            <p className="auth-form-subtitle">
              {mode === 'login'
                ? 'Enter your corporate credentials to access your portal.'
                : 'Register your employee profile to submit and track IT requests.'}
            </p>
          </div>

          <div className="login-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`login-tab ${mode === 'login' ? 'login-tab-active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              <LogIn size={15} />
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`login-tab ${mode === 'register' ? 'login-tab-active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              <UserPlus size={15} />
              Employee Registration
            </button>
          </div>

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {error && (
              <div className="form-error-banner inline-icon-text" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="auth-name" className="form-label">
                    Full Name <span className="required-mark">*</span>
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    placeholder="Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="auth-dept" className="form-label">
                    Department <span className="required-mark">*</span>
                  </label>
                  <select
                    id="auth-dept"
                    className="form-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    disabled={isSubmitting}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email" className="form-label">
                Work Email <span className="required-mark">*</span>
              </label>
              <input
                id="auth-email"
                type="email"
                className="form-input"
                placeholder="name@itdesk.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password" className="form-label">
                Password <span className="required-mark">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  disabled={isSubmitting}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 size={16} className="spin" />}
              {mode === 'login' ? 'Sign In' : 'Create Employee Account'}
            </button>
          </form>

          {IS_DEV && (
            <div className="dev-quickfill-bar">
              <span className="dev-quickfill-label">Dev quick-fill email:</span>
              <div className="dev-quickfill-actions">
                <button
                  type="button"
                  className="dev-chip-btn"
                  onClick={() => handleQuickFillEmail('employee@itdesk.local')}
                >
                  Employee
                </button>
                <button
                  type="button"
                  className="dev-chip-btn"
                  onClick={() => handleQuickFillEmail('admin@itdesk.local')}
                >
                  IT Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand-group">
            <div className="brand-mark" aria-hidden="true">
              T3
            </div>
            <div>
              <span className="brand-title">Text Analyzer</span>
              <span className="brand-subtitle">Techmiss3 AI Synthesis</span>
            </div>
          </div>

          <nav className="nav-links" aria-label="Primary">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Analyzer
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              History
            </NavLink>
          </nav>

          <div className="user-actions">
            <div className="user-pill" title={user?.email}>
              <span className="user-avatar" aria-hidden="true">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </span>
              <span className="user-name">{user?.name}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">{children}</main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>Techmiss3 Text Analyzer App</span>
          <span>10-Passage Synthesis • 150–250 Words/Input • ≤ 100 Words Output</span>
        </div>
      </footer>
    </div>
  );
}

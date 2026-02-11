import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">Lab Issue Reporting</Link>
        <nav className="layout-nav">
          {user?.role === 'student' && (
            <>
              <Link to="/tickets">My tickets</Link>
              <Link to="/tickets/new">Report issue</Link>
            </>
          )}
          {user?.role === 'network_team' && <Link to="/tickets">Tickets</Link>}
          {user?.role === 'faculty' && <Link to="/dashboard">Dashboard</Link>}
          {user?.role === 'admin' && (
            <>
              <Link to="/tickets">Tickets</Link>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/users">Users</Link>
            </>
          )}
          <span className="layout-user">{user?.name} ({user?.role})</span>
          <button type="button" onClick={handleLogout}>Logout</button>
        </nav>
      </header>
      <main className="layout-main">{children}</main>
    </div>
  );
}

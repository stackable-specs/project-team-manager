import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-base-200" data-theme="light">
      <nav className="navbar bg-base-100 shadow-sm px-4">
        <div className="flex-1">
          <Link to="/" className="btn btn-ghost text-xl font-bold">
            Team Manager
          </Link>
        </div>
        <div className="flex-none gap-2">
          {user && (
            <>
              <span className="text-sm hidden sm:block">{user.displayName}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <Outlet />
      </main>
    </div>
  );
}


import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const { user } = useAuth();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = React.useState(document.documentElement.classList.contains('dark'));
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      alert('Radar refreshed! 12 new listings found.');
    }, 1500);
  };

  const toggleTheme = () => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.remove('dark');
      setIsDarkMode(false);
    } else {
      root.classList.add('dark');
      setIsDarkMode(true);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0b1326]/80 backdrop-blur-md border-b border-solid border-[#f0f2f4] dark:border-[#2a343e] px-4 md:px-10 py-3">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="text-primary dark:text-primary-dark">
              <span className="material-symbols-outlined text-3xl">radar</span>
            </div>
            <h1 className="text-[#111418] dark:text-white text-lg font-bold leading-tight tracking-tight">Real Estate Radar</h1>
          </Link>
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium hover:text-primary dark:hover:text-primary-dark transition-colors ${isActive('/') ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}
            >
              Leads
            </Link>
            <Link
              to="/pipeline"
              className={`text-sm font-medium hover:text-primary dark:hover:text-primary-dark transition-colors ${isActive('/pipeline') ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}
            >
              Gestión
            </Link>
            <Link
              to="/analytics"
              className={`text-sm font-medium hover:text-primary dark:hover:text-primary-dark transition-colors ${isActive('/analytics') ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}
            >
              Analíticas
            </Link>
            <Link
              to="/automation"
              className={`text-sm font-medium hover:text-primary dark:hover:text-primary-dark transition-colors ${isActive('/automation') ? 'text-primary dark:text-primary-dark' : 'text-[#617589] dark:text-[#a9bad3]'}`}
            >
              Automatización
            </Link>
            {user?.email === 'drask390@gmail.com' && (
              <Link
                to="/admin/scraper"
                className={`text-sm font-black hover:text-primary transition-colors ${isActive('/admin/scraper') ? 'text-primary' : 'text-primary/70'}`}
              >
                Scraper Admin
              </Link>
            )}
          </nav>
        </div>

        {user?.email === 'drask390@gmail.com' && (
          <div className="flex flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#617589] text-xl">search</span>
              <input
                className="w-full h-10 pl-10 pr-4 rounded-lg border-none bg-[#f0f2f4] dark:bg-surface-dark text-[#111418] dark:text-white focus:ring-2 focus:ring-primary placeholder:text-[#617589]"
                placeholder="Search leads..."
                type="text"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 md:gap-4">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-full size-10 bg-[#f0f2f4] dark:bg-surface-dark text-[#617589] dark:text-white hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              {isDarkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          
          {user?.email === 'drask390@gmail.com' && (
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`hidden sm:flex items-center justify-center rounded-lg h-10 px-4 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white text-sm font-bold shadow-md hover:brightness-110 transition-all ${isRefreshing ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <span className={`material-symbols-outlined mr-2 text-xl ${isRefreshing ? 'animate-spin' : ''}`}>
                {isRefreshing ? 'sync' : 'refresh'}
              </span>
              <span>{isRefreshing ? 'Updating...' : 'Refresh Radar'}</span>
            </button>
          )}

          {/* Simple Mobile Menu Icon */}
          <button className="flex lg:hidden items-center justify-center size-10 text-[#111418] dark:text-white">
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>

          <LogoutButton />
        </div>
      </div>
    </header>
  );
};

const LogoutButton = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <button 
        onClick={async () => {
          await signOut();
          navigate('/login');
        }}
        className="flex items-center justify-center size-10 rounded-full bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
        title="Cerrar Sesión"
      >
        <span className="material-symbols-outlined">logout</span>
      </button>
      <div
        className="hidden md:flex h-10 px-4 rounded-full bg-primary/20 items-center justify-center text-primary text-xs font-black border-2 border-primary/20 tracking-tight"
      >
        {user.email?.split('@')[0] || 'User'}
      </div>
    </div>
  );
};

export default Header;

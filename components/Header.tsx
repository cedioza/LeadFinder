
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      alert('Radar refreshed! 12 new listings found.');
    }, 1500);
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#111418] border-b border-solid border-[#f0f2f4] dark:border-[#2a343e] px-4 md:px-10 py-3">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="text-primary">
              <span className="material-symbols-outlined text-3xl">radar</span>
            </div>
            <h1 className="text-[#111418] dark:text-white text-lg font-bold leading-tight tracking-tight">Real Estate Radar</h1>
          </Link>
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium hover:text-primary transition-colors ${isActive('/') ? 'text-primary' : ''}`}
            >
              Leads
            </Link>
            <Link
              to="/pipeline"
              className={`text-sm font-medium hover:text-primary transition-colors ${isActive('/pipeline') ? 'text-primary' : ''}`}
            >
              Pipeline
            </Link>
            <Link
              to="/analytics"
              className={`text-sm font-medium hover:text-primary transition-colors ${isActive('/analytics') ? 'text-primary' : ''}`}
            >
              Analytics
            </Link>
            <Link
              to="/fotocasa"
              className={`text-sm font-medium hover:text-primary transition-colors ${isActive('/fotocasa') ? 'text-primary' : ''}`}
            >
              Fotocasa
            </Link>
            <Link
              to="/settings"
              className={`text-sm font-medium hover:text-primary transition-colors ${isActive('/settings') ? 'text-primary' : ''}`}
            >
              Automation
            </Link>
          </nav>
        </div>

        <div className="flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#617589] text-xl">search</span>
            <input
              className="w-full h-10 pl-10 pr-4 rounded-lg border-none bg-[#f0f2f4] dark:bg-[#202936] text-[#111418] dark:text-white focus:ring-2 focus:ring-primary placeholder:text-[#617589]"
              placeholder="Search by area or keyword..."
              type="text"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`flex items-center justify-center rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all ${isRefreshing ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <span className={`material-symbols-outlined mr-2 text-xl ${isRefreshing ? 'animate-spin' : ''}`}>
              {isRefreshing ? 'sync' : 'refresh'}
            </span>
            <span className="hidden sm:inline">{isRefreshing ? 'Updating...' : 'Refresh Radar'}</span>
          </button>
          <div
            className="size-10 rounded-full bg-cover bg-center border-2 border-primary/20 cursor-pointer"
            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDh-ZfIthg_2ddztLK_X8a4RgTbkkAWtqr72my86KX82no8zScIa1eTYLL1HqEP-BsewaFuahCnDC4YL07XFiDpKunCJpADyvHWcWPMY1zQuP38w-4akmSSERhwHJ8x2AlKKe45iF3JG7MAJ17VK01AN3I76g52Ms4E7NgKIkY0eGHXhdbu67Jj_EsXFY5pgdnw2UDugq-pLzbbiS0o2Xmamr4eiv15Y7EDC72BCrgIEvuhPKqTi_zragPmImN1nbv7dFXHSEYBNQw")' }}
          ></div>
        </div>
      </div>
    </header>
  );
};

export default Header;

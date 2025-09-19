import React from 'react';
import OfflineBanner from './OfflineBanner';

interface LayoutProps {
  title?: string;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  setCurrentView: (view: string) => void;
  currentView: string;
  onSync?: () => Promise<void>;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({
  title,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  setCurrentView,
  currentView,
  onSync,
  children
}) => {
  const views = [
    { label: 'Dashboard', value: 'dashboard' },
    { label: 'Inventory', value: 'inventory' },
    { label: 'Inventory View', value: 'inventory-view' },
    { label: 'Projects', value: 'projects' },
    { label: 'Low Stock', value: 'low-stock' },
    { label: 'Bundles', value: 'bundles' },
    { label: 'Usage', value: 'usage' },
    { label: 'Transfers', value: 'transfers' },
    { label: 'Vans', value: 'vans' },
    { label: 'Reports', value: 'reports' }
  ];

  const handleNavClick = (view: string) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="app-wrapper fade-in" style={{ backgroundColor: 'var(--navy-blue)', minHeight: '100vh' }}>
      {/* Offline Banner */}
      <OfflineBanner onSync={onSync} />
      
      <header style={{ backgroundColor: 'var(--charcoal-gray)', padding: '1rem', color: 'var(--text-color)' }}>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--primary-purple)' }}>
              <span className="text-white font-bold text-xl">⚡</span>
            </div>
            <div>
              <h1 style={{ color: 'var(--primary-purple)', margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
                ElectriTrack
              </h1>
              <p style={{ color: 'var(--text-color)', margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>
                Inventory Management
              </p>
            </div>
          </div>
          
          {/* Mobile menu toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl transition-all duration-300"
            style={{ 
              background: 'var(--card-bg)', 
              border: '1px solid rgba(155, 93, 229, 0.3)',
              color: 'var(--text-color)'
            }}
          >
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar (desktop) */}
        <aside className="hidden md:flex flex-col w-72" style={{ backgroundColor: 'var(--charcoal-gray)', minHeight: 'calc(100vh - 80px)' }}>
          <div className="p-6 border-b" style={{ borderColor: 'rgba(155, 93, 229, 0.2)' }}>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--primary-purple)' }}>
                <span className="text-2xl">⚡</span>
              </div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>ElectriTrack Pro</p>
              <p className="text-xs" style={{ color: 'var(--text-color)', opacity: 0.6 }}>Professional Edition</p>
            </div>
          </div>
          <nav className="flex-1 p-6 space-y-3">
            {views.map(view => (
              <button
                key={view.value}
                onClick={() => handleNavClick(view.value)}
                className="w-full text-left px-6 py-4 rounded-xl transition-all duration-300 font-medium hover:scale-102 active:scale-98 group"
                style={{
                  backgroundColor: currentView === view.value ? 'var(--primary-purple)' : 'var(--card-bg)',
                  color: currentView === view.value ? 'white' : 'var(--text-color)',
                  border: currentView === view.value ? 'none' : '1px solid rgba(155, 93, 229, 0.2)',
                  transform: currentView === view.value ? 'scale(1.03)' : 'scale(1)',
                  boxShadow: currentView === view.value ? '0 4px 12px rgba(155, 93, 229, 0.3)' : 'none'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {currentView === view.value && <span className="mr-3 text-lg">▶</span>}
                    <span className="group-hover:translate-x-1 transition-transform">{view.label}</span>
                  </div>
                  {currentView === view.value && (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  )}
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile menu drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed top-20 left-0 w-full z-40 px-6 py-4" style={{ backgroundColor: 'var(--charcoal-gray)' }}>
            {views.map(view => (
              <button
                key={view.value}
                onClick={() => handleNavClick(view.value)}
                className="block w-full text-left px-6 py-4 rounded-xl mb-3 transition-all duration-300 font-medium"
                style={{
                  backgroundColor: currentView === view.value ? 'var(--primary-purple)' : 'var(--card-bg)',
                  color: currentView === view.value ? 'white' : 'var(--text-color)',
                  border: currentView === view.value ? 'none' : '1px solid rgba(155, 93, 229, 0.2)',
                  transform: currentView === view.value ? 'scale(1.02)' : 'scale(1)',
                  boxShadow: currentView === view.value ? '0 4px 12px rgba(155, 93, 229, 0.3)' : 'none'
                }}
              >
                {currentView === view.value && <span className="mr-2">▶</span>}
                {view.label}
              </button>
            ))}
          </div>
        )}

        {/* Main content */}
        <main className="main-content flex-1" style={{ padding: '1rem' }}>
          {title && (
            <h1 className="text-4xl font-bold mb-8" style={{ color: 'var(--text-color)' }}>
              {title}
            </h1>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
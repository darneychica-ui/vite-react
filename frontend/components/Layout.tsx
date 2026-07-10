import React from 'react';
import { Menu, LogOut, Search } from 'lucide-react';
import { ViewState, User } from '../types';
import { BrandLogo } from './BrandLogo';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  currentUser: User;
  onLogout: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, currentUser, onLogout, searchTerm, onSearchChange }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-gradient-to-r from-gray-100 to-gray-200 border-b-4 border-brand-orange shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            
            <div 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" 
              onClick={() => onNavigate('dashboard')}
              title="Ir al Inicio"
            >
              <BrandLogo className="w-16 h-16 sm:w-20 sm:h-20" />
              <div className="hidden sm:flex flex-col justify-center">
                <h1 
                  className="font-extrabold text-2xl tracking-tight text-brand-blue leading-none italic" 
                  style={{ textShadow: '2px 2px 0px white, -1px -1px 0px white, 1px -1px 0px white, -1px 1px 0px white' }}
                >
                  MUNDIAL DE
                </h1>
                <h1 
                  className="font-extrabold text-2xl tracking-tight text-brand-blue leading-none italic" 
                  style={{ textShadow: '2px 2px 0px white, -1px -1px 0px white, 1px -1px 0px white, -1px 1px 0px white' }}
                >
                  VENTANAS
                </h1>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-widest mt-1">
                  {currentUser.name === 'Comercial' ? 'COMERCIAL' : `${currentUser.title} - ${currentUser.name}`}
                </span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-2 flex-1 justify-center px-8">
               <div className="relative w-full max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar por cliente, doc, producto..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-10 w-full rounded-full border border-gray-300 py-1.5 text-sm focus:ring-brand-orange focus:border-brand-orange"
                  />
                </div>
            </div>

            <nav className="hidden md:flex items-center space-x-1">
              <button
                onClick={onLogout}
                className="ml-4 flex items-center gap-1 text-red-600 hover:text-red-800 font-bold text-sm px-2"
                title="Cerrar Sesión"
              >
                <LogOut size={18} /> Salir
              </button>
            </nav>

            <div className="md:hidden flex items-center gap-4">
              <button onClick={onLogout} className="text-red-600">
                <LogOut size={24} />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-brand-blue hover:text-brand-orange focus:outline-none"
              >
                <Menu size={28} />
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 shadow-inner px-4 py-3 space-y-3">
             <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10 w-full rounded-md border border-gray-300 py-2 text-sm focus:ring-brand-orange focus:border-brand-orange"
                />
              </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:m-0 print:max-w-none">
        {children}
      </main>
    </div>
  );
};

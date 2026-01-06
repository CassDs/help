import React, { useState } from 'react';
import { ViewState } from '../types';

interface LayoutProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setView, isDarkMode, toggleTheme, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Views that handle their own scrolling structure (full-height apps)
  const isFixedLayoutView = currentView === ViewState.TEACHER || currentView === ViewState.TCC;

  const NavItem = ({ view, icon, label }: { view: ViewState; icon: string; label: string }) => (
    <button
      onClick={() => {
        setView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center w-full px-4 py-3 mb-2 rounded-lg transition-colors ${
        currentView === view
          ? 'bg-brand-orange text-white font-medium shadow-md'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      <i className={`fas ${icon} w-6 text-center mr-3`}></i>
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#F7F9FA] dark:bg-gray-900 overflow-hidden transition-colors duration-300">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full transition-colors duration-300">
        <div className="p-6 flex items-center justify-center border-b border-gray-100 dark:border-gray-700">
          <i className="fas fa-graduation-cap text-brand-orange text-3xl mr-2"></i>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white tracking-tight">Help</h1>
        </div>
        
        <nav className="flex-1 px-4 py-6">
          <div className="mb-4 text-xs font-semibold text-gray-400 uppercase tracking-wider px-4">Menu Principal</div>
          <NavItem view={ViewState.HOME} icon="fa-home" label="Início / Perguntas" />
          <NavItem view={ViewState.TEACHER} icon="fa-chalkboard-teacher" label="Modo Professor" />
          <NavItem view={ViewState.TCC} icon="fa-book-open" label="Meu TCC" />
          <NavItem view={ViewState.MATERIALS} icon="fa-folder-open" label="Materiais" />
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700 space-y-4">
           {/* Dark Mode Toggle */}
           <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <i className={`fas ${isDarkMode ? 'fa-sun text-yellow-400' : 'fa-moon text-gray-600'}`}></i>
            <span className="text-sm font-medium">{isDarkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>

          <div className="bg-brand-orange/10 dark:bg-brand-orange/20 p-4 rounded-xl">
            <h3 className="text-sm font-bold text-brand-orange mb-1">Premium</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">Tenha respostas ilimitadas e gere TCCs completos.</p>
            <button 
              onClick={() => setShowPremiumModal(true)}
              className="w-full bg-brand-orange text-white text-xs font-bold py-2 rounded-lg hover:bg-orange-600 transition"
            >
              Seja Premium
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shrink-0 transition-colors duration-300">
          <div className="flex items-center">
             <i className="fas fa-graduation-cap text-brand-orange text-2xl mr-2"></i>
             <span className="font-bold text-xl text-gray-800 dark:text-white">Help</span>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={toggleTheme}
              className="text-gray-600 dark:text-gray-300 p-2 focus:outline-none"
            >
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-xl`}></i>
            </button>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 dark:text-gray-300 p-2 focus:outline-none"
            >
              <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
            </button>
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 w-full bg-white dark:bg-gray-800 z-50 border-b border-gray-200 dark:border-gray-700 shadow-xl p-4 md:hidden">
            <nav>
              <NavItem view={ViewState.HOME} icon="fa-home" label="Início" />
              <NavItem view={ViewState.TEACHER} icon="fa-chalkboard-teacher" label="Modo Professor" />
              <NavItem view={ViewState.TCC} icon="fa-book-open" label="Meu TCC" />
              <NavItem view={ViewState.MATERIALS} icon="fa-folder-open" label="Materiais" />
              <div className="px-4 py-2">
                <button 
                  onClick={() => { setShowPremiumModal(true); setIsMobileMenuOpen(false); }}
                  className="w-full bg-brand-orange text-white font-bold py-3 rounded-lg hover:bg-orange-600 transition"
                >
                  Seja Premium
                </button>
              </div>
            </nav>
          </div>
        )}

        {/* Scrollable Content Area */}
        {/* 
            FIX: For views like TeacherMode and TCCBuilder which have their own internal scrolling 
            (sidebars, chat windows), we disable the main layout scrolling (overflow-hidden).
            For other views like Home and Materials that rely on page scrolling, we keep overflow-y-auto.
        */}
        <div className={`flex-1 relative ${isFixedLayoutView ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          {children}
        </div>
      </main>

      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative transition-colors">
            <button 
              onClick={() => setShowPremiumModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-white"
            >
              <i className="fas fa-times text-2xl"></i>
            </button>

            <div className="p-8 text-center">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Invista no seu Futuro</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-10">Escolha o plano ideal para acelerar seus estudos e seu TCC.</p>

              <div className="grid md:grid-cols-3 gap-6">
                {/* Plan 1 */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-2xl p-6 hover:shadow-lg transition flex flex-col items-center bg-gray-50 dark:bg-gray-900">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Básico</h3>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">R$ 15<span className="text-base font-normal text-gray-500">/mês</span></div>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-3 mb-8 text-left w-full px-4">
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Perguntas ilimitadas</li>
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Acesso a materiais básicos</li>
                    <li className="flex items-center text-gray-400"><i className="fas fa-times mr-2"></i> Assistente de TCC</li>
                  </ul>
                  <button className="w-full py-2 rounded-lg border-2 border-brand-orange text-brand-orange font-bold hover:bg-brand-orange hover:text-white transition mt-auto">
                    Escolher Básico
                  </button>
                </div>

                {/* Plan 2 - Featured */}
                <div className="border-2 border-brand-orange rounded-2xl p-6 shadow-xl relative flex flex-col items-center bg-white dark:bg-gray-800 transform md:-translate-y-4">
                  <div className="absolute -top-4 bg-brand-orange text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Mais Popular</div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Estudante Pro</h3>
                  <div className="text-4xl font-bold text-brand-orange mb-2">R$ 25<span className="text-base font-normal text-gray-500">/mês</span></div>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-3 mb-8 text-left w-full px-4">
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Tudo do Básico</li>
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Modo Professor Completo</li>
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Assistente de TCC (50 gerações/mês)</li>
                  </ul>
                  <button className="w-full py-3 rounded-lg bg-brand-orange text-white font-bold hover:bg-orange-600 transition mt-auto shadow-lg shadow-orange-200 dark:shadow-none">
                    Escolher Pro
                  </button>
                </div>

                {/* Plan 3 */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-2xl p-6 hover:shadow-lg transition flex flex-col items-center bg-gray-50 dark:bg-gray-900">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Acadêmico</h3>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">R$ 50<span className="text-base font-normal text-gray-500">/mês</span></div>
                  <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-3 mb-8 text-left w-full px-4">
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Tudo do Pro</li>
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Geração de TCC Ilimitada</li>
                    <li className="flex items-center"><i className="fas fa-check text-green-500 mr-2"></i> Revisão de Texto com IA Avançada</li>
                  </ul>
                  <button className="w-full py-2 rounded-lg border-2 border-brand-orange text-brand-orange font-bold hover:bg-brand-orange hover:text-white transition mt-auto">
                    Escolher Acadêmico
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
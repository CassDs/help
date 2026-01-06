import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Home from './views/Home';
import TCCBuilder from './views/TCCBuilder';
import Materials from './views/Materials';
import TeacherMode from './views/TeacherMode';
import { ViewState } from './types';

function App() {
  const [currentView, setView] = useState<ViewState>(ViewState.HOME);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check system preference or saved preference could go here
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const renderView = () => {
    switch (currentView) {
      case ViewState.HOME:
        return <Home />;
      case ViewState.TEACHER:
        return <TeacherMode />;
      case ViewState.TCC:
        return <TCCBuilder />;
      case ViewState.MATERIALS:
        return <Materials />;
      default:
        return <Home />;
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      setView={setView}
      isDarkMode={isDarkMode}
      toggleTheme={toggleTheme}
    >
      {renderView()}
    </Layout>
  );
}

export default App;
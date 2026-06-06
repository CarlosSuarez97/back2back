import { useEffect, useState } from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import LandingPage from './pages/LandingPage';
import { getAppTheme } from './theme/appTheme';
import MainPage from './pages/MainPage';
import NavBar from './components/NavBar';
import SearchPage from './pages/SearchPage';
import GameLibrary from './pages/GameLibrary';
import ProfilePage from './pages/ProfilePage';

const navItems = [
  { key: 'home', label: 'Home' },
  { key: 'findGames', label: 'Find Games' },
  { key: 'gamesLibrary', label: 'Games Library' },
  { key: 'profile', label: 'Profile' },
];

const getInitialMode = () => {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const storedMode = window.localStorage.getItem('back2back-theme-mode');

  if (storedMode === 'light' || storedMode === 'dark') {
    return storedMode;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

const getStoredUser = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const storedUser = window.localStorage.getItem('back2back-user');

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch (error) {
    return null;
  }
};

const getInitialPage = () => {
  if (typeof window === 'undefined') {
    return 'landing';
  }

  return window.localStorage.getItem('back2back-token') ? 'home' : 'landing';
};

const App = () => {
  const [mode, setMode] = useState(getInitialMode);
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  useEffect(() => {
    window.localStorage.setItem('back2back-theme-mode', mode);
  }, [mode]);

  const handleToggleMode = () => {
    setMode((currentMode) => (currentMode === 'light' ? 'dark' : 'light'));
  };

  const handleAuthenticated = (user) => {
    setCurrentUser(user);
    setCurrentPage('home');
  };

  const handleProfileUpdated = (user) => {
    setCurrentUser(user);
  };

  const handleNavigate = (pageKey) => {
    setCurrentPage(pageKey);
  };

  const handleLogout = () => {
    window.localStorage.removeItem('back2back-token');
    window.localStorage.removeItem('back2back-user');
    setCurrentUser(null);
    setCurrentPage('landing');
  };

  const renderCurrentPage = () => {
    if (currentPage === 'landing') {
      return (
        <LandingPage
          mode={mode}
          onToggleMode={handleToggleMode}
          onAuthenticated={handleAuthenticated}
        />
      );
    }

    if (currentPage === 'home') {
      return <MainPage user={currentUser} />;
    }

    if (currentPage === 'findGames') {
      return <SearchPage />;
    }

    if (currentPage === 'gamesLibrary') {
      return <GameLibrary />;
    }

    return (
      <ProfilePage
        onProfileDeleted={handleLogout}
        onProfileUpdated={handleProfileUpdated}
      />
    );
  };

  return (
    <ThemeProvider theme={getAppTheme(mode)}>
      <CssBaseline />
      {currentPage !== 'landing' ? (
        <Box>
          <NavBar
            currentPage={currentPage}
            mode={mode}
            navItems={navItems}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            onToggleMode={handleToggleMode}
          />
          {renderCurrentPage()}
        </Box>
      ) : (
        renderCurrentPage()
      )}
    </ThemeProvider>
  );
};

export default App;

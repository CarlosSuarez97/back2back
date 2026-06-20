import { useCallback, useEffect, useState } from 'react';
import { Box, CircularProgress, CssBaseline, Stack, ThemeProvider, Typography } from '@mui/material';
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
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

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

const hasStoredToken = () =>
  typeof window !== 'undefined' && Boolean(window.localStorage.getItem('back2back-token'));

const clearStoredSession = () => {
  window.localStorage.removeItem('back2back-token');
  window.localStorage.removeItem('back2back-user');
};

const App = () => {
  const [mode, setMode] = useState(getInitialMode);
  const [currentPage, setCurrentPage] = useState('landing');
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [isCheckingSession, setIsCheckingSession] = useState(hasStoredToken);

  useEffect(() => {
    window.localStorage.setItem('back2back-theme-mode', mode);
  }, [mode]);

  const handleSessionEnded = useCallback(() => {
    clearStoredSession();
    setCurrentUser(null);
    setCurrentPage('landing');
    setIsCheckingSession(false);
  }, []);

  useEffect(() => {
    const validateStoredSession = async () => {
      const token = window.localStorage.getItem('back2back-token');

      if (!token) {
        setIsCheckingSession(false);
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/api/auth/session`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const responseData = await response.json();

        if (!response.ok) {
          handleSessionEnded();
          return;
        }

        window.localStorage.setItem('back2back-user', JSON.stringify(responseData.user));
        setCurrentUser(responseData.user);
        setCurrentPage('home');
      } catch (error) {
        setCurrentUser(null);
        setCurrentPage('landing');
      } finally {
        setIsCheckingSession(false);
      }
    };

    validateStoredSession();
  }, [handleSessionEnded]);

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
    handleSessionEnded();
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
      return <MainPage user={currentUser} onSessionExpired={handleSessionEnded} />;
    }

    if (currentPage === 'findGames') {
      return <SearchPage onSessionExpired={handleSessionEnded} />;
    }

    if (currentPage === 'gamesLibrary') {
      return <GameLibrary onSessionExpired={handleSessionEnded} />;
    }

    return (
      <ProfilePage
        onProfileDeleted={handleLogout}
        onProfileUpdated={handleProfileUpdated}
        onSessionExpired={handleSessionEnded}
      />
    );
  };

  return (
    <ThemeProvider theme={getAppTheme(mode)}>
      <CssBaseline />
      {isCheckingSession ? (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            backgroundColor: 'background.default',
          }}
        >
          <Stack spacing={1.5} alignItems="center">
            <CircularProgress color="secondary" size={30} />
            <Typography color="text.secondary">Checking your session...</Typography>
          </Stack>
        </Box>
      ) : currentPage !== 'landing' ? (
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

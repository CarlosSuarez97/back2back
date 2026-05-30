import { useEffect, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import LandingPage from './pages/LandingPage';
import { getAppTheme } from './theme/appTheme';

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

const App = () => {
  const [mode, setMode] = useState(getInitialMode);

  useEffect(() => {
    window.localStorage.setItem('back2back-theme-mode', mode);
  }, [mode]);

  const handleToggleMode = () => {
    setMode((currentMode) => (currentMode === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeProvider theme={getAppTheme(mode)}>
      <CssBaseline />
      <LandingPage mode={mode} onToggleMode={handleToggleMode} />
    </ThemeProvider>
  );
};

export default App;

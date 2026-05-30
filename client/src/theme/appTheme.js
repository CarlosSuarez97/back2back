import { createTheme } from '@mui/material/styles';

export const getAppTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#A794F2' : '#3E19CF',
      },
      secondary: {
        main: mode === 'light' ? '#8266ED' : '#5934E7',
      },
      background: {
        default: mode === 'light' ? '#f6f1e4' : '#120f1e',
        paper: mode === 'light' ? 'rgba(255, 252, 245, 0.82)' : 'rgba(29, 24, 46, 0.84)',
      },
      text: {
        primary: mode === 'light' ? '#221b37' : '#f7f2ff',
        secondary: mode === 'light' ? '#5e5476' : '#d2c9f8',
      },
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
      h1: {
        fontSize: 'clamp(2.5rem, 7vw, 4.9rem)',
        fontWeight: 800,
        lineHeight: 0.95,
      },
      h2: {
        fontSize: 'clamp(1.5rem, 4vw, 2.2rem)',
        fontWeight: 700,
        lineHeight: 1.12,
      },
      h3: {
        lineHeight: 1.12,
      },
      h4: {
        lineHeight: 1.14,
      },
      h5: {
        lineHeight: 1.18,
      },
      h6: {
        lineHeight: 1.22,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.7,
      },
      button: {
        fontWeight: 700,
        textTransform: 'none',
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            minHeight: 56,
            paddingInline: 24,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backdropFilter: 'blur(12px)',
            borderRadius: 24,
          },
        },
      },
      MuiTypography: {
        styleOverrides: {
          root: {
            overflowWrap: 'anywhere',
          },
        },
      },
    },
  });

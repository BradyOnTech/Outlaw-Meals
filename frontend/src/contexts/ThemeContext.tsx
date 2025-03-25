import { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, Theme, PaletteMode } from '@mui/material';

type ThemeContextType = {
  mode: PaletteMode;
  toggleColorMode: () => void;
  theme: Theme;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

type ThemeProviderProps = {
  children: ReactNode;
};

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [mode, setMode] = useState<PaletteMode>('light');

  const toggleColorMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#2c3e50',
            light: '#3e5771',
            dark: '#1a2530',
            contrastText: '#fff',
          },
          secondary: {
            main: '#e74c3c',
            light: '#eb6b5e',
            dark: '#c0392b',
            contrastText: '#fff',
          },
          background: {
            default: mode === 'light' ? '#f9f9f9' : '#121212',
            paper: mode === 'light' ? '#fff' : '#1e1e1e',
          },
          text: {
            primary: mode === 'light' ? '#333333' : '#f5f5f5',
            secondary: mode === 'light' ? '#666666' : '#aaaaaa',
          },
          error: {
            main: '#c0392b',
          },
          warning: {
            main: '#f39c12',
          },
          info: {
            main: '#3498db',
          },
          success: {
            main: '#27ae60',
          },
        },
        typography: {
          fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
          h1: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
          },
          h2: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
          },
          h3: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 500,
          },
          h4: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 500,
          },
          h5: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 400,
          },
          h6: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 400,
          },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 4,
                textTransform: 'none',
                fontWeight: 500,
                padding: '8px 16px',
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                boxShadow: mode === 'light' 
                  ? '0 2px 8px rgba(0, 0, 0, 0.1)' 
                  : '0 2px 8px rgba(0, 0, 0, 0.3)',
              },
            },
          },
        },
      }),
    [mode]
  );

  const value = {
    mode,
    toggleColorMode,
    theme,
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

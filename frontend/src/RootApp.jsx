import { useMemo, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { AuthProvider } from './auth/AuthContext.jsx';
import App from './App';
import { getAppTheme } from './theme';

const RootApp = () => {
  const [mode, setMode] = useState('light');
  const theme = useMemo(() => getAppTheme(mode), [mode]);

  const toggleColorMode = () => {
    setMode((previousMode) => (previousMode === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <App mode={mode} onToggleColorMode={toggleColorMode} />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default RootApp;

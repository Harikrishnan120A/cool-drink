import { alpha, createTheme } from '@mui/material/styles';

export const getAppTheme = (mode) => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#31d0aa' : '#00796b',
      },
      secondary: {
        main: isDark ? '#ff8f00' : '#ef6c00',
      },
      background: {
        default: isDark ? '#071016' : '#f4fcfa',
        paper: isDark ? '#11202a' : '#ffffff',
      },
      text: {
        primary: isDark ? '#effefb' : '#10263f',
        secondary: isDark ? alpha('#effefb', 0.72) : '#35556f',
      },
    },
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: "'Space Grotesk', 'Manrope', sans-serif",
      h3: {
        fontWeight: 700,
        letterSpacing: '-0.03em',
      },
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h5: {
        fontWeight: 600,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            boxShadow: isDark
              ? '0 14px 28px rgba(0, 0, 0, 0.35)'
              : '0 14px 28px rgba(4, 70, 58, 0.08)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 14,
          },
        },
      },
    },
  });
};

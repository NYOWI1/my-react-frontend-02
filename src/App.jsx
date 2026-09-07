import { createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './Home';
import Item from './Item';
import LoginPage from './Login';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2563eb', dark: '#1d4ed8', light: '#dbeafe' },
    background: { default: '#f4f7fb', paper: '#ffffff' },
    text: { primary: '#172033', secondary: '#667085' },
    divider: '#e5eaf1'
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: { fontWeight: 750, letterSpacing: '-0.035em' },
    h6: { fontWeight: 700, letterSpacing: '-0.015em' },
    button: { fontWeight: 700, textTransform: 'none' }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, boxShadow: 'none', minHeight: 42, paddingInline: 18 }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 18, boxShadow: '0 24px 80px rgba(15, 23, 42, 0.22)' }
      }
    },
    MuiTextField: { defaultProps: { size: 'medium' } }
  }
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HashRouter>
        <Routes>
          <Route path='login' element={<LoginPage />} />
          <Route element={<Home />}>
            <Route index element={<Navigate to='/item' replace />} />
            <Route path='item' element={<Item />} />
          </Route>
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
}

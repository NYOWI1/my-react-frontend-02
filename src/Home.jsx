import { useContext, useEffect } from 'react';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { Button, CircularProgress } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { UserContext } from './context/UserContext';

export default function Home() {
  const navigate = useNavigate();
  const { user, isLoggedIn, isInitializing, logout } = useContext(UserContext);

  useEffect(() => {
    if (!isLoggedIn && !isInitializing) navigate('/login');
  }, [isLoggedIn, isInitializing, navigate]);

  if (isInitializing) {
    return (
      <div className='auth-loading' role='status'>
        <div className='brand-mark' aria-hidden='true'><Inventory2OutlinedIcon /></div>
        <CircularProgress size={24} />
        <span>Checking your session…</span>
      </div>
    );
  }

  if (!isLoggedIn) return null;

  const userLabel = user?.username || user?.email || 'Account';

  const onLogout = async () => {
    const didLogout = await logout();
    if (didLogout) navigate('/login', { replace: true });
  };

  return (
    <div className='app-shell'>
      <header className='topbar'>
        <div className='brand-mark' aria-hidden='true'>
          <Inventory2OutlinedIcon />
        </div>
        <div className='brand-copy'>
          <span className='brand-name'>Stockroom</span>
          <span className='brand-label'>Inventory workspace</span>
        </div>
        <div className='user-menu'>
          <div className='user-summary'>
            <span className='user-avatar'>{userLabel.charAt(0).toUpperCase()}</span>
            <span className='user-name'>{userLabel}</span>
          </div>
          <Button className='logout-button' color='inherit' startIcon={<LogoutRoundedIcon />} onClick={onLogout}>
            Log out
          </Button>
        </div>
      </header>

      <main className='page-shell'>
        <Outlet />
      </main>
    </div>
  );
}

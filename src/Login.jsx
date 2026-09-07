import { useContext, useEffect, useRef, useState } from 'react';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Alert, Button, Card, CardContent, CircularProgress, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { UserContext } from './context/UserContext';

export default function LoginPage() {
  const username = useRef(null);
  const password = useRef(null);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isLoggedIn, isLogInError, loginErrorMsg, isInitializing } = useContext(UserContext);

  useEffect(() => {
    if (isLoggedIn) navigate('/', { replace: true });
  }, [isLoggedIn, navigate]);

  const onLogin = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    await login(username.current.value, password.current.value);
    setIsSubmitting(false);
  };

  if (isInitializing) {
    return (
      <div className='auth-loading' role='status'>
        <div className='brand-mark' aria-hidden='true'><Inventory2OutlinedIcon /></div>
        <CircularProgress size={24} />
        <span>Checking your session…</span>
      </div>
    );
  }

  return (
    <main className='login-page'>
      <div className='login-backdrop' aria-hidden='true' />
      <Card className='login-card' elevation={0}>
        <CardContent className='login-card-content'>
          <div className='login-brand'>
            <div className='brand-mark' aria-hidden='true'><Inventory2OutlinedIcon /></div>
            <span>Stockroom</span>
          </div>

          <div className='login-heading'>
            <div className='login-lock' aria-hidden='true'><LockOutlinedIcon /></div>
            <Typography component='h1' variant='h4'>Welcome back</Typography>
            <Typography>Sign in to manage your inventory.</Typography>
          </div>

          <form className='login-form' onSubmit={onLogin}>
            <TextField
              required
              fullWidth
              autoFocus
              id='username'
              name='username'
              label='Username'
              autoComplete='username'
              inputRef={username}
            />
            <TextField
              required
              fullWidth
              type='password'
              id='password'
              name='password'
              label='Password'
              autoComplete='current-password'
              inputRef={password}
            />

            {isLogInError ? (
              <Alert severity='error' className='login-error'>{loginErrorMsg}</Alert>
            ) : null}

            <Button
              fullWidth
              type='submit'
              variant='contained'
              size='large'
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

import React, { useState } from 'react';
import { Container, Typography, TextField, Button, Alert, Box, Paper } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { login, adminLogin } from '../utils/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      const wantsAdmin = isAdmin || username.trim().toLowerCase() === 'admin';
      if (wantsAdmin) {
        // Admin login path
        const data = await adminLogin(username.trim(), password);
        if (data?.token) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('authUser');
          try {
            const tabId = sessionStorage.getItem('tabId') || Math.random().toString(36).slice(2);
            sessionStorage.setItem('tabId', tabId);
            localStorage.setItem('sessionOwner', tabId);
          } catch (_) { }
          localStorage.setItem('adminToken', data.token);
          navigate('/polls');
        }
      } else {
        // Regular user login path
        const res = await login(username.trim(), password);
        if (res?.token) {
          // Ensure admin session is cleared so only one is active
          localStorage.removeItem('adminToken');
          // Claim session ownership for this tab
          try {
            const tabId = sessionStorage.getItem('tabId') || Math.random().toString(36).slice(2);
            sessionStorage.setItem('tabId', tabId);
            localStorage.setItem('sessionOwner', tabId);
          } catch (_) { }
          localStorage.setItem('authToken', res.token);
          localStorage.setItem(
            'authUser',
            JSON.stringify({
              id: res.userId,
              name: res.name,
              username: res.username,
              email: res.email,
              role: res.role,
            })
          );
          navigate('/home');
        }
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper
        elevation={6}
        sx={{
          p: 5,
          borderRadius: 4,
          background: 'rgba(28, 8, 61, 0.85)',
          border: '1px solid rgba(255,77,141,0.25)',
          boxShadow: '0 6px 28px rgba(255,77,141,0.25)',
          color: 'white',
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            background: 'linear-gradient(135deg,#ff4d8d,#7c4dff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 3,
          }}
        >
          Login
        </Typography>

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: 2,
              background: 'rgba(255,77,141,0.1)',
              color: '#ff4d8d',
              fontWeight: 'bold',
            }}
          >
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            fullWidth
            variant="outlined"
            InputProps={{
              style: {
                color: 'white',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 8,
              },
            }}
            InputLabelProps={{ style: { color: '#bbb' } }}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                '&:hover fieldset': { borderColor: '#ff4d8d' },
                '&.Mui-focused fieldset': {
                  borderColor: '#ff4d8d',
                  boxShadow: '0 0 8px rgba(255,77,141,0.8)',
                },
              },
            }}
          />

          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            variant="outlined"
            InputProps={{
              style: {
                color: 'white',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 8,
              },
            }}
            InputLabelProps={{ style: { color: '#bbb' } }}
            sx={{
              mb: 3,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                '&:hover fieldset': { borderColor: '#ff4d8d' },
                '&.Mui-focused fieldset': {
                  borderColor: '#ff4d8d',
                  boxShadow: '0 0 8px rgba(255,77,141,0.8)',
                },
              },
            }}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <input
              type="checkbox"
              id="admin-toggle"
              checked={isAdmin}
              onChange={() => setIsAdmin(!isAdmin)}
              style={{ marginRight: 8 }}
              data-testid="admin-login-toggle"
            />
            <Typography variant="body2" sx={{ color: '#bbb' }}>Login as Admin</Typography>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              py: 1.5,
              fontWeight: 'bold',
              fontSize: '1rem',
              borderRadius: 3,
              background: 'linear-gradient(135deg,#ff4d8d,#7c4dff)',
              boxShadow: '0 4px 15px rgba(124,77,255,0.4)',
              transition: '0.3s',
              '&:hover': {
                background: 'linear-gradient(135deg,#ff66a6,#9a66ff)',
                boxShadow: '0 6px 25px rgba(255,77,141,0.7)',
              },
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" sx={{ color: '#bbb' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: '#ff4d8d', fontWeight: '600' }}>
              Register
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;

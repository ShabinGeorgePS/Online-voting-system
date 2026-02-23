
import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('authToken');
  const isAdminLoggedIn = !!localStorage.getItem('adminToken');

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    navigate('/home');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  const gradientButtonStyle = {
    background: 'linear-gradient(135deg, #2196f3, #9c27b0)',
    borderRadius: '30px',
    padding: '8px 18px',
    color: '#fff',
    fontWeight: '600',
    textTransform: 'none',
    boxShadow: '0 4px 12px rgba(156,39,176,0.4)',
    '&:hover': {
      boxShadow: '0 0 20px rgba(156,39,176,0.7), 0 0 30px rgba(33,150,243,0.6)',
      transform: 'scale(1.05)',
    },
  };
  const roleLabel = isAdminLoggedIn ? 'Admin' : (isLoggedIn ? (JSON.parse(localStorage.getItem('authUser') || '{}').role || 'User') : 'Guest');

  return (
    <AppBar position="static" sx={{ mb: 4, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)' }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
            Online Voting System
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }} data-testid="current-role">
            Role: {roleLabel}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* --- Buttons visible to everyone --- */}
          <Button sx={gradientButtonStyle} component={Link} to="/home">
            Home
          </Button>
          <Button sx={gradientButtonStyle} component={Link} to="/create">
            Create Poll
          </Button>
          <Button sx={gradientButtonStyle} component={Link} to="/polls">
            Public Polls
          </Button>

          {!isLoggedIn && !isAdminLoggedIn ? (
            <>
              <Button sx={gradientButtonStyle} component={Link} to="/login">
                Login
              </Button>
              <Button sx={gradientButtonStyle} component={Link} to="/register">
                Register
              </Button>

            </>
          ) : isLoggedIn ? (
            <>
              <Button sx={gradientButtonStyle} component={Link} to="/private">
                Private Polls
              </Button>
              <Button
                sx={{
                  ...gradientButtonStyle,
                  background: 'linear-gradient(135deg, #ff5252, #c62828)', // Red gradient for logout
                }}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button sx={gradientButtonStyle} component={Link} to="/private">
                Private Polls
              </Button>
              <Button
                sx={{
                  ...gradientButtonStyle,
                  background: 'linear-gradient(135deg, #ff8a65, #d84315)',
                }}
                onClick={handleAdminLogout}
              >
                Logout
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;

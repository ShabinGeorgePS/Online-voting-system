import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Box,
  ToggleButtonGroup,
  ToggleButton
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../utils/api';
import Confetti from 'react-confetti';
import { styled } from '@mui/material/styles';

const StyledToggleButton = styled(ToggleButton)(() => ({
  color: 'white',
  borderRadius: '30px !important',
  border: '1px solid rgba(255, 255, 255, 0.2) !important',
  background: 'rgba(255, 255, 255, 0.1)',
  padding: '10px 24px',
  margin: '0 8px',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.2)',
  },
  '&.Mui-selected': {
    color: 'white !important',
    transform: 'scale(1.05)',
  },
  '&.voter.Mui-selected': {
    background: 'linear-gradient(135deg, #ff4d8d, #ff8a80)',
    boxShadow: '0 0 15px rgba(255, 77, 141, 0.6)',
  },
  '&.creator.Mui-selected': {
    background: 'linear-gradient(135deg, #7c4dff, #4d73ff)',
    boxShadow: '0 0 15px rgba(124, 77, 255, 0.6)',
  },
}));

const Register = () => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('VOTER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !username.trim() || !email.trim() || !password) {
      setError('All fields are required');
      return;
    }
    setLoading(true);
    try {
      await register({ name: name.trim(), username: username.trim(), email: email.trim(), password, role });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate('/login');
      }, 3000);

    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        mt: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}
    >
      {success && <Confetti />}
      <Paper
        sx={{
          p: 4,
          borderRadius: 4,
          background: 'rgba(0,0,0,0.6)',
          boxShadow: '0 0 30px rgba(255, 0, 204, 0.4)',
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #ff00cc, #3333ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          REGISTER TO CONTINUE
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            sx={{ mb: 2, input: { color: 'white' }, label: { color: '#ccc' } }}
          />
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            fullWidth
            sx={{ mb: 2, input: { color: 'white' }, label: { color: '#ccc' } }}
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            sx={{ mb: 2, input: { color: 'white' }, label: { color: '#ccc' } }}
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            sx={{ mb: 2, input: { color: 'white' }, label: { color: '#ccc' } }}
          />

          <Typography variant="subtitle1" sx={{ mb: 1, color: '#aaa' }}>
            Role
          </Typography>

          <ToggleButtonGroup
            exclusive
            value={role}
            onChange={(_, val) => val && setRole(val)}
            sx={{ mb: 2, display: 'flex', justifyContent: 'center', border: 'none' }}
          >
            <StyledToggleButton value="VOTER" className="voter">
              Voter
            </StyledToggleButton>
            <StyledToggleButton value="CREATOR" className="creator">
              Creator
            </StyledToggleButton>
          </ToggleButtonGroup>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              mt: 2,
              py: 1.5,
              fontWeight: 'bold',
              borderRadius: '30px',
              background: 'linear-gradient(135deg, #ff00cc, #3333ff)',
              '&:hover': {
                boxShadow: '0 0 20px rgba(255,0,204,0.6)',
                transform: 'scale(1.05)',
              },
            }}
          >
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </form>

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" sx={{ color: '#ccc' }}>
            Already have an account? <Link to="/login" style={{ color: '#ff66ff' }}>Login</Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;
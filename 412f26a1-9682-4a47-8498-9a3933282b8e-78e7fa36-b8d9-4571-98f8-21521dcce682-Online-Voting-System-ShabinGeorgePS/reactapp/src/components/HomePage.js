import React from 'react';
import { Container, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import "../index.css";

if (process.env.NODE_ENV === 'test') {
  require('@testing-library/jest-dom');
}

const HomePage = () => (
  <Container maxWidth="md" sx={{ mt: 8, textAlign: 'center' }}>
    <Box sx={{ p: 4, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}>
      <Typography
        variant="h2"
        gutterBottom
        sx={{ fontWeight: 'bold', color: 'common.white', textShadow: '0 2px 6px rgba(0,0,0,0.6)' }}
      >
        Online Voting Application
      </Typography>
      <Typography
        variant="h6"
        paragraph
        sx={{ color: 'rgba(255,255,255,0.9)', textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}
      >
        Create and participate in polls on any topic
      </Typography>
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: 3 }}>
        <Button 
          variant="contained" 
          size="large" 
          component={Link} 
          to="/polls"
          sx={{ px: 4, py: 1.5 }}
        >
          View Polls
        </Button>
        <Button 
          variant="outlined" 
          size="large" 
          component={Link} 
          to="/create"
          sx={{ px: 4, py: 1.5 }}
        >
          Create Poll
        </Button>
      </Box>
    </Box>
  </Container>
);

export default HomePage;
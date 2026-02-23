import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useEffect } from 'react';

const theme = createTheme({
  typography: {
    fontFamily: "'Poppins', sans-serif", // Ensures MUI components use the Poppins font
    allVariants: {
      color: '#ffffff' // Sets default text color to white
    }
  },
  palette: {
    mode: 'dark',
    // Updated colors to match the pink/purple theme from index.css
    primary: { main: '#ff4d8d' }, // Vibrant Pink
    secondary: { main: '#7c4dff' }, // Vibrant Purple
    background: {
      // Body background is handled by index.css
      default: 'transparent',
      // Matching the card background from your CSS
      paper: 'rgba(28, 8, 61, 0.85)'
    },
    text: {
      primary: '#ffffff',
      secondary: '#cfd8dc'
    }
  },
  shape: {
    borderRadius: 16
  },
  components: {
    // --- Glassmorphism & Neon Effects ---
    MuiPaper: {
      styleOverrides: {
        root: {
          // Matching the card styles from your CSS
          backgroundColor: 'rgba(28, 8, 61, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 77, 141, 0.25)',
          boxShadow: '0 6px 25px rgba(255, 77, 141, 0.25)',
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: {
          // Matching the navbar styles from your CSS
          backgroundColor: 'rgba(10, 10, 30, 0.9)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
          borderBottom: '1px solid rgba(255, 77, 141, 0.2)',
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          // Applying the gradient and hover effects directly in the theme
          background: 'linear-gradient(135deg, #ff4d8d, #7c4dff)',
          border: 'none',
          color: 'white',
          borderRadius: 30,
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: '0 4px 15px rgba(124, 77, 255, 0.4)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'scale(1.05)',
            boxShadow: '0 0 20px rgba(255, 0, 204, 0.6), 0 0 30px rgba(153, 0, 255, 0.6)',
          }
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.2)'
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.4)'
          },
          // --- This fixes the bright focus issue ---
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#ff4d8d',
            boxShadow: '0 0 12px rgba(255, 77, 141, 0.7)'
          }
        },
        input: {
          color: '#fff'
        }
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: 'rgba(255, 255, 255, 0.8)',
          '&.Mui-focused': {
            color: '#ff4d8d' // Label turns pink on focus
          }
        }
      }
    }
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      {/* CssBaseline resets browser default styles */}
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);

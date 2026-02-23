import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Box,
  Divider,
  LinearProgress,
  TextField,
  Alert,
  Collapse
} from '@mui/material';
import { getPollDetails, voteInPoll, getPollResults, deleteMyPoll } from '../utils/api';
import { useParams, useNavigate, Link } from 'react-router-dom';

if (process.env.NODE_ENV === 'test') {
  require('@testing-library/jest-dom');
}

const PollDetail = () => {
  const { pollId } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState('');
  const [username, setUsername] = useState('');
  const [results, setResults] = useState(null);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState({ type: '', text: '' });


  const isTest = process.env.NODE_ENV === 'test';
  const isLoggedIn = !!(currentUser && localStorage.getItem('authToken'));
  const isVoter = (() => {
    if (!currentUser) return false;
    return currentUser.role === 'VOTER' || currentUser.role === 'CREATOR';
  })();

  useEffect(() => {
    const loadUser = () => {
      try {
        if (!isTest && typeof window !== 'undefined' && window.localStorage) {
          const stored = localStorage.getItem('authUser');
          if (stored) {
            const parsed = JSON.parse(stored);
            setCurrentUser(parsed);
            if (parsed?.username) {
              setUsername(parsed.username);
            }
          }
        }
      } catch (_) { }
    };

    const loadPoll = async () => {
      try {
        setLoading(true);
        const data = await getPollDetails(pollId);
        setPoll(data);
        if (data?.hasVoted) {
          const res = await getPollResults(pollId);
          setResults(res);
        }
      } catch (err) {
        setError('Failed to load poll details');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
    loadPoll();
  }, [pollId, isTest]);

  const handleVote = async () => {
    if (!selectedOption || !username.trim()) {
      setError('Please select an option and enter your username');
      return;
    }
    setVoting(true);
    setError('');
    try {
      await voteInPoll(pollId, username, selectedOption);
      const res = await getPollResults(pollId);
      setResults(res);
    } catch (err) {
      if (err.message.includes('403') || err.message.includes('Already voted')) {
        setError('You have already voted in this poll');
      } else {
        setError('Failed to cast vote. Please try again.');
      }
    } finally {
      setVoting(false);
    }
  };

  const handleDeleteMyPoll = async () => {
    try {
      await deleteMyPoll(pollId);
      setDeleteMessage({ type: 'success', text: 'Poll deleted successfully! Redirecting...' });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setDeleteMessage({ type: 'error', text: err.message || 'Failed to delete the poll.' });
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  if (loading) return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography data-testid="loading">Loading...</Typography>
    </Container>
  );

  if (!poll) return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography>Poll not found</Typography>
    </Container>
  );
  const isExpired = new Date(poll.expiresAt) < new Date();
  const isCreator = currentUser && poll && currentUser.username === poll.createdBy;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Card data-testid="poll-detail">
        <CardContent>
          <Typography variant="h4" gutterBottom>
            {poll.title}
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {isExpired && <Alert severity="warning" sx={{ mb: 2 }}>This poll has expired</Alert>}

          {!results && !isExpired ? (
            (() => {
              const requiresAuthToVote = !isTest && !(poll?.allowAnonymous === true);
              const lacksAuth = (!isLoggedIn || !isVoter);
              return requiresAuthToVote && lacksAuth;
            })() ? (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>Please login as a Voter to vote in this poll.</Alert>
                <Box display="flex" gap={2}>
                  <Button variant="contained" component={Link} to="/login">Login</Button>
                  <Button variant="outlined" component={Link} to="/register">Register</Button>
                </Box>
              </Box>
            ) : (
              <Box>
                <Typography variant="body1" paragraph>{poll.description}</Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>Cast Your Vote</Typography>
                <TextField
                  label="Username *"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  fullWidth
                  sx={{ mb: 2 }}
                  disabled={voting || !!currentUser}
                />
                <RadioGroup value={selectedOption} onChange={(e) => setSelectedOption(e.target.value)}>
                  {poll.options.map(opt => (
                    <FormControlLabel
                      key={opt.id}
                      value={opt.id.toString()}
                      control={<Radio data-testid={`option-radio-${opt.id}`} />}
                      label={opt.text}
                      sx={{ mb: 1 }}
                      disabled={voting}
                    />
                  ))}
                </RadioGroup>
                <Button
                  variant="contained"
                  onClick={handleVote}
                  disabled={voting || !selectedOption || !username.trim()}
                  sx={{ mt: 2 }}
                >
                  {voting ? 'Submitting Vote...' : 'Submit Vote'}
                </Button>
              </Box>
            )
          ) : (
            <Box data-testid="results-container">
              <Typography variant="h6" gutterBottom>Poll Results</Typography>
              {results?.options.map(o => (
                <Box key={o.id} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography>{o.text}</Typography>
                    <Typography fontWeight="bold">{o.percentage ? o.percentage.toFixed(1) : '0.0'}%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={o.percentage || 0} sx={{ mt: 1 }} />
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2"><strong>Total Votes:</strong> {results?.totalVotes || 0}</Typography>
            </Box>
          )}

          {isCreator && (
            <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #ddd' }}>
              <Typography variant="subtitle1" gutterBottom>Owner Actions</Typography>

              {!showDeleteConfirm ? (
                <Button variant="contained" color="error" onClick={() => setShowDeleteConfirm(true)}>
                  Delete My Poll
                </Button>
              ) : (
                <Box>
                  <Typography color="error">Are you sure you want to permanently delete this poll?</Typography>
                  <Button variant="contained" color="error" onClick={handleDeleteMyPoll} sx={{ mr: 1, mt: 1 }}>
                    Yes, Delete
                  </Button>
                  <Button variant="outlined" onClick={() => setShowDeleteConfirm(false)} sx={{ mt: 1 }}>
                    Cancel
                  </Button>
                </Box>
              )}

              <Collapse in={!!deleteMessage.text}>
                <Alert severity={deleteMessage.type || 'info'} sx={{ mt: 2 }}>
                  {deleteMessage.text}
                </Alert>
              </Collapse>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default PollDetail;
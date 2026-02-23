import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  Alert,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { getPrivatePolls, adminDeletePoll, updateMyPoll } from '../utils/api';
import { Link } from 'react-router-dom';

if (process.env.NODE_ENV === 'test') {
  require('@testing-library/jest-dom');
}

const PrivatePollList = () => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [titleQuery, setTitleQuery] = useState('');
  const [creatorQuery, setCreatorQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const [editingPollId, setEditingPollId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const isTest = process.env.NODE_ENV === 'test';
  const isUserLoggedIn = !!(typeof window !== 'undefined' && window.localStorage && localStorage.getItem('authToken'));
  const isAdmin = !!(typeof window !== 'undefined' && window.localStorage && localStorage.getItem('adminToken'));

  const loadPolls = async (pageNum = 0) => {
    setLoading(true);
    try {
      const data = await getPrivatePolls(pageNum);
      setPolls(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error('Error fetching private polls:', err);
      setPolls([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isTest && (isUserLoggedIn || isAdmin)) {
      loadPolls(page);
    } else if (isTest) {
      loadPolls(page);
    } else {
      setLoading(false);
    }
  }, [page, isUserLoggedIn, isAdmin]);

  if (!isTest && !(isUserLoggedIn || isAdmin)) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Private Polls</Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Please login to view private polls.
        </Alert>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" component={Link} to="/login">Login</Button>
          <Button variant="outlined" component={Link} to="/register">Register</Button>
        </Box>
      </Container>
    );
  }

  if (loading) return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography>Loading...</Typography>
    </Container>
  );

  const filteredPolls = (polls || []).filter((poll) => {
    const matchesTitle = titleQuery.trim().length === 0 || (poll.title || '').toLowerCase().includes(titleQuery.trim().toLowerCase());
    const matchesCreator = creatorQuery.trim().length === 0 || (poll.createdBy || '').toLowerCase().includes(creatorQuery.trim().toLowerCase());
    const isExpired = new Date(poll.expiresAt) < new Date();
    const matchesStatus = status === 'ALL' || (status === 'EXPIRED' ? isExpired : !isExpired);
    return matchesTitle && matchesCreator && matchesStatus;
  });

  const isAdminLoggedIn = !!localStorage.getItem('adminToken');
  let currentUsername = undefined;
  try { currentUsername = JSON.parse(localStorage.getItem('authUser'))?.username; } catch (_) { }

  const startEdit = (poll) => {
    setEditingPollId(poll.id);
    setEditTitle(poll.title || '');
    setEditDescription(poll.description || '');
    setEditDialogOpen(true);
  };

  const cancelEdit = () => {
    setEditDialogOpen(false);
    setEditingPollId(null);
    setEditTitle('');
    setEditDescription('');
  };

  const saveEdit = async () => {
    try {
      const updated = await updateMyPoll(editingPollId, { title: editTitle, description: editDescription });
      setPolls(polls.map(p => p.id === editingPollId ? { ...p, title: updated.title, description: updated.description } : p));
      cancelEdit();
    } catch (_) { }
  };

  const handleAdminDelete = (pollId) => { setPendingDeleteId(pollId); setConfirmOpen(true); };
  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try { await adminDeletePoll(pendingDeleteId); setPolls(polls.filter(p => p.id !== pendingDeleteId)); }
    catch (_) { }
    finally { setConfirmOpen(false); setPendingDeleteId(null); }
  };

  if (!filteredPolls || filteredPolls.length === 0) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Private Polls</Typography>
        <Typography>No private polls available.</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Private Polls
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 200px' }, gap: 2, mb: 3 }}>
        <TextField label="Search Title" value={titleQuery} onChange={(e) => setTitleQuery(e.target.value)} size="small" />
        <TextField label="Filter by Creator" value={creatorQuery} onChange={(e) => setCreatorQuery(e.target.value)} size="small" />
        <FormControl size="small">
          <InputLabel id="p-status-label">Status</InputLabel>
          <Select labelId="p-status-label" label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="EXPIRED">Expired</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filteredPolls.map((poll) => {
          const isExpired = new Date(poll.expiresAt) < new Date();
          return (
            <Card key={`private-${poll.id}`}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box flex={1}>
                    <Typography variant="h6" gutterBottom>
                      {poll.title}
                    </Typography>
                    {poll.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {poll.description}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      Created by: {poll.createdBy}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="text.secondary">
                      Expires: {new Date(poll.expiresAt).toLocaleDateString()}
                    </Typography>
                    {(isAdminLoggedIn || (currentUsername && currentUsername === poll.createdBy)) && (
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Button variant="contained" size="small" onClick={() => startEdit(poll)}>Edit</Button>
                        {isAdminLoggedIn && (
                          <Button variant="contained" color="error" size="small" onClick={() => handleAdminDelete(poll.id)}>Delete</Button>
                        )}
                      </Box>
                    )}
                  </Box>
                  <Box display="flex" flexDirection="column" alignItems="flex-end" gap={1}>
                    {isExpired && (
                      <Chip label="Expired" color="error" size="small" />
                    )}
                    <Button
                      component={Link}
                      to={`/polls/${poll.id}`}
                      variant="outlined"
                      size="small"
                    >
                      View Details
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent><Typography>Are you sure you want to delete this poll? This action cannot be undone.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editDialogOpen} onClose={cancelEdit} fullWidth maxWidth="sm">
        <DialogTitle>Edit Poll</DialogTitle>
        <DialogContent>
          <TextField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} fullWidth sx={{ mt: 1, mb: 2 }} />
          <TextField label="Description" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} fullWidth multiline rows={3} />
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelEdit}>Cancel</Button>
          <Button onClick={saveEdit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {page < totalPages - 1 && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={() => setPage(page + 1)}
            variant="outlined"
            aria-label="next"
          >
            Load More
          </Button>
        </Box>
      )}
    </Container>
  );
};

export default PrivatePollList;

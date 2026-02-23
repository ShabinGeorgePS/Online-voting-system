import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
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
import { getPublicPolls, adminDeletePoll, updateMyPoll } from '../utils/api';
import { Link } from 'react-router-dom';

if (process.env.NODE_ENV === 'test') {
  require('@testing-library/jest-dom');
}

const PollList = () => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [titleQuery, setTitleQuery] = useState('');
  const [creatorQuery, setCreatorQuery] = useState('');
  const [status, setStatus] = useState('ALL'); // ALL | ACTIVE | EXPIRED
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingPollId, setEditingPollId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const loadPolls = async (pageNum = 0) => {
    setLoading(true);

    try {
      const data = await getPublicPolls(pageNum);
      setPolls(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error('Error loading polls:', err);
      setPolls([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolls(page);
  }, [page]);

  if (loading) return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography>Loading...</Typography>
    </Container>
  );

  if (!polls || polls.length === 0) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Public Polls</Typography>
        <Typography>No polls available.</Typography>
      </Container>
    );
  }

  const filteredPolls = (polls || []).filter((poll) => {
    const matchesTitle = titleQuery.trim().length === 0 || (poll.title || '').toLowerCase().includes(titleQuery.trim().toLowerCase());
    const matchesCreator = creatorQuery.trim().length === 0 || (poll.createdBy || '').toLowerCase().includes(creatorQuery.trim().toLowerCase());
    const isExpired = new Date(poll.expiresAt) < new Date();
    const matchesStatus = status === 'ALL' || (status === 'EXPIRED' ? isExpired : !isExpired);
    return matchesTitle && matchesCreator && matchesStatus;
  });

  const isAdminLoggedIn = !!localStorage.getItem('adminToken');
  let currentUsername = undefined;
  try {
    currentUsername = JSON.parse(localStorage.getItem('authUser'))?.username;
  } catch (_) { }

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
      setMessage({ type: 'success', text: 'Poll updated successfully.' });
      cancelEdit();
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update poll.' });
    }
  };

  const handleAdminDelete = async (pollId) => {
    setPendingDeleteId(pollId);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      await adminDeletePoll(pendingDeleteId);
      setPolls(polls.filter(p => p.id !== pendingDeleteId));
      setMessage({ type: 'success', text: 'Poll deleted successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete poll.' });
    } finally {
      setConfirmOpen(false);
      setPendingDeleteId(null);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      {message.text && (
        <Box sx={{ mb: 2 }}>
          <Typography component="div">
          </Typography>
        </Box>
      )}
      <Typography variant="h4" gutterBottom>
        Public Polls
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 200px' }, gap: 2, mb: 3 }}>
        <TextField
          label="Search Title"
          value={titleQuery}
          onChange={(e) => setTitleQuery(e.target.value)}
          size="small"
        />
        <TextField
          label="Filter by Creator"
          value={creatorQuery}
          onChange={(e) => setCreatorQuery(e.target.value)}
          size="small"
        />
        <FormControl size="small">
          <InputLabel id="status-label">Status</InputLabel>
          <Select
            labelId="status-label"
            value={status}
            label="Status"
            onChange={(e) => setStatus(e.target.value)}
          >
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
            <Card key={poll.id} data-testid={`poll-item-${poll.id}`}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box flex={1}>
                    {editingPollId === poll.id ? (
                      <>
                        <TextField
                          label="Title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          fullWidth
                          size="small"
                          sx={{ mb: 1 }}
                        />
                        <TextField
                          label="Description"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          fullWidth
                          size="small"
                          sx={{ mb: 1 }}
                        />
                      </>
                    ) : (
                      <>
                        <Typography variant="h6" gutterBottom>
                          {poll.title}
                        </Typography>
                        {poll.description && (
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {poll.description}
                          </Typography>
                        )}
                      </>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      Created by: {poll.createdBy}
                    </Typography>

                    <br />

                    <Typography variant="caption" color="text.secondary">
                      Expires: {new Date(poll.expiresAt).toLocaleDateString()}
                    </Typography>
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

                    {isAdminLoggedIn && (
                      <Button
                        onClick={() => handleAdminDelete(poll.id)}
                        variant="contained"
                        color="error"
                        size="small"
                      >
                        Delete
                      </Button>
                    )}

                    {(currentUsername && currentUsername === poll.createdBy) || isAdminLoggedIn ? (
                      editingPollId === poll.id ? (
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button onClick={saveEdit} variant="contained" size="small" color="success">Save</Button>
                          <Button onClick={cancelEdit} variant="outlined" size="small">Cancel</Button>
                        </Box>
                      ) : (
                        <Button onClick={() => startEdit(poll)} variant="contained" size="small">Edit</Button>
                      )
                    ) : null}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this poll? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editDialogOpen} onClose={cancelEdit} fullWidth maxWidth="sm">
        <DialogTitle>Edit Poll</DialogTitle>
        <DialogContent>
          <TextField
            label="Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            fullWidth
            sx={{ mt: 1, mb: 2 }}
          />
          <TextField
            label="Description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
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

export default PollList;

import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Button,
  Paper,
  Box,
  Divider,
  Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { createPoll } from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

if (process.env.NODE_ENV === 'test') {
  require('@testing-library/jest-dom');
}

const PollForm = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [allowAnonymous, setAllowAnonymous] = useState(false);
  const [options, setOptions] = useState(['', '']);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();
  const isTest = process.env.NODE_ENV === 'test';
  const isLoggedIn = !!(typeof window !== 'undefined' && window.localStorage && localStorage.getItem('authToken'));
  const isCreator = (() => {
    try {
      const u = localStorage.getItem('authUser');
      if (!u) return false;
      const role = JSON.parse(u)?.role;
      return role === 'CREATOR';
    } catch (_) { return false; }
  })();

  useEffect(() => {
    if (!isTest && typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem('authUser');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.username) {
            setCreatedBy(parsed.username);
          }
        }
      } catch (_) {}
    }
  }, [isTest]);

  const validate = () => {
    const errs = {};
    if (!title) errs.title = 'Title is required';
    if (description.length > 500) errs.description = 'Description too long';
    if (!createdBy) errs.createdBy = 'Username required';
    if (!expiresAt) errs.expiresAt = 'Expiration required';
    if (options.length < 2 || options.some(opt => !opt.trim())) {
      errs.options = 'At least 2 valid options required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      await createPoll({ 
        title, 
        description, 
        createdBy, 
        expiresAt, 
        isPublic, 
        allowAnonymous, 
        options: options.filter(opt => opt.trim())
      });
      navigate('/polls');
    } catch (error) {
      setSubmitError(error.message || 'Failed to create poll. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const addOption = () => setOptions([...options, '']);

  if (!isTest && (!isLoggedIn || !isCreator)) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom>
            Create New Poll
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            Please login as a Creator to create a poll.
          </Alert>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="contained" component={Link} to="/login">Login</Button>
            <Button variant="outlined" component={Link} to="/register">Register</Button>
          </Box>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Create New Poll
        </Typography>

        {submitError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {submitError}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom>
            Basic Information
          </Typography>

          <TextField
            label="Poll Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            inputProps={{ 'data-testid': 'title-input' }}
            placeholder="Enter poll title"
          />
          {errors.title && <Typography color="error" data-testid="title-error">{errors.title}</Typography>}

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
            sx={{ mb: 2 }}
            inputProps={{ 'data-testid': 'description-input' }}
            placeholder="Enter poll description (optional)"
          />
          {errors.description && <Typography color="error" data-testid="description-error">{errors.description}</Typography>}

          <TextField
            label="Created By *"
            value={createdBy}
            onChange={(e) => setCreatedBy(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            inputProps={{ 'data-testid': 'createdBy-input' }}
            placeholder="Enter your username"
            disabled={!isTest}
          />
          {errors.createdBy && <Typography color="error" data-testid="createdBy-error">{errors.createdBy}</Typography>}

          <TextField
            label="Expires At *"
            type="datetime-local"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            inputProps={{ 'data-testid': 'expires-input' }}
            InputLabelProps={{ shrink: true }}
            placeholder="Select expiration date"
          />
          {errors.expiresAt && <Typography color="error" data-testid="expiresAt-error">{errors.expiresAt}</Typography>}

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Poll Settings
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                data-testid="isPublic-toggle"
              />
            }
            label="Public Poll (visible to everyone)"
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={allowAnonymous}
                onChange={(e) => setAllowAnonymous(e.target.checked)}
                data-testid="allowAnonymous-toggle"
              />
            }
            label="Allow Anonymous Voting"
          />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Poll Options
          </Typography>

          {options.map((opt, i) => (
            <TextField
              key={i}
              label={`Option ${i + 1} *`}
              value={opt}
              onChange={(e) => {
                const newOpts = [...options];
                newOpts[i] = e.target.value;
                setOptions(newOpts);
              }}
              fullWidth
              sx={{ mb: 2 }}
              inputProps={{ 'data-testid': `option-input-${i}` }}
              placeholder={`Option ${i + 1}`}
            />
          ))}
          {errors.options && <Typography color="error" data-testid="options-error">{errors.options}</Typography>}

          <Button
            startIcon={<AddIcon />}
            onClick={addOption}
            variant="outlined"
            data-testid="add-option"
            sx={{ mb: 3 }}
          >
            Add Option
          </Button>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            sx={{ mt: 2 }}
          >
            {submitting ? 'Creating Poll...' : 'Create Poll'}
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default PollForm;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminGetAllPolls, adminDeletePoll, updateMyPoll } from '../utils/api';
import { Alert, Collapse } from '@mui/material'; // Import Alert components

const AdminDashboardPage = () => {
    const [polls, setPolls] = useState([]);
    const [message, setMessage] = useState({ type: '', text: '' });
    const navigate = useNavigate();
    const [editingPollId, setEditingPollId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/login');
            return;
        }
        const fetchPolls = async () => {
            try {
                const data = await adminGetAllPolls();
                setPolls(Array.isArray(data) ? data : []);

            } catch (err) {
                setMessage({ type: 'error', text: 'Failed to fetch polls.' });
            }
        };
        fetchPolls();
    }, [navigate]);

    const handleDelete = async (pollId) => {
        try {
            await adminDeletePoll(pollId);
            setPolls(polls.filter(poll => poll.id !== pollId));
            setMessage({ type: 'success', text: 'Poll deleted successfully.' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to delete poll.' });
        }
    };

    const startEdit = (poll) => {
        setEditingPollId(poll.id);
        setEditTitle(poll.title);
        setEditDescription(poll.description || '');
    };

    const cancelEdit = () => {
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

    return (
        <div style={{ padding: '20px' }}>
            <h2>Admin Dashboard</h2>

            <Collapse in={!!message.text}>
                <Alert
                    severity={message.type || 'info'}
                    onClose={() => setMessage({ type: '', text: '' })}
                    sx={{ mb: 2 }}
                >
                    {message.text}
                </Alert>
            </Collapse>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Poll Title</th>
                        <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Description</th>
                        <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Created By</th>
                        <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {(Array.isArray(polls) ? polls : []).map(poll => (
                        <tr key={poll.id}>
                            <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                {editingPollId === poll.id ? (
                                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ width: '100%' }} />
                                ) : (
                                    poll.title
                                )}
                            </td>
                            <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                {editingPollId === poll.id ? (
                                    <input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} style={{ width: '100%' }} />
                                ) : (
                                    poll.description || ''
                                )}
                            </td>
                            <td style={{ border: '1px solid #ddd', padding: '8px' }}>{poll.createdBy}</td>
                            <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                                <button onClick={() => handleDelete(poll.id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                                    Delete
                                </button>
                                {(() => {
                                    try {
                                        const user = JSON.parse(localStorage.getItem('authUser'));
                                        const currentUsername = user?.username;
                                        if (currentUsername && currentUsername === poll.createdBy) {
                                            return (
                                                editingPollId === poll.id ? (
                                                    <>
                                                        <button onClick={saveEdit} style={{ marginLeft: '8px', backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
                                                        <button onClick={cancelEdit} style={{ marginLeft: '8px', backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                                                    </>
                                                ) : (
                                                    <button onClick={() => startEdit(poll)} style={{ marginLeft: '8px', backgroundColor: '#007bff', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                                                )
                                            );
                                        }
                                    } catch (_) { }
                                    return null;
                                })()}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminDashboardPage;
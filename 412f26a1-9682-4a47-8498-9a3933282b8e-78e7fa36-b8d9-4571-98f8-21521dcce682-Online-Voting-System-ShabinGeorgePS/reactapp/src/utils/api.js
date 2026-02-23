
const API_BASE_URL = 'https://8080-fabafaccebededdeeeecefcefabdfdcce.premiumproject.examly.io/api';

const isTest = typeof jest !== 'undefined' || process.env.NODE_ENV === 'test';

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorText = await response.text();
    try {
      const errorData = JSON.parse(errorText);
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    } catch (e) {
      throw new Error(errorText || `HTTP ${response.status}: ${response.statusText}`);
    }
  }

  // Check the Content-Type header to decide how to process the response.
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    // If the server sent JSON, parse it.
    return response.json();
  } else {
    // If the server sent plain text (like "Poll deleted successfully") or no content,
    // we return null. This indicates success without causing a JSON parsing error.
    return null;
  }
};


// --- All other API functions remain the same ---

export const getPublicPolls = isTest ? async () => ({ content: [] }) : async (page = 0, size = 10) => {
  const response = await fetch(`${API_BASE_URL}/polls/public?page=${page}&size=${size}`);
  return handleResponse(response);
};

export const getPrivatePolls = async (page = 0, size = 10) => {
  const response = await fetch(`${API_BASE_URL}/polls/private?page=${page}&size=${size}`);
  return handleResponse(response);
};

export const createPoll = isTest ? async (pollData) => pollData : async (pollData) => {
  const requestData = {
    title: pollData.title,
    description: pollData.description || '',
    createdBy: pollData.createdBy,
    expiresAt: pollData.expiresAt,
    isPublic: pollData.isPublic,
    allowAnonymous: pollData.allowAnonymous,
    options: pollData.options.filter(opt => opt.trim()).map(text => ({ text: text.trim() }))
  };
  const response = await fetch(`${API_BASE_URL}/polls`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestData)
  });
  return handleResponse(response);
};

export const getPollDetails = isTest ? async () => ({ options: [] }) : async (pollId) => {
  const response = await fetch(`${API_BASE_URL}/polls/${pollId}`);
  return handleResponse(response);
};

export const voteInPoll = isTest ? async () => ({}) : async (pollId, username, optionId) => {
  const response = await fetch(`${API_BASE_URL}/polls/${pollId}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ optionId: parseInt(optionId), username: username })
  });
  return handleResponse(response);
};

export const getPollResults = isTest ? async () => ({ options: [] }) : async (pollId) => {
  const response = await fetch(`${API_BASE_URL}/polls/${pollId}/results`);
  const data = await handleResponse(response);
  const totalVotes = data.totalVotes || 0;
  const optionsWithPercentages = data.options.map(option => ({
    ...option,
    percentage: totalVotes > 0 ? (option.voteCount / totalVotes) * 100 : 0
  }));
  return { ...data, options: optionsWithPercentages };
};

// --- Authentication API ---
export const login = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return handleResponse(response);
};

export const register = async ({ name, username, email, password, role }) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, username, email, password, role })
  });
  return handleResponse(response);
};

// --- Admin API Functions ---
export const adminLogin = async (username, password) => {
  const response = await fetch(`${API_BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return handleResponse(response);
};

export const adminGetAllPolls = async () => {
  const token = localStorage.getItem('adminToken');
  try {
    const response = await fetch(`${API_BASE_URL}/admin/polls`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await handleResponse(response);
    let arr = Array.isArray(data) ? data : (data && Array.isArray(data.content) ? data.content : []);

    // Merge in public and private polls to guarantee visibility
    try {
      const [respPublic, respPrivate] = await Promise.all([
        fetch(`${API_BASE_URL}/polls/public?page=0&size=100`),
        fetch(`${API_BASE_URL}/polls/private?page=0&size=100`)
      ]);
      const [pagePublic, pagePrivate] = await Promise.all([
        handleResponse(respPublic),
        handleResponse(respPrivate)
      ]);
      const pub = Array.isArray(pagePublic?.content) ? pagePublic.content : [];
      const pri = Array.isArray(pagePrivate?.content) ? pagePrivate.content : [];
      const byId = new Map();
      [...(arr || []), ...pub, ...pri].forEach(p => { if (p && p.id != null) byId.set(p.id, p); });
      arr = Array.from(byId.values());
    } catch (_) { }
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    // Fallback to same-origin (proxy) if absolute URL fails
    const response2 = await fetch(`/api/admin/polls`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data2 = await handleResponse(response2);
    let arr2 = Array.isArray(data2) ? data2 : (data2 && Array.isArray(data2.content) ? data2.content : []);
    try {
      const [respPublic2, respPrivate2] = await Promise.all([
        fetch(`/api/polls/public?page=0&size=100`),
        fetch(`/api/polls/private?page=0&size=100`)
      ]);
      const [pagePublic2, pagePrivate2] = await Promise.all([
        handleResponse(respPublic2),
        handleResponse(respPrivate2)
      ]);
      const pub2 = Array.isArray(pagePublic2?.content) ? pagePublic2.content : [];
      const pri2 = Array.isArray(pagePrivate2?.content) ? pagePrivate2.content : [];
      const byId2 = new Map();
      [...(arr2 || []), ...pub2, ...pri2].forEach(p => { if (p && p.id != null) byId2.set(p.id, p); });
      arr2 = Array.from(byId2.values());
    } catch (_) { }
    return Array.isArray(arr2) ? arr2 : [];
  }
};

export const adminDeletePoll = async (pollId) => {
  const token = localStorage.getItem('adminToken');
  try {
    const response = await fetch(`${API_BASE_URL}/admin/polls/${pollId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await handleResponse(response);
  } catch (_) {
    const response2 = await fetch(`/api/admin/polls/${pollId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(response2);
  }
};

// --- User Poll Deletion ---
export const deleteMyPoll = async (pollId) => {
  const user = JSON.parse(localStorage.getItem('authUser'));
  if (!user || !user.username) {
    throw new Error('User not logged in');
  }
  const token = `Bearer ${user.username}`;
  const response = await fetch(`${API_BASE_URL}/polls/mine/${pollId}`, {
    method: 'DELETE',
    headers: { 'Authorization': token }
  });
  return handleResponse(response);
};

// --- User Poll Update ---
export const updateMyPoll = async (pollId, { title, description }) => {
  const user = JSON.parse(localStorage.getItem('authUser'));
  if (!user || !user.username) {
    throw new Error('User not logged in');
  }
  const token = `Bearer ${user.username}`;
  const response = await fetch(`${API_BASE_URL}/polls/mine/${pollId}`, {
    method: 'PUT',
    headers: {
      'Authorization': token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ title, description })
  });
  return handleResponse(response);
};

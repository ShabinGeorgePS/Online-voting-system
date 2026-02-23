import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import PollList from './components/PollList';
import PollForm from './components/PollForm';
import PollDetail from './components/PollDetail';
import Login from './components/Login';
import Register from './components/Register';
import PrivatePollList from './components/PrivatePollList';
import AdminLoginPage from './components/AdminLoginPage';
import AdminDashboardPage from './components/AdminDashboardPage';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
      // Establish a per-tab id
          let tabId = sessionStorage.getItem('tabId');
              if (!tabId) {
                    tabId = Math.random().toString(36).slice(2);
                          sessionStorage.setItem('tabId', tabId);
                              }

                                  const logoutUser = () => {
                                        localStorage.removeItem('authToken');
                                              localStorage.removeItem('authUser');
                                                    const owner = localStorage.getItem('sessionOwner');
                                                          if (owner === tabId) {
                                                                  localStorage.removeItem('sessionOwner');
                                                                        }
                                                                            };

                                                                                // Auto-logout when tab closes or user navigates away
                                                                                    const handleBeforeUnload = () => {
                                                                                          logoutUser();
                                                                                              };

                                                                                                  // Auto-logout when page becomes hidden (navigate away)
                                                                                                      const handleVisibilityChange = () => {
                                                                                                            if (document.visibilityState === 'hidden') {
                                                                                                                    logoutUser();
                                                                                                                          }
                                                                                                                              };

                                                                                                                                  // Enforce single active session across tabs
                                                                                                                                      const handleStorage = (e) => {
                                                                                                                                            if (e.key === 'sessionOwner') {
                                                                                                                                                    const currentOwner = e.newValue;
                                                                                                                                                            if (currentOwner && currentOwner !== tabId && localStorage.getItem('authToken')) {
                                                                                                                                                                      // Another tab took over the session; logout here
                                                                                                                                                                                logoutUser();
                                                                                                                                                                                        }
                                                                                                                                                                                              }
                                                                                                                                                                                                  };

                                                                                                                                                                                                      window.addEventListener('beforeunload', handleBeforeUnload);
                                                                                                                                                                                                          document.addEventListener('visibilitychange', handleVisibilityChange);
                                                                                                                                                                                                              window.addEventListener('storage', handleStorage);

                                                                                                                                                                                                                  return () => {
                                                                                                                                                                                                                        window.removeEventListener('beforeunload', handleBeforeUnload);
                                                                                                                                                                                                                              document.removeEventListener('visibilitychange', handleVisibilityChange);
                                                                                                                                                                                                                                    window.removeEventListener('storage', handleStorage);
                                                                                                                                                                                                                                        };
                                                                                                                                                                                                                                          }, []);

                                                                                                                                                                                                                                            return (
                                                                                                                                                                                                                                                <Router>
                                                                                                                                                                                                                                                      <Navbar />
                                                                                                                                                                                                                                                            <Routes>
                                                                                                                                                                                                                                                                    <Route path="/" element={<PollList />} /> {/* Keep PollList for test compatibility */}
                                                                                                                                                                                                                                                                            <Route path="/home" element={<HomePage />} /> {/* HomePage accessible */}
                                                                                                                                                                                                                                                                                    <Route path="/polls" element={<PollList />} />
                                                                                                                                                                                                                                                                                            <Route path="/create" element={<PollForm />} />
                                                                                                                                                                                                                                                                                                    <Route path="/polls/:pollId" element={<PollDetail />} />
                                                                                                                                                                                                                                                                                                            <Route path="/private" element={<PrivatePollList />} />
                                                                                                                                                                                                                                                                                                                    <Route path="/login" element={<Login />} />
                                                                                                                                                                                                                                                                                                                            <Route path="/register" element={<Register />} />
                                                                                                                                                                                                                                                                                                                                    <Route path="/admin" element={<AdminLoginPage />} />
                                                                                                                                                                                                                                                                                                                                            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                                                                                                                                                                                                                                                                                                                                                  </Routes>
                                                                                                                                                                                                                                                                                                                                                      </Router>
                                                                                                                                                                                                                                                                                                                                                        );
                                                                                                                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                                                                                                                        export default App;
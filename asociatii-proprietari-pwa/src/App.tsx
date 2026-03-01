import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Payments from './pages/Payments';
import Announcements from './pages/Announcements';
import Maintenance from './pages/Maintenance';
import Meetings from './pages/Meetings';
import Documents from './pages/Documents';
import Associations from './pages/Associations';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  const logout = () => {
    setToken(null);
    localStorage.removeItem('token');
  };

  if (!token) {
    return <Login setToken={setToken} />;
  }

  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <h1>🏢 Asociații Proprietari</h1>
          <button onClick={logout}>Deconectare</button>
        </header>
        <Routes>
          <Route path="/" element={<Dashboard token={token} />} />
          <Route path="/payments" element={<Payments token={token} />} />
          <Route path="/announcements" element={<Announcements token={token} />} />
          <Route path="/maintenance" element={<Maintenance token={token} />} />
          <Route path="/meetings" element={<Meetings token={token} />} />
          <Route path="/documents" element={<Documents token={token} />} />
          <Route path="/associations" element={<Associations token={token} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

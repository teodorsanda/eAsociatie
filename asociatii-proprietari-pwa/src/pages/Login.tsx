import { useState, FormEvent } from 'react';

interface LoginProps {
  setToken: (token: string) => void;
}

const Login = ({ setToken }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setToken(data.token);
      } else {
        setError(data.message || 'Autentificare eșuată');
      }
    } catch (err) {
      setError('Nu s-a putut conecta la server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-in">
        <div className="login-logo">🏢</div>
        <h1 className="login-title">Asociații Proprietari</h1>
        <p className="login-subtitle">Gestionează-ți casa cu eleganță</p>
        
        {error && (
          <div style={{ 
            background: 'rgba(255, 59, 48, 0.15)', 
            color: '#CC2F26', 
            padding: '14px 18px', 
            borderRadius: '14px',
            marginBottom: '24px',
            fontSize: '14px',
            fontWeight: '500',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemplu@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Parolă</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="glass-btn glass-btn-primary" disabled={loading}>
            {loading ? 'Se încarcă...' : 'Autentificare'}
          </button>
        </form>
        
        <div className="login-footer">
          <a href="#">Ai uitat parola?</a>
          <br /><br />
          Nu ai cont? <a href="#">Înregistrează-te</a>
        </div>
      </div>
    </div>
  );
};

export default Login;

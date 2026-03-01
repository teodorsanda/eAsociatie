import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface DashboardProps {
  token: string;
}

const Dashboard = ({ token }: DashboardProps) => {
  const [stats, setStats] = useState({
    outstandingPayments: 0,
    pendingMaintenance: 0,
    unreadAnnouncements: 0,
    upcomingMeetings: 0,
  });

  useEffect(() => {
    // Fetch stats from API
    // setStats({...});
  }, [token]);

  const quickActions = [
    { icon: '💳', label: 'Plăți', color: '#34C759', path: '/payments' },
    { icon: '🔧', label: 'Intervenții', color: '#FF9500', path: '/maintenance' },
    { icon: '📄', label: 'Documente', color: '#007AFF', path: '/documents' },
    { icon: '📅', label: 'Ședințe', color: '#AF52DE', path: '/meetings' },
  ];

  return (
    <div>
      <h1 className="page-title animate-in" style={{ animationDelay: '0s' }}>Bun venit!</h1>

      {/* Quick Actions - Glass Grid */}
      <div className="quick-actions animate-in" style={{ animationDelay: '0.1s' }}>
        {quickActions.map((action, index) => (
          <Link to={action.path} key={index} style={{ textDecoration: 'none' }}>
            <div className="quick-action">
              <div 
                className="quick-action-icon" 
                style={{ 
                  backgroundColor: action.color + '25',
                  color: action.color
                }}
              >
                {action.icon}
              </div>
              <p>{action.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats - Glass Cards */}
      <div className="stats-container animate-in" style={{ animationDelay: '0.2s' }}>
        <div className="stat-card accent-blue">
          <h3>{stats.outstandingPayments.toLocaleString()}</h3>
          <p>Plăți Restante</p>
        </div>
        <div className="stat-card accent-orange">
          <h3>{stats.pendingMaintenance}</h3>
          <p>Intervenții</p>
        </div>
        <div className="stat-card accent-green">
          <h3>{stats.unreadAnnouncements}</h3>
          <p>Anunțuri Noi</p>
        </div>
        <div className="stat-card accent-red">
          <h3>{stats.upcomingMeetings}</h3>
          <p>Ședințe</p>
        </div>
      </div>

      {/* Recent Activity - Glass List */}
      <div className="section-header animate-in" style={{ animationDelay: '0.3s' }}>
        ACTIVITATE RECENTĂ
      </div>

      <div className="glass-list animate-in" style={{ animationDelay: '0.4s' }}>
        <Link to="/announcements" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="glass-list-item">
            <div className="glass-list-item-icon" style={{ backgroundColor: '#007AFF25', color: '#007AFF' }}>
              📢
            </div>
            <div className="glass-list-item-content">
              <div className="glass-list-item-title">Anunțuri</div>
              <div className="glass-list-item-subtitle">Vezi toate anunțurile asociației</div>
            </div>
            <span className="glass-list-item-chevron">›</span>
          </div>
        </Link>

        <Link to="/payments" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="glass-list-item">
            <div className="glass-list-item-icon" style={{ backgroundColor: '#34C75925', color: '#34C759' }}>
              💰
            </div>
            <div className="glass-list-item-content">
              <div className="glass-list-item-title">Plăți Restante</div>
              <div className="glass-list-item-subtitle">
                {stats.outstandingPayments === 0 
                  ? 'Nu ai plăți restante' 
                  : `${stats.outstandingPayments.toLocaleString()} RON`}
              </div>
            </div>
            <span className="glass-list-item-chevron">›</span>
          </div>
        </Link>

        <Link to="/maintenance" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="glass-list-item">
            <div className="glass-list-item-icon" style={{ backgroundColor: '#FF950025', color: '#FF9500' }}>
              🔧
            </div>
            <div className="glass-list-item-content">
              <div className="glass-list-item-title">Cereri Intervenție</div>
              <div className="glass-list-item-subtitle">
                {stats.pendingMaintenance === 0 
                  ? 'Nu ai cereri în așteptare' 
                  : `${stats.pendingMaintenance} cereri`}
              </div>
            </div>
            <span className="glass-list-item-chevron">›</span>
          </div>
        </Link>

        <Link to="/associations" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="glass-list-item" style={{ borderBottom: 'none' }}>
            <div className="glass-list-item-icon" style={{ backgroundColor: '#AF52DE25', color: '#AF52DE' }}>
              🏢
            </div>
            <div className="glass-list-item-content">
              <div className="glass-list-item-title">Asociațiile Mele</div>
              <div className="glass-list-item-subtitle">Gestionează asociațiile</div>
            </div>
            <span className="glass-list-item-chevron">›</span>
          </div>
        </Link>
      </div>

      {/* Bottom Padding */}
      <div style={{ height: 100 }} />
    </div>
  );
};

export default Dashboard;

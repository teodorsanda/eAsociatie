import { useEffect, useState } from 'react';

interface AnnouncementsProps {
  token: string;
}

const Announcements = ({ token }: AnnouncementsProps) => {
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/announcements', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAnnouncements)
      .catch(console.error);
  }, [token]);

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>📢 Anunțuri</h2>
      {announcements.length === 0 ? (
        <div className="empty-state">
          <p>Nu ai anunțuri</p>
        </div>
      ) : (
        announcements.map((announcement) => (
          <div key={announcement.id} className="card">
            <div className="card-header">
              <span className="card-title">{announcement.title}</span>
              {announcement.priority === 'high' && (
                <span className="badge badge-danger">Important</span>
              )}
            </div>
            <p style={{ marginTop: '0.5rem' }}>{announcement.content}</p>
            <p className="card-meta" style={{ marginTop: '0.5rem' }}>
              {new Date(announcement.createdAt).toLocaleDateString('ro-RO')}
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default Announcements;

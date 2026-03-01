import { useEffect, useState } from 'react';

interface MeetingsProps {
  token: string;
}

const Meetings = ({ token }: MeetingsProps) => {
  const [meetings, setMeetings] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/meetings', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setMeetings)
      .catch(console.error);
  }, [token]);

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>📅 Ședințe</h2>
      {meetings.length === 0 ? (
        <div className="empty-state">
          <p>Nu ai ședințe programate</p>
        </div>
      ) : (
        meetings.map((meeting) => (
          <div key={meeting.id} className="card">
            <div className="card-header">
              <span className="card-title">{meeting.title}</span>
            </div>
            <p className="card-meta">
              📅 {new Date(meeting.date).toLocaleDateString('ro-RO')} la {meeting.time}
            </p>
            <p className="card-meta">📍 {meeting.location}</p>
            {meeting.agenda && <p style={{ marginTop: '0.5rem' }}>{meeting.agenda}</p>}
          </div>
        ))
      )}
    </div>
  );
};

export default Meetings;

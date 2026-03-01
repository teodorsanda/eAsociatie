import { useEffect, useState } from 'react';

interface MaintenanceProps {
  token: string;
}

const Maintenance = ({ token }: MaintenanceProps) => {
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/maintenance', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setRequests)
      .catch(console.error);
  }, [token]);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      pending: 'badge-warning',
      in_progress: 'badge-info',
      resolved: 'badge-success',
      rejected: 'badge-danger',
    };
    return badges[status] || 'badge-info';
  };

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>🔧 Cereri Intervenție</h2>
      {requests.length === 0 ? (
        <div className="empty-state">
          <p>Nu ai cereri de intervenție</p>
        </div>
      ) : (
        requests.map((request) => (
          <div key={request.id} className="card">
            <div className="card-header">
              <span className="card-title">{request.title}</span>
              <span className={`badge ${getStatusBadge(request.status)}`}>{request.status}</span>
            </div>
            <p style={{ marginTop: '0.5rem' }}>{request.description}</p>
            <p className="card-meta" style={{ marginTop: '0.5rem' }}>
              Creat: {new Date(request.createdAt).toLocaleDateString('ro-RO')}
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default Maintenance;

import { useEffect, useState } from 'react';

interface AssociationsProps {
  token: string;
}

const Associations = ({ token }: AssociationsProps) => {
  const [associations, setAssociations] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/associations', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAssociations)
      .catch(console.error);
  }, [token]);

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>🏢 Asociațiile Mele</h2>
      {associations.length === 0 ? (
        <div className="empty-state">
          <p>Nu ești membru al niciunei asociații</p>
        </div>
      ) : (
        associations.map((assoc) => (
          <div key={assoc.id} className="card">
            <div className="card-header">
              <span className="card-title">{assoc.name}</span>
            </div>
            <p className="card-meta">📍 {assoc.address}</p>
            {assoc.city && <p className="card-meta">🏙️ {assoc.city}</p>}
          </div>
        ))
      )}
    </div>
  );
};

export default Associations;

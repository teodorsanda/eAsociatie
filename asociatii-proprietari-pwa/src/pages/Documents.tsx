import { useEffect, useState } from 'react';

interface DocumentsProps {
  token: string;
}

const Documents = ({ token }: DocumentsProps) => {
  const [documents, setDocuments] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/documents', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setDocuments)
      .catch(console.error);
  }, [token]);

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>📄 Documente</h2>
      {documents.length === 0 ? (
        <div className="empty-state">
          <p>Nu ai documente disponibile</p>
        </div>
      ) : (
        documents.map((doc) => (
          <div key={doc.id} className="card">
            <div className="card-header">
              <span className="card-title">📄 {doc.name}</span>
            </div>
            <p className="card-meta">{doc.description}</p>
            <p className="card-meta" style={{ marginTop: '0.5rem' }}>
              Tip: {doc.type}
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default Documents;

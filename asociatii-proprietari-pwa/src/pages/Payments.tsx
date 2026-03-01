import { useEffect, useState } from 'react';

interface PaymentsProps {
  token: string;
}

const Payments = ({ token }: PaymentsProps) => {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/payments', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setPayments)
      .catch(console.error);
  }, [token]);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      paid: 'badge-success',
      pending: 'badge-warning',
      overdue: 'badge-danger',
    };
    return badges[status] || 'badge-info';
  };

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '1rem' }}>💳 Plăți</h2>
      {payments.length === 0 ? (
        <div className="empty-state">
          <p>Nu ai plăți înregistrate</p>
        </div>
      ) : (
        payments.map((payment) => (
          <div key={payment.id} className="card">
            <div className="card-header">
              <span className="card-title">{payment.description || 'Plată lunară'}</span>
              <span className={`badge ${getStatusBadge(payment.status)}`}>
                {payment.status}
              </span>
            </div>
            <p className="card-amount">{payment.amount?.toLocaleString()} RON</p>
            <p className="card-meta">Scadent: {new Date(payment.dueDate).toLocaleDateString('ro-RO')}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default Payments;

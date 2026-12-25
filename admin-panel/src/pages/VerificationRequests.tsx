import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { CheckCircle, XCircle, ShieldCheck } from 'lucide-react';

interface VerificationUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  aadhaar_number: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  is_verified: boolean;
  updated_at: string;
}

const VerificationRequests: React.FC = () => {
  const [requests, setRequests] = useState<VerificationUser[]>([]);
  const [statusFilter, setStatusFilter] = useState<'pending' | 'verified' | 'rejected'>('pending');
  const [loading, setLoading] = useState(false);

  const fetchRequests = async (status = statusFilter) => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/verification-requests?status=${status}`);
      setRequests(res.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch verification requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(statusFilter);
  }, [statusFilter]);

  const handleAction = async (id: number, action: 'verify' | 'reject') => {
    try {
      await api.patch(`/admin/verification-requests/${id}`, { action });
      fetchRequests(statusFilter);
    } catch (error) {
      console.error(`Failed to ${action} user:`, error);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <ShieldCheck size={24} />
        <h2 style={{ margin: 0 }}>Profile Verification Requests</h2>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {(['pending', 'verified', 'rejected'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              backgroundColor: statusFilter === status ? '#e11d48' : '#ffffff',
              color: statusFilter === status ? '#ffffff' : '#374151',
              cursor: 'pointer',
              textTransform: 'capitalize',
              fontWeight: 600,
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading requests...</p>
      ) : requests.length === 0 ? (
        <p>No {statusFilter} verification requests found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6', textAlign: 'left' }}>
              <th style={{ padding: '12px' }}>User</th>
              <th style={{ padding: '12px' }}>Contact</th>
              <th style={{ padding: '12px' }}>Aadhaar Number</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '12px', fontWeight: 600 }}>{user.name}</td>
                <td style={{ padding: '12px' }}>{user.email || user.phone || '-'}</td>
                <td style={{ padding: '12px', fontFamily: 'monospace', letterSpacing: '1px' }}>
                  {user.aadhaar_number}
                </td>
                <td style={{ padding: '12px', textTransform: 'capitalize' }}>{user.verification_status}</td>
                <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                  {user.verification_status !== 'verified' && (
                    <button
                      onClick={() => handleAction(user.id, 'verify')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 12px',
                        backgroundColor: '#16a34a',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      <CheckCircle size={16} /> Verify
                    </button>
                  )}
                  {user.verification_status !== 'rejected' && (
                    <button
                      onClick={() => handleAction(user.id, 'reject')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 12px',
                        backgroundColor: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      <XCircle size={16} /> Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VerificationRequests;

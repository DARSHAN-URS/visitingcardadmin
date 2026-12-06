import React, { useState } from 'react';
import { Search, ShieldCheck, ShieldOff, UserCheck } from 'lucide-react';
import { AdminUserItem } from '../types';

interface UsersPageProps {
  users: AdminUserItem[];
  globalSearch?: string;
  onUpdateUserStatus: (userId: string, status: 'ACTIVE' | 'SUSPENDED') => Promise<void>;
}

export const UsersPage: React.FC<UsersPageProps> = ({
  users,
  globalSearch = '',
  onUpdateUserStatus,
}) => {
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role.toUpperCase() === roleFilter;
    const matchesSearch =
      effectiveSearch === '' ||
      (u.full_name || '').toLowerCase().includes(effectiveSearch) ||
      (u.email || '').toLowerCase().includes(effectiveSearch) ||
      (u.phone || '').toLowerCase().includes(effectiveSearch);
    return matchesRole && matchesSearch;
  });

  const handleToggle = async (user: AdminUserItem) => {
    const nextStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setUpdatingId(user.id);
    try {
      await onUpdateUserStatus(user.id, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="users-page">
      <div className="content-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="panel-title-group">
            <h3>Platform Customers & Users</h3>
            <p>Manage registered customers, partners, and account statuses</p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-box" style={{ width: 220 }}>
              <Search size={14} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search name, email, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {(['ALL', 'CUSTOMER', 'WORKER', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setRoleFilter(r)}
              >
                {r === 'ALL' ? `All (${users.length})` : r}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Wallet</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {u.full_name || 'Unnamed User'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {u.id.slice(0, 8)}...
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                      {u.email || '—'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {u.phone || '—'}
                    </div>
                  </td>
                  <td>
                    <span className="badge confirmed">{u.role}</span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    ₹{u.wallet_balance.toLocaleString('en-IN')}
                  </td>
                  <td>
                    <span className={`badge ${u.status === 'ACTIVE' ? 'verified' : 'rejected'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td>
                    {u.role !== 'SUPER_ADMIN' && (
                      <button
                        className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
                        disabled={updatingId === u.id}
                        onClick={() => handleToggle(u)}
                      >
                        {u.status === 'ACTIVE' ? (
                          <>
                            <ShieldOff size={13} /> Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck size={13} /> Activate
                          </>
                        )}
                      </button>
                    )}
                    {u.role === 'SUPER_ADMIN' && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ShieldCheck size={13} /> Protected
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No matching users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

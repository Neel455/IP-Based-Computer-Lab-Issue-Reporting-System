import { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

export function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editRole, setEditRole] = useState('');

  useEffect(() => {
    api('/api/users')
      .then(setUsers)
      .catch((err) => toast.error(err.message || 'Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveRole = async (userId) => {
    if (!editRole) return;
    try {
      await api(`/api/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: editRole }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: editRole } : u)));
      setEditingId(null);
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update role');
    }
  };

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>;

  return (
    <div className="page">
      <h1>Users</h1>
      <div className="table-wrap">
        <table className="ticket-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  {editingId === u.id ? (
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                    >
                      <option value="student">student</option>
                      <option value="network_team">network_team</option>
                      <option value="faculty">faculty</option>
                      <option value="admin">admin</option>
                    </select>
                  ) : (
                    u.role
                  )}
                </td>
                <td>
                  {editingId === u.id ? (
                    <>
                      <button type="button" className="btn btn-sm" onClick={() => handleSaveRole(u.id)}>Save</button>
                      <button type="button" className="btn btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                    </>
                  ) : (
                    <button type="button" className="btn btn-sm" onClick={() => { setEditingId(u.id); setEditRole(u.role); }}>Edit role</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

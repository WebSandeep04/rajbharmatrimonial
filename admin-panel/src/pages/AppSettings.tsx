import { useEffect, useState } from 'react';
import { Settings, Loader2, LogOut } from 'lucide-react';
import api from '../services/api';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #334155',
  backgroundColor: '#0F172A',
  color: '#F8FAFC',
  fontSize: '14px',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 500,
  color: '#CBD5E1',
  marginBottom: '6px',
};

const AppSettings = () => {
  const [form, setForm] = useState({
    latest_version: '1.0.0',
    min_supported_version: '1.0.0',
    update_message: '',
    play_store_url: 'https://play.google.com/store/apps/details?id=com.rajbharmatrimonial',
    maintenance_mode: false,
    maintenance_message: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [forcingLogout, setForcingLogout] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api.get('/admin/app-settings')
      .then((res) => setForm(res.data))
      .catch(() => setStatus('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus('');
    try {
      await api.put('/admin/app-settings', form);
      setStatus('Settings saved successfully.');
    } catch {
      setStatus('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleForceLogoutAll = async () => {
    if (!window.confirm('Force all mobile users to log in again?')) return;
    setForcingLogout(true);
    setStatus('');
    try {
      await api.post('/admin/force-logout-all');
      setStatus('All user sessions invalidated.');
    } catch {
      setStatus('Failed to invalidate sessions.');
    } finally {
      setForcingLogout(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
        <Loader2 size={28} color="#94A3B8" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Settings size={22} color="#F8FAFC" />
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#F8FAFC', margin: 0 }}>
          App Settings &amp; Release Controls
        </h1>
      </div>

      {status && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          backgroundColor: '#1E293B',
          border: '1px solid #334155',
          color: '#E2E8F0',
          fontSize: '14px',
        }}>
          {status}
        </div>
      )}

      <form
        onSubmit={handleSave}
        style={{
          backgroundColor: '#1E293B',
          padding: '24px',
          borderRadius: '12px',
          border: '1px solid #334155',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Latest Version</label>
            <input
              type="text"
              value={form.latest_version}
              onChange={(e) => setForm({ ...form, latest_version: e.target.value })}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Min Supported Version</label>
            <input
              type="text"
              value={form.min_supported_version}
              onChange={(e) => setForm({ ...form, min_supported_version: e.target.value })}
              style={inputStyle}
              required
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Play Store URL</label>
          <input
            type="url"
            value={form.play_store_url}
            onChange={(e) => setForm({ ...form, play_store_url: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>Update Message</label>
          <textarea
            rows={2}
            value={form.update_message}
            onChange={(e) => setForm({ ...form, update_message: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#F8FAFC', fontSize: '14px' }}>
          <input
            type="checkbox"
            checked={form.maintenance_mode}
            onChange={(e) => setForm({ ...form, maintenance_mode: e.target.checked })}
            style={{ width: '16px', height: '16px' }}
          />
          Enable Maintenance Mode
        </label>

        <div>
          <label style={labelStyle}>Maintenance Message</label>
          <textarea
            rows={2}
            value={form.maintenance_message}
            onChange={(e) => setForm({ ...form, maintenance_message: e.target.value })}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '10px 20px',
              backgroundColor: '#E91E63',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div style={{
        backgroundColor: '#1E293B',
        padding: '20px 24px',
        borderRadius: '12px',
        border: '1px solid #7F1D1D',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
      }}>
        <div>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#F8FAFC', margin: '0 0 4px 0' }}>
            Force Re-login All Users
          </h2>
          <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0 }}>
            Invalidates all active mobile Sanctum tokens immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={handleForceLogoutAll}
          disabled={forcingLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            backgroundColor: '#DC2626',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            opacity: forcingLogout ? 0.6 : 1,
            whiteSpace: 'nowrap',
          }}
        >
          <LogOut size={16} />
          {forcingLogout ? 'Processing...' : 'Force Logout All'}
        </button>
      </div>
    </div>
  );
};

export default AppSettings;

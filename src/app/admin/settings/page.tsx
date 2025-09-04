'use client';

import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [name, setName] = useState('Admin User');
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('');
  const [theme, setTheme] = useState('light');
  const [loading, setLoading] = useState(false);

  // Load theme from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('theme');
    if (stored) setTheme(stored);
  }, []);

  const handleSave = async () => {
    if (!name || !email) {
      alert('Name and Email are required ⚠️');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5050/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, theme }),
      });

      if (!res.ok) throw new Error('Failed to update user');

      if (password.trim()) {
        const passRes = await fetch('http://localhost:5050/api/user/password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });

        if (!passRes.ok) throw new Error('Password update failed');
      }

      localStorage.setItem('theme', theme);
      alert('Settings updated ✅');
      setPassword('');
    } catch (err) {
      console.error('Save error:', err);
      alert('Failed to update settings ❌');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5050/api/logout', {
        method: 'POST',
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Logout failed');

      alert('Logged out 🚪');
      window.location.href = '/login';
    } catch (err) {
      console.error('Logout error:', err);
      alert('Logout failed ❌');
    }
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">⚙️ Settings</h1>

      <div className="space-y-6">
        {/* Profile Info */}
        <div className="bg-white p-6 shadow rounded-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">👤 Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border rounded text-gray-800"
              />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border rounded text-gray-800"
              />
            </div>
          </div>
        </div>

        {/* Password Section */}
        <div className="bg-white p-6 shadow rounded-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">🔒 Change Password</h2>
          <input
            type="password"
            placeholder="New Password (optional)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded text-gray-800"
          />
        </div>

        {/* Theme Toggle */}
        <div className="bg-white p-6 shadow rounded-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">🌓 Theme</h2>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full px-4 py-2 border rounded text-gray-800"
          >
            <option value="light">☀️ Light</option>
            <option value="dark">🌙 Dark</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex justify-between mt-6">
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            onClick={handleLogout}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg shadow disabled:opacity-50"
          >
            {loading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
}
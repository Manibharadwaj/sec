'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useState } from 'react';

const sampleData = {
  '2025-07-21': [
    { name: 'Mon', attendance: 80 },
    { name: 'Tue', attendance: 75 },
    { name: 'Wed', attendance: 85 },
    { name: 'Thu', attendance: 90 },
    { name: 'Fri', attendance: 70 },
  ],
  '2025-07-14': [
    { name: 'Mon', attendance: 72 },
    { name: 'Tue', attendance: 68 },
    { name: 'Wed', attendance: 80 },
    { name: 'Thu', attendance: 85 },
    { name: 'Fri', attendance: 77 },
  ],
};

export default function AttendancePage() {
  const [selectedWeek, setSelectedWeek] = useState('2025-07-21');
  const data = sampleData[selectedWeek] || [];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 drop-shadow-sm">📊 Student Attendance Overview</h1>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <label className="text-gray-700 font-medium flex items-center gap-2">
          Select Week:
          <select
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value)}
            className="ml-2 border border-gray-300 rounded-lg px-4 py-2 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
          >
            {Object.keys(sampleData).map((week) => (
              <option key={week} value={week}>
                Week starting {week}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="bg-white text-black rounded-2xl p-6 shadow-lg transition hover:shadow-xl">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#4b5563" />
            <YAxis stroke="#4b5563" />
            <Tooltip contentStyle={{ backgroundColor: '#f9fafb', borderRadius: '8px' }} />
            <Bar dataKey="attendance" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
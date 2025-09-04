'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function TeacherDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // 🔐 Role-based guard
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user.role !== 'TEACHER') {
      router.push('/unauthorized');
    }
  }, [status, session, router]);

  if (status === 'loading') {
    return <p className="text-gray-700 p-6">Loading...</p>;
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold mb-4 text-blue-800">Welcome, Teacher 👩‍🏫</h1>

      {/* Quick Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow p-4 rounded-xl">
          <h2 className="text-xl font-semibold text-gray-700">Total Classes</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">6</p>
        </div>
        <div className="bg-white shadow p-4 rounded-xl">
          <h2 className="text-xl font-semibold text-gray-700">Total Students</h2>
          <p className="text-3xl font-bold text-green-600 mt-2">120</p>
        </div>
        <div className="bg-white shadow p-4 rounded-xl">
          <h2 className="text-xl font-semibold text-gray-700">Today's Classes</h2>
          <p className="text-3xl font-bold text-orange-600 mt-2">3</p>
        </div>
        <div className="bg-white shadow p-4 rounded-xl">
          <h2 className="text-xl font-semibold text-gray-700">Pending Attendance</h2>
          <p className="text-3xl font-bold text-red-600 mt-2">2</p>
        </div>
      </div>

      {/* Schedule */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Today's Schedule</h2>
        <ul className="space-y-3">
          {[
            { subject: "Math - Grade 8", time: "9:00 AM - 9:45 AM", room: "203" },
            { subject: "Science - Grade 9", time: "11:00 AM - 11:45 AM", room: "108" },
            { subject: "English - Grade 7", time: "2:00 PM - 2:45 PM", room: "311" },
          ].map(({ subject, time, room }) => (
            <li
              key={subject}
              className="p-4 bg-gray-50 rounded-lg flex justify-between items-center"
            >
              <div>
                <p className="font-medium text-lg">{subject}</p>
                <p className="text-sm text-gray-600">{time}</p>
              </div>
              <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded">
                Room {room}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Mark Attendance
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            View Timetable
          </button>
          <button className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">
            Manage Classes
          </button>
          <button className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900">
            Settings
          </button>
        </div>
      </div>
    </div>
  );
}
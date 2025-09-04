'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Calendar, BookOpen, ClipboardList, Bell, User } from 'lucide-react';

export default function StudentDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // 🔐 Redirect if not authenticated or not student
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    } else if (status === 'authenticated' && session?.user?.role !== 'STUDENT') {
      router.replace('/unauthorized');
    }
  }, [status, session, router]);

  // 💡 Confirm before exit
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  if (status === 'loading') {
    return <p className="text-center mt-20 text-gray-600">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-8">
      {/* Greeting */}
      <div className="mb-8 flex items-center gap-4">
        <div className="bg-indigo-100 p-3 rounded-full">
          <User className="text-indigo-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Hi, {session?.user?.name || 'Student'} 👋
          </h1>
          <p className="text-gray-600">Welcome back to your student portal dashboard</p>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <Card title="Attendance" icon={<ClipboardList className="text-blue-500" />} value="92%" subtitle="Till this semester" />
        <Card title="Next Class" icon={<Calendar className="text-green-500" />} value="Maths with Mr. Sharma" subtitle="Today at 10:30 AM" />
        <Card title="Subjects" icon={<BookOpen className="text-yellow-500" />} value="6" subtitle="This semester" />
        <Card title="Notifications" icon={<Bell className="text-red-500" />} value="3 new announcements" subtitle="Last 24 hours" />
      </div>

      {/* Announcements */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Recent Announcements</h2>
          <button className="text-sm text-indigo-600 hover:underline">View all</button>
        </div>
        <ul className="divide-y divide-gray-200">
          <li className="py-3">
            <p className="text-gray-700 font-medium">Internal exams begin on Aug 5th 🎯</p>
            <p className="text-sm text-gray-500">2 hours ago</p>
          </li>
          <li className="py-3">
            <p className="text-gray-700 font-medium">Cultural fest registrations open 🎉</p>
            <p className="text-sm text-gray-500">1 day ago</p>
          </li>
          <li className="py-3">
            <p className="text-gray-700 font-medium">Fee payment last date extended 🧾</p>
            <p className="text-sm text-gray-500">3 days ago</p>
          </li>
        </ul>
      </div>
    </div>
  );
}

function Card({
  title,
  icon,
  value,
  subtitle,
}: {
  title: string;
  icon: JSX.Element;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-gray-700">{title}</h3>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}
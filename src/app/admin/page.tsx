'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminHome() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [summary, setSummary] = useState({
    students: 0,
    teachers: 0,
    feesCollected: 0,
  });

  const [loading, setLoading] = useState(true);

  // 🔐 Redirect if not logged in or not admin
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user.role !== 'ADMIN') {
      router.push('/unauthorized'); // Redirect if not an admin
    }
  }, [status, session, router]);

  // 🧠 Fetch dashboard data only after session is ready
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch('/api/admin/summary');
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error('Dashboard summary fetch failed:', err);
        alert('❌ Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (status === 'authenticated' && session?.user.role === 'ADMIN') {
      fetchSummary();
    }
  }, [status, session]);

  // ⏳ Loading state
  if (status === 'loading') {
    return <div className="text-center mt-32 text-gray-600">🔄 Checking session...</div>;
  }

  // ✅ Render dashboard only for admins
  return (
    <div>
      <h1 className="text-3xl font-bold mb-4 text-black">🏠 Admin Dashboard</h1>
      <p className="text-gray-700">Welcome, Admin! Here's a quick overview of your school management system.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <h2 className="text-xl font-semibold text-blue-700">
            👩‍🎓 {loading ? 'Loading...' : summary.students} Students
          </h2>
        </div>
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <h2 className="text-xl font-semibold text-green-700">
            👨‍🏫 {loading ? 'Loading...' : summary.teachers} Teachers
          </h2>
        </div>
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <h2 className="text-xl font-semibold text-yellow-700">
            💰 ₹{loading ? 'Loading...' : (summary.feesCollected ?? 0).toLocaleString()} Collected
          </h2>
        </div>
      </div>
    </div>
  );
}
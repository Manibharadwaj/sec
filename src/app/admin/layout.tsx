'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useSession } from "next-auth/react";
import { Label } from "recharts";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const { data: session } = useSession();

  // ✅ Extract admin name from session
  const adminName = session?.user?.name || "Admin";
  const adminInitial = adminName.charAt(0).toUpperCase();

  const navItems = [
    { label: "🏠 Dashboard", href: "/admin" },
    { label: "👩‍🎓 Students", href: "/admin/students" },
    { label: "👨‍🏫 Teachers", href: "/admin/teachers" },
    { label: "👨‍👩‍👧‍👦 Parents", href: "/admin/parents" },
    { label: "📅 Attendance", href: "/admin/attendance" },
    { label: "📚 Classes", href: "/admin/classes" },
    { label: "💰 Fees", href: "/admin/fees" },
    { label: "✅ Approval",href:"/admin/approval" },
    { label: "📒 Records", href:"/admin/records"},
    { label: "⚙️ Settings", href: "/admin/settings" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-500 text-white flex flex-col justify-between shadow-xl">
        <div className="p-6 space-y-6">
          {/* Admin Icon */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-300 text-black font-bold flex items-center justify-center rounded-2xl shadow-md text-xl">
              {adminInitial}
            </div>
            <div>
              <h2 className="text-lg font-semibold">{adminName}</h2>
              <p className="text-sm opacity-80">Admin Panel</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2 mt-6">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block px-4 py-2 rounded-xl bg-blue-600 hover:bg-yellow-400 hover:text-black text-white font-medium transition-all duration-200 transform hover:scale-105 shadow-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Exit Button */}
        <div className="p-4">
          <button
            onClick={() => setShowModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all duration-200"
          >
            <LogOut size={18} />
            Exit
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gray-100 p-8 overflow-y-auto">{children}</main>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 text-black">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <h2 className="text-lg font-bold mb-4">Confirm Exit</h2>
            <p className="mb-6">Do you really want to exit?</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => router.push("/login")}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Yes, Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
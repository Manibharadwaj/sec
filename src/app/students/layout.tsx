"use client";
import Link from "next/link";
import { PropsWithChildren, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/students" },
  { name: "Timetable", href: "/students/timetable" },
  { name: "Subjects", href: "/students/subjects" },
  { name: "Attendance", href: "/students/attendance" },
  { name: "Grades", href: "/students/grades" },
];

export default function StudentLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleExit = () => {
    setShowConfirm(true);
  };

  const confirmExit = () => {
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-gray-100 text-black">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg p-4 flex flex-col justify-between rounded-r-2xl">
        <div>
          {/* Logo + Title */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center text-green-800 font-bold">
              S
            </div>
            <h2 className="text-2xl font-bold text-green-700">Student Panel</h2>
          </div>

          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-lg p-2 rounded-lg hover:bg-green-100 transition",
                  pathname === item.href
                    ? "bg-green-200 text-green-900 font-semibold"
                    : "text-gray-700"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Exit Button */}
        <div className="mt-6">
          <button
            onClick={handleExit}
            className="w-full bg-red-100 text-red-600 hover:bg-red-200 font-semibold py-2 rounded-lg transition"
          >
            Exit
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 text-gray-900">{children}</main>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
            <h3 className="text-xl font-semibold mb-4">Confirm Exit</h3>
            <p className="mb-6 text-gray-700">Are you sure you want to exit?</p>
            <div className="flex justify-around">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmExit}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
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
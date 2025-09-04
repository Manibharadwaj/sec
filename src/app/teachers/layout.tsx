"use client";
import Link from "next/link";
import { PropsWithChildren, useState } from "react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
  { name: "Dashboard", href: "/teachers" },
  { name: "Timetable", href: "/teachers/timetable" },
  { name: "Classes", href: "/teachers/classes" },
  { name: "Attendance", href: "/teachers/attendance" },
  { name: "Grades", href: "/teachers/grades" },
];

export default function TeachersLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);

  const handleConfirmExit = () => {
    setShowDialog(false);
    router.push("/");
  };

  return (
    <>
      <div className="min-h-screen flex bg-gray-100 text-black">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-xl p-4 rounded-r-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-blue-700 text-white font-bold w-8 h-8 flex items-center justify-center rounded-full">
                T
              </div>
              <h2 className="text-2xl font-bold text-blue-700">Teacher Panel</h2>
            </div>

            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-lg p-2 rounded-lg font-medium hover:bg-blue-100 hover:text-blue-700 transition-colors",
                    pathname === item.href
                      ? "bg-blue-200 text-blue-900 font-semibold"
                      : "text-gray-800"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Exit Button */}
          <div className="mt-8">
            <button
              onClick={() => setShowDialog(true)}
              className="w-full text-center bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-800 font-semibold py-2 rounded-lg transition-colors"
            >
              Exit
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>

      {/* Exit Confirmation Modal */}
      {showDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Confirm Exit</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to leave the Teacher Panel?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowDialog(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmExit}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
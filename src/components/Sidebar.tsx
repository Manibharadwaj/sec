import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, BookOpen, LayoutDashboard } from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
  { name: "Students", href: "/students", icon: <Users size={18} /> },
  { name: "Teachers", href: "/teachers", icon: <BookOpen size={18} /> },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-200 shadow-sm">
      <div className="p-6 font-bold text-2xl text-blue-700 tracking-wide border-b border-gray-200">
        🏫 School Admin
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ease-in-out
                ${isActive
                  ? "bg-blue-100 text-blue-700 font-semibold shadow-inner"
                  : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                }`}
            >
              {item.icon}
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
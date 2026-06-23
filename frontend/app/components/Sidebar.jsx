"use client";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutGrid,
  History as HistoryIcon,
  BarChart3,
  Settings,
  Upload,
  LogOut,
  MessageSquare,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { label: "Interview History", icon: HistoryIcon, href: "/history" },
  { label: "Analytics", icon: BarChart3, href: "/analytics" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname(); // 👈 get current route

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="w-9 h-9 rounded-lg bg-indigo-500 flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-gray-900 leading-none">InterviewAI</p>
          <p className="text-[10px] tracking-wider text-indigo-500 font-semibold">PRACTICE PLATFORM</p>
        </div>
      </div>

      <div className="px-4 mb-4">
        <button
          onClick={() => router.push("/resume")}
          className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-xl py-3 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload Resume
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/"); // 👈 dynamic active check
          const linkClass = isActive
            ? "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors bg-indigo-50 text-indigo-600"
            : "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-gray-600 hover:bg-gray-50";

          return (
            <a key={item.label} href={item.href} className={linkClass}>
              <Icon className="w-4 h-4" />
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="px-4 pb-4">
        <button
          onClick={() => {
            localStorage.removeItem("token");
            router.push("/login");
          }}
          className="w-full flex items-center justify-center gap-2 text-gray-500 hover:bg-gray-50 font-medium rounded-xl py-2.5 text-sm transition-colors border border-gray-100"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
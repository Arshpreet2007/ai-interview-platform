"use client";
import { Search, Bell, ChevronDown, Settings, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Topbar() {
  const router = useRouter();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUserData({ name: data.name || data.email?.split("@")[0] || "User", email: data.email || "" });
        }
      } catch {}
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const initials = userData?.name
    ? userData.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  return (
    <div className="flex items-center justify-between mb-8">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search interviews, topics..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="relative w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center">
          <Bell className="w-4 h-4 text-gray-500" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
            3
          </span>
        </button>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setProfileMenuOpen(!profileMenuOpen); }}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-1.5 transition-colors hover:bg-gray-50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-bold text-white">
              {initials}
            </div>
            <span className="text-sm font-medium text-gray-900">{userData?.name || "User"}</span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-200 bg-white shadow-lg z-50 overflow-hidden">
              <div className="border-b border-gray-200 px-4 py-3">
                <p className="text-sm font-bold text-gray-900">{userData?.name || "User"}</p>
                <p className="text-xs text-gray-400">{userData?.email || ""}</p>
              </div>
              <div>
                <button
                  onClick={() => { setProfileMenuOpen(false); router.push("/dashboard?tab=settings"); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Settings size={14} /> Settings
                </button>
              </div>
              <div className="border-t border-gray-200">
                <button
                  onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

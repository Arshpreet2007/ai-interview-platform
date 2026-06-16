"use client";


import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutGrid,
  Mic,
  History as HistoryIcon,
  BarChart3,  
  Settings,
  Upload,
  LogOut,
  MessageSquare,
  Atom,
  Hexagon,
  Network,
  Database,
  FileCode2,
  FileType2,
  CircuitBoard,
  Infinity as InfinityIcon,
  Users,
  Smile,
  Meh,
  Target,
} from "lucide-react";

const CATEGORIES = [
  { name: "React", icon: Atom, iconBg: "bg-sky-100 text-sky-500" },
  { name: "Node.js", icon: Hexagon, iconBg: "bg-green-100 text-green-500" },
  { name: "Databases", icon: Database, iconBg: "bg-orange-100 text-orange-500" },
  { name: "System Design", icon: Network, iconBg: "bg-purple-100 text-purple-500" },
  { name: "HR", icon: Users, iconBg: "bg-pink-100 text-pink-500" },
  { name: "JavaScript", icon: FileCode2, iconBg: "bg-yellow-100 text-yellow-600" },
  { name: "TypeScript", icon: FileType2, iconBg: "bg-blue-100 text-blue-500" },
  { name: "Python", icon: CircuitBoard, iconBg: "bg-indigo-100 text-indigo-500" },
  { name: "DevOps", icon: InfinityIcon, iconBg: "bg-gray-100 text-gray-500" },
];

const DIFFICULTIES = [
  { name: "easy", label: "Easy", desc: "Fundamentals & basics", icon: Smile, ring: "border-green-400 bg-green-50", text: "text-green-600" },
  { name: "medium", label: "Medium", desc: "Practical scenarios", icon: Meh, ring: "border-orange-400 bg-orange-50", text: "text-orange-600" },
  { name: "hard", label: "Hard", desc: "Advanced concepts", icon: Target, ring: "border-red-400 bg-red-50", text: "text-red-600" },
];

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { label: "Practice", icon: Mic, href: "/practice" },
  { label: "Interview History", icon: HistoryIcon, href: "/history" },
  { label: "Analytics", icon: BarChart3, href: "/analytics" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

export default function PracticePage() {
  const router = useRouter();
  const pathname = usePathname();
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [useResume, setUseResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!category || !difficulty) {
      setError("Please select a category and difficulty.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, difficulty, useResume }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create session");
      router.push(`/session/${data.sessionId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedDiff = DIFFICULTIES.find((d) => d.name === difficulty);
console.log('jjjjjjjjjj')

  return (
    <div className="min-h-screen bg-gray-50 flex">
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
            const active = pathname === item.href;
            const linkClass = active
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

      <main className="ml-64 flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Start a Practice Session</h1>
          <p className="text-gray-400 text-sm">Choose a category and difficulty to begin.</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Choose a Topic</h2>
          <div className="grid grid-cols-3 gap-3 mb-8">
            {CATEGORIES.map((cat) => {
              const CatIcon = cat.icon;
              const selected = category === cat.name;
              const cardClass = selected
                ? "flex items-start gap-3 p-4 rounded-xl border text-left transition-colors border-indigo-400 bg-indigo-50"
                : "flex items-start gap-3 p-4 rounded-xl border text-left transition-colors border-gray-100 hover:border-gray-200";
              return (
                <button key={cat.name} onClick={() => setCategory(cat.name)} className={cardClass}>
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${cat.iconBg}`}>
                    <CatIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{cat.name}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <h2 className="text-lg font-bold text-gray-900 mb-4">Select Difficulty</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {DIFFICULTIES.map((d) => {
              const DiffIcon = d.icon;
              const selected = difficulty === d.name;
              const cardClass = selected
                ? `flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors ${d.ring} ${d.text}`
                : "flex items-start gap-3 p-4 rounded-xl border border-gray-100 text-left transition-colors";
              return (
                <button key={d.name} onClick={() => setDifficulty(d.name)} className={cardClass}>
                  <DiffIcon className="w-5 h-5 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900">{d.label}</p>
                    <p className="text-xs text-gray-400">{d.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mb-6 p-4 rounded-xl bg-gray-50 border border-gray-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setUseResume(!useResume)}
                className={`w-11 h-6 rounded-full relative transition-colors ${useResume ? "bg-indigo-500" : "bg-gray-300"}`}
              >
                <div
                  className={`w-[18px] h-[18px] rounded-full bg-white absolute top-[3px] transition-all shadow ${
                    useResume ? "left-[23px]" : "left-[3px]"
                  }`}
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Personalise with my resume</p>
                <p className="text-xs text-gray-400">Questions will reflect your background and skills</p>
              </div>
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          {category && difficulty && selectedDiff && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 mb-4 text-sm text-indigo-700">
              <span className="font-semibold">{category}</span>
              {" · "}
              <span className={`font-semibold ${selectedDiff.text}`}>{selectedDiff.label}</span>
              {useResume ? " · Resume on" : ""} · 5 questions
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={loading}
            className={`w-full font-semibold rounded-xl py-3 text-white transition-colors ${
              loading ? "bg-indigo-300 cursor-not-allowed" : "bg-indigo-500 hover:bg-indigo-600"
            }`}
          >
            {loading ? "Generating your questions..." : "Start Interview →"}
          </button>
        </div>
      </main>
    </div>
  );
}




"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  Mic,
  History as HistoryIcon,
  BarChart3,
  Settings,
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
  Moon,
  Sun,
  Bell,
  ChevronRight,
  Search,
  BookOpen,
  Zap,
  Sparkles,
  MessageCircle,
  TrendingUp,
  Target as TargetIcon,
  Check,
  Map,
  FileText,
} from "lucide-react";

const CATEGORIES = [
  { name: "React", icon: Atom, color: "text-sky-500", bg: "bg-sky-100 dark:bg-sky-500/10" },
  { name: "Node.js", icon: Hexagon, color: "text-green-500", bg: "bg-green-100 dark:bg-green-500/10" },
  { name: "Databases", icon: Database, color: "text-orange-500", bg: "bg-orange-100 dark:bg-orange-500/10" },
  { name: "System Design", icon: Network, color: "text-purple-500", bg: "bg-purple-100 dark:bg-purple-500/10" },
  { name: "HR", icon: Users, color: "text-pink-500", bg: "bg-pink-100 dark:bg-pink-500/10" },
  { name: "JavaScript", icon: FileCode2, color: "text-yellow-500", bg: "bg-yellow-100 dark:bg-yellow-500/10" },
  { name: "TypeScript", icon: FileType2, color: "text-blue-500", bg: "bg-blue-100 dark:bg-blue-500/10" },
  { name: "Python", icon: CircuitBoard, color: "text-indigo-500", bg: "bg-indigo-100 dark:bg-indigo-500/10" },
  { name: "DevOps", icon: InfinityIcon, color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-500/10" },
  { name: "Behavioral", icon: Users, color: "text-teal-500", bg: "bg-teal-100 dark:bg-teal-500/10" },
];

const DIFFICULTIES = [
  {
    name: "easy",
    label: "Easy",
    desc: "Fundamentals & basics",
    badge: "Beginner friendly",
    icon: Smile,
    color: "text-green-500",
    ring: "border-green-500",
    bg: "bg-green-50 dark:bg-green-500/10",
    badgeClass: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",
  },
  {
    name: "medium",
    label: "Medium",
    desc: "Practical scenarios",
    badge: "Recommended",
    icon: Meh,
    color: "text-amber-500",
    ring: "border-amber-500",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    badgeClass: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  },
  {
    name: "hard",
    label: "Hard",
    desc: "Advanced concepts",
    badge: "For experienced",
    icon: Target,
    color: "text-red-500",
    ring: "border-red-500",
    bg: "bg-red-50 dark:bg-red-500/10",
    badgeClass: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  },
];

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { label: "Practice", icon: Mic, href: "/practice" },
  { label: "Interview History", icon: HistoryIcon, href: "/history" },
  { label: "Analytics", icon: BarChart3, href: "/analytics" },
  { label: "Roadmap", icon: Map, href: "/roadmap" },
  { label: "Resume", icon: FileText, href: "/resume" },
  { label: "AI Feedback", icon: MessageCircle, href: "/feedback" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

const TIPS = [
  "Choose a topic you want to improve",
  "Start with Easy and level up",
  "AI will provide instant feedback",
  "Review suggestions and improve",
];

const GET_ITEMS = [
  { icon: Sparkles, label: "AI Generated Questions", sub: "Personalized to your level", color: "text-indigo-500", bg: "bg-indigo-100 dark:bg-indigo-500/10" },
  { icon: MessageCircle, label: "Instant Feedback", sub: "Detailed answers & suggestions", color: "text-green-500", bg: "bg-green-100 dark:bg-green-500/10" },
  { icon: TrendingUp, label: "Performance Tracking", sub: "Track your improvement", color: "text-amber-500", bg: "bg-amber-100 dark:bg-amber-500/10" },
  { icon: TargetIcon, label: "Interview Simulation", sub: "Real interview experience", color: "text-pink-500", bg: "bg-pink-100 dark:bg-pink-500/10" },
];

function CircularProgress({ pct }: { pct: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex h-[90px] w-[90px] items-center justify-center">
      <svg width={90} height={90} className="-rotate-90">
        <circle cx={45} cy={45} r={r} fill="none" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth={6} />
        <circle
          cx={45}
          cy={45}
          r={r}
          fill="none"
          className="stroke-indigo-500"
          strokeWidth={6}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-lg font-extrabold text-slate-900 dark:text-white">{pct}%</div>
    </div>
  );
}

export default function PracticePage() {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [useResume, setUseResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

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

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen bg-[#f5f5fb] font-sans dark:bg-[#0f0f1a]">
        {/* Sidebar */}
        <aside className="fixed z-20 flex h-screen w-[250px] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#13131f]">
          <div className="border-b border-slate-200 px-5 py-6 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
                <MessageSquare size={18} className="text-white" />
              </div>
              <div>
                <p className="text-[16px] font-extrabold leading-tight text-slate-900 dark:text-white">InterviewAI</p>
                <p className="text-[9px] font-bold tracking-widest text-indigo-500">PRACTICE PLATFORM</p>
              </div>
            </div>
          </div>

          <div className="px-3.5 pb-3 pt-4">
            <button
              onClick={handleStart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/35 transition-transform hover:-translate-y-0.5"
            >
              <Zap size={16} /> Start Interview
            </button>
          </div>

          <nav className="flex-1 px-2.5 pt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/practice";
              return (
                <button
                  key={item.label}
                  onClick={() => router.push(item.href)}
                  className={`mb-0.5 flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-50 font-semibold text-indigo-500 dark:bg-indigo-500/10"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
            <button
              onClick={() => {
                localStorage.removeItem("token");
                router.push("/login");
              }}
              className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </aside>

        <main className="ml-[250px] flex flex-1 flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
            <div className="flex max-w-[560px] flex-1 items-center gap-2.5">
              <div className="flex flex-1 items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700 dark:bg-[#22223a]">
                <Search size={15} className="text-slate-400" />
                <input
                  placeholder="Search interviews, topics..."
                  className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                />
                <span className="whitespace-nowrap rounded-md bg-slate-200 px-2 py-0.5 text-[11px] text-slate-400 dark:bg-slate-700 dark:text-slate-400">
                  ⌘ K
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setDark(!dark)}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
              >
                {dark ? <Sun size={15} className="text-amber-500" /> : <Moon size={15} className="text-slate-500" />}
              </button>
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
                >
                  <Bell size={15} className="text-slate-500 dark:text-slate-400" />
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                    2
                  </span>
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-11 z-[100] w-[280px] rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Notifications</p>
                    </div>
                    {[
                      { icon: "🎯", title: "New session available", time: "2 mins ago" },
                      { icon: "📊", title: "Your score improved!", time: "1 hour ago" },
                    ].map((n, i) => (
                      <div key={i} className="flex gap-2.5 border-b border-slate-200 px-4 py-3 last:border-b-0 dark:border-slate-800">
                        <span className="text-lg">{n.icon}</span>
                        <div>
                          <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{n.title}</p>
                          <p className="text-[11px] text-slate-400">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-bold text-white">
                  A
                </div>
                <div>
                  <p className="text-[13px] font-bold text-slate-900 dark:text-white">Arsh</p>
                  <p className="text-[11px] text-slate-400">Free Plan</p>
                </div>
                <ChevronRight size={14} className="text-slate-400" />
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-8 py-7">
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_300px]">
              {/* LEFT COLUMN - Main Form */}
              <div>
                <div className="mb-7">
                  <h1 className="mb-2 text-[28px] font-extrabold text-slate-900 dark:text-white">Start a Practice Session</h1>
                  <p className="max-w-[500px] text-[15px] text-slate-500 dark:text-slate-400">
                    Choose a topic and difficulty level to begin your AI-powered interview practice.
                  </p>
                </div>

                <div className="rounded-[20px] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#1a1a2e]">
                  {/* Topic Selection */}
                  <div className="mb-8">
                    <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Choose a Topic</p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                      {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const selected = category === cat.name;
                        return (
                          <button
                            key={cat.name}
                            onClick={() => setCategory(cat.name)}
                            className={`relative flex flex-col items-center gap-2 rounded-[14px] px-2.5 py-4 text-[13px] font-medium transition-all ${
                              selected
                                ? "-translate-y-0.5 border-2 border-indigo-500 bg-indigo-50 font-bold text-indigo-500 shadow-lg shadow-indigo-500/20 dark:bg-indigo-500/10"
                                : "border-[1.5px] border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"
                            }`}
                          >
                            <Icon size={22} className={selected ? "text-indigo-500" : ""} />
                            {cat.name}
                            {selected && (
                              <div className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500">
                                <Check size={12} className="text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Selection */}
                  <div className="mb-8">
                    <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Select Difficulty</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {DIFFICULTIES.map((d) => {
                        const DiffIcon = d.icon;
                        const selected = difficulty === d.name;
                        return (
                          <button
                            key={d.name}
                            onClick={() => setDifficulty(d.name)}
                            className={`rounded-[14px] p-4 text-left transition-all ${
                              selected
                                ? `-translate-y-0.5 border-2 ${d.ring} ${d.bg} shadow-lg`
                                : "border-[1.5px] border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
                            }`}
                          >
                            <div className="mb-1.5 flex items-center gap-2">
                              <DiffIcon size={16} className={selected ? d.color : "text-slate-500 dark:text-slate-400"} />
                              <p className={`text-[15px] font-bold ${selected ? d.color : "text-slate-900 dark:text-white"}`}>{d.label}</p>
                            </div>
                            <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{d.desc}</p>
                            <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${d.badgeClass}`}>{d.badge}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Resume Toggle */}
                  <div className="mb-6 rounded-[14px] border border-slate-200 bg-slate-50 p-4 px-4.5 shadow-sm dark:border-slate-700 dark:bg-[#22223a]">
                    <label className="flex cursor-pointer items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setUseResume(!useResume)}
                        className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${
                          useResume ? "bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"
                        }`}
                      >
                        <span
                          className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${
                            useResume ? "left-[23px]" : "left-[3px]"
                          }`}
                        />
                      </button>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Personalise with my resume</p>
                        <p className="text-xs text-slate-400">Questions tailored to your background and skills</p>
                      </div>
                    </label>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  {/* Selection Summary */}
                  {category && difficulty && selectedDiff && (
                    <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4.5 py-3.5 text-[13px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                      <Sparkles size={16} className="text-indigo-500" />
                      <span>
                        <strong>{category}</strong> · <strong>{selectedDiff.label}</strong>
                        {useResume ? " · Resume on" : ""} · 5 questions
                      </span>
                    </div>
                  )}

                  {/* Start Button */}
                  <button
                    onClick={handleStart}
                    disabled={loading}
                    className={`w-full rounded-2xl px-4 py-4 text-base font-bold tracking-wide text-white transition-all ${
                      loading
                        ? "cursor-not-allowed bg-indigo-300"
                        : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"
                    }`}
                  >
                    {loading ? "Generating your questions..." : "Start Practice Session →"}
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN - Widgets */}
              <div>
                <div className="sticky top-[92px] space-y-5">
                  {/* Progress Widget */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-5 text-center text-sm font-bold text-slate-900 dark:text-white">Today's Progress</p>
                    <div className="mb-4 flex justify-center">
                      <CircularProgress pct={60} />
                    </div>
                    <p className="mb-4 text-center text-sm font-semibold text-slate-900 dark:text-white">Keep it up! You're doing great</p>
                    <div>
                      <div className="mb-1.5 flex justify-between">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Practice Goal</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">6 / 10 sessions</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700">
                        <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
                      </div>
                    </div>
                  </div>

                  {/* Quick Tips Widget */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <BookOpen size={15} className="text-amber-500" /> Quick Tips
                    </p>
                    <div className="space-y-3">
                      {TIPS.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          <Check size={15} className="mt-0.5 flex-shrink-0 text-green-500" />
                          <p className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* What You'll Get Widget */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-4 text-sm font-bold text-slate-900 dark:text-white">What You'll Get</p>
                    <div className="space-y-3.5">
                      {GET_ITEMS.map((item, i) => {
                        const Icon = item.icon;
                        return (
                          <div key={i} className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] ${item.bg}`}>
                              <Icon size={16} className={item.color} />
                            </div>
                            <div>
                              <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{item.label}</p>
                              <p className="text-[11px] text-slate-400">{item.sub}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
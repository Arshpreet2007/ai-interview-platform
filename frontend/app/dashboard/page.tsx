"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";
import {
  LayoutGrid, Mic, History as HistoryIcon, BarChart3, FileText, Settings,
  Upload, LogOut, MessageSquare, Search, Atom, Hexagon, Network, Database,
  FileCode2, FileType2, CircuitBoard, Infinity as InfinityIcon, Users,
  ArrowRight, Moon, Sun, Bell, ChevronRight, Trophy, CheckCircle, Zap,
  MessageCircle, ArrowUpRight, ArrowDownRight, BookOpen,
  Sparkles, TrendingUp, Target, Smile, Meh, Check,
  Calendar, ChevronDown, Star, Mail, Globe, LifeBuoy, Ticket,
  Send, Loader2, AlertCircle, X, CheckCircle2, KeyRound,
} from "lucide-react";

const CATEGORIES = [
  { name: "React", icon: Atom, color: "#0ea5e9", bg: "#e0f2fe" },
  { name: "Node.js", icon: Hexagon, color: "#22c55e", bg: "#dcfce7" },
  { name: "Databases", icon: Database, color: "#f97316", bg: "#ffedd5" },
  { name: "System Design", icon: Network, color: "#a855f7", bg: "#f3e8ff" },
  { name: "HR", icon: Users, color: "#ec4899", bg: "#fce7f3" },
  { name: "JavaScript", icon: FileCode2, color: "#eab308", bg: "#fef9c3" },
  { name: "TypeScript", icon: FileType2, color: "#3b82f6", bg: "#dbeafe" },
  { name: "Python", icon: CircuitBoard, color: "#6366f1", bg: "#e0e7ff" },
  { name: "DevOps", icon: InfinityIcon, color: "#6b7280", bg: "#f3f4f6" },
];

const DIFFICULTIES = [
  { name: "easy", label: "Easy", color: "#22c55e", bg: "#f0fdf4", icon: Smile, desc: "Fundamentals & basics", badge: "Beginner friendly", badgeBg: "#dcfce7", badgeColor: "#16a34a" },
  { name: "medium", label: "Medium", color: "#f59e0b", bg: "#fffbeb", icon: Meh, desc: "Practical scenarios", badge: "Recommended", badgeBg: "#fef3c7", badgeColor: "#b45309" },
  { name: "hard", label: "Hard", color: "#ef4444", bg: "#fef2f2", icon: Target, desc: "Advanced concepts", badge: "For experienced", badgeBg: "#fee2e2", badgeColor: "#dc2626" },
];

interface PastSession {
  id: string; category: string; difficulty: string; status: string;
  score?: number; createdAt: string; questions: { id: string }[];
}

function Skeleton({ w = "100%", h = 16, r = 8 }: { w?: string | number; h?: number; r?: number }) {
  return (
    <div
      className="animate-pulse rounded-lg bg-slate-100 dark:bg-[#2d2d4a]"
      style={{ width: w, height: h, borderRadius: r }}
    />
  );
}

function CircularProgress({ pct }: { pct: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex h-[90px] w-[90px] items-center justify-center">
      <svg width={90} height={90} className="-rotate-90">
        <circle cx={45} cy={45} r={r} fill="none" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth={6} />
        <circle
          cx={45} cy={45} r={r} fill="none" className="stroke-indigo-500" strokeWidth={6}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-lg font-extrabold text-slate-900 dark:text-white">{pct}%</div>
    </div>
  );
}

function LineTrendChart({ points }: { points: { date: string; avg: number }[] }) {
  const w = 280;
  const h = 80;
  const pad = { top: 8, right: 8, bottom: 20, left: 8 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxVal = Math.max(...points.map(p => p.avg), 1);
  const minVal = Math.min(...points.map(p => p.avg), 0);
  const range = maxVal - minVal || 1;
  const xStep = points.length > 1 ? innerW / (points.length - 1) : 0;
  const toX = (i: number) => pad.left + (points.length > 1 ? i * xStep : innerW / 2);
  const toY = (v: number) => pad.top + innerH - ((v - minVal) / range) * innerH;

  const pathD = points.length
    ? points.map((p, i) => `${i === 0 ? "M" : "L"}${toX(i)},${toY(p.avg)}`).join(" ")
    : "";

  return (
    <svg width={w} height={h} className="overflow-visible">
      {points.map((p, i) => (
        <line key={i} x1={toX(i)} y1={pad.top + innerH} x2={toX(i)} y2={toY(p.avg)} stroke="#e2e8f0" strokeWidth={1} strokeDasharray="3" />
      ))}
      {pathD && (
        <>
          <path d={pathD} fill="none" stroke="#6366f1" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p, i) => (
            <circle key={i} cx={toX(i)} cy={toY(p.avg)} r={3} fill="#6366f1" stroke="white" strokeWidth={2} />
          ))}
        </>
      )}
      {points.map((p, i) => (
        <text key={i} x={toX(i)} y={pad.top + innerH + 14} textAnchor="middle" fill="#94a3b8" fontSize={9} fontFamily="sans-serif">
          {p.date.split(" ")[0]}
        </text>
      ))}
    </svg>
  );
}

function DonutChart({ segments }: { segments: { pct: number; color: string }[] }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={100} height={100} className="-rotate-90">
      {segments.map((seg, i) => {
        const len = (seg.pct / 100) * circ;
        const dashOffset = -offset;
        offset += len;
        return (
          <circle key={i} cx={50} cy={50} r={r} fill="none" stroke={seg.color} strokeWidth={18} strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={dashOffset} strokeLinecap="butt" />
        );
      })}
    </svg>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dark, setDark] = useState(false);

  // Persist dark mode
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") setDark(true);
  }, []);

  const toggleDark = () => {
    setDark(prev => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };
  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState<PastSession[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [useResume, setUseResume] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [settings, setSettings_] = useState({ emailNotifs: true, sessionReminders: false, language: "English" });

  // Settings sub-tabs
  const [settingsTab, setSettingsTab] = useState<"general" | "email" | "language" | "support" | "tickets">("general");

  // Change Email
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [emailErrors, setEmailErrors] = useState<Record<string, string>>({});
  const [emailLoading, setEmailLoading] = useState(false);

  // Language
  const { lang: currentLang, setLang: setContextLang, t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [languageLoading, setLanguageLoading] = useState(false);

  // Support Ticket
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketCategory, setTicketCategory] = useState("bug");
  const [ticketErrors, setTicketErrors] = useState<Record<string, string>>({});
  const [ticketLoading, setTicketLoading] = useState(false);
  const [tickets, setTickets] = useState<{ id: string; subject: string; category: string; status: string; createdAt: string }[]>([]);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Fetch tickets when opening tickets tab
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:3000/api/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } catch { /* silently fail */ }
    };
    if (settingsTab === "tickets") fetchTickets();
  }, [settingsTab]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:3000/api/sessions", { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (res.ok) setHistory(data);
      } catch {} finally { setHistoryLoading(false); }
    };
    fetchHistory();
  }, []);

  const scored = history.filter(h => h.score !== null && h.score !== undefined);
  const totalInterviews = history.length;
  const avgScore = scored.length ? Math.round(scored.reduce((s, h) => s + (h.score || 0), 0) / scored.length * 10) : 0;
  const completedSessions = history.filter(h => h.status === "completed").length;

  let bestTopic = "—";
  let bestTopicScore = 0;
  if (scored.length) {
    const byTopic: Record<string, number[]> = {};
    scored.forEach(h => { byTopic[h.category] = byTopic[h.category] || []; byTopic[h.category].push(h.score || 0); });
    Object.entries(byTopic).forEach(([cat, scores]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg > bestTopicScore) { bestTopicScore = avg; bestTopic = cat; }
    });
  }

  const getScoreColor = (score?: number) => !score ? "#9ca3af" : score >= 8 ? "#22c55e" : score >= 6 ? "#f59e0b" : "#ef4444";

  const handleStart = async () => {
    if (!category || !difficulty) { setStartError("Please select a topic and difficulty."); return; }
    setStartError(""); setStarting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/sessions", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, difficulty, useResume }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      router.push(`/session/${data.sessionId}`);
    } catch (err: any) { setStartError(err.message); } finally { setStarting(false); }
  };

  const filteredHistory = history.filter(h =>
    h.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.difficulty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryStats = CATEGORIES.map(cat => {
    const sessions = scored.filter(h => h.category === cat.name);
    const avg = sessions.length ? Math.round(sessions.reduce((s, h) => s + (h.score || 0), 0) / sessions.length * 10) : 0;
    return { ...cat, sessions: sessions.length, avg };
  }).filter(c => c.sessions > 0).sort((a, b) => b.sessions - a.sessions);

  // Analytics - date range filter
  const [analyticsRange, setAnalyticsRange] = useState<"7" | "30" | "all">("7");
  const [analyticsRangeOpen, setAnalyticsRangeOpen] = useState(false);
  const RANGE_OPTIONS = [
    { value: "7" as const, label: "Last 7 days" },
    { value: "30" as const, label: "Last 30 days" },
    { value: "all" as const, label: "All time" },
  ];

  const getDateRangeFilter = (range: "7" | "30" | "all") => {
    if (range === "all") return () => true;
    const cutoff = new Date(Date.now() - parseInt(range) * 24 * 60 * 60 * 1000);
    return (h: PastSession) => new Date(h.createdAt) > cutoff;
  };

  const rangeFilter = getDateRangeFilter(analyticsRange);
  const scoredInRange = scored.filter(rangeFilter);
  const historyInRange = history.filter(rangeFilter);
  const totalInterviewsInRange = historyInRange.length;
  const avgScoreInRange = scoredInRange.length ? Math.round(scoredInRange.reduce((s, h) => s + (h.score || 0), 0) / scoredInRange.length * 10) : 0;
  const completedSessionsInRange = historyInRange.filter(h => h.status === "completed").length;

  // Analytics derived data
  const trendDays = analyticsRange === "all" ? 30 : parseInt(analyticsRange);
  const trendPoints: { date: string; avg: number }[] = [];
  if (scoredInRange.length) {
    const dayBuckets: Record<string, number[]> = {};
    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      dayBuckets[key] = [];
    }
    scoredInRange.forEach(h => {
      const key = new Date(h.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      if (dayBuckets[key] !== undefined) dayBuckets[key].push(h.score || 0);
    });
    Object.entries(dayBuckets).forEach(([date, scores]) => {
      const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) : 0;
      trendPoints.push({ date, avg });
    });
  }

  const excellent = scored.filter(h => (h.score ?? 0) >= 8).length;
  const good = scored.filter(h => (h.score ?? 0) >= 6 && (h.score ?? 0) < 8).length;
  const average = scored.filter(h => (h.score ?? 0) >= 4 && (h.score ?? 0) < 6).length;
  const needsWork = scored.filter(h => (h.score ?? 0) < 4).length;
  const donutTotal = excellent + good + average + needsWork || 1;
  const donutSegments = [
    { label: "Excellent (8-10)", count: excellent, pct: Math.round((excellent / donutTotal) * 100), color: "#22c55e" },
    { label: "Good (6-7)", count: good, pct: Math.round((good / donutTotal) * 100), color: "#f59e0b" },
    { label: "Average (4-5)", count: average, pct: Math.round((average / donutTotal) * 100), color: "#f97316" },
    { label: "Needs Work (0-3)", count: needsWork, pct: Math.round((needsWork / donutTotal) * 100), color: "#ef4444" },
  ];

  const sortedCatStats = [...categoryStats].sort((a, b) => b.avg - a.avg);
  const strengths = sortedCatStats.filter(c => c.avg >= 70).slice(0, 3);
  const weaknesses = sortedCatStats.filter(c => c.avg < 70).slice(-3).reverse();
  const weakestTopic = weaknesses.length ? weaknesses[0].name : (sortedCatStats.length ? sortedCatStats[sortedCatStats.length - 1].name : "your topics");
  const aiInsight = weaknesses.length
    ? `Focus on ${weaknesses[0].name} — your average of ${weaknesses[0].avg}% is the lowest across all topics. Try one practice session per day to bring it above 70%.`
    : strengths.length
    ? `Great job! You're performing well across all topics. Keep up the practice to maintain your edge.`
    : `Start a practice session to receive personalized AI insights.`;

  const sessionsThisWeek = history.filter(h => {
    const d = new Date(h.createdAt);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return d > weekAgo;
  }).length;

  const recentActivities = history.slice(0, 5).map(s => ({
    icon: s.status === "completed" ? CheckCircle : BookOpen,
    iconBg: s.status === "completed" ? "#dcfce7" : "#e0e7ff",
    iconColor: s.status === "completed" ? "#22c55e" : "#6366f1",
    title: s.status === "completed" ? `Completed ${s.category} Interview` : `Started ${s.category} Practice`,
    desc: s.score ? `Scored ${s.score * 10}%` : `${s.difficulty} difficulty`,
    time: new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    id: s.id,
  }));

  const skillsData = [
    { name: "Problem Solving", pct: Math.min(avgScore + 8, 100), color: "#6366f1" },
    { name: "Technical Knowledge", pct: Math.min(avgScore + 2, 100), color: "#22c55e" },
    { name: "Communication", pct: Math.min(avgScore - 5, 100), color: "#3b82f6" },
    { name: "System Design", pct: Math.max(avgScore - 25, 10), color: "#f59e0b" },
  ];

  const NAV = [
    { id: "dashboard", label: t("nav.dashboard"), icon: LayoutGrid },
    { id: "practice", label: t("nav.practice"), icon: Mic },
    { id: "history", label: t("nav.history"), icon: HistoryIcon },
    { id: "analytics", label: t("nav.analytics"), icon: BarChart3 },
    { id: "feedback", label: t("nav.feedback"), icon: MessageCircle },
    { id: "settings", label: t("nav.settings"), icon: Settings },
  ];

  const selectedDiff = DIFFICULTIES.find(d => d.name === difficulty);
  const practiceGoal = 10;
  const sessionsThisGoal = Math.min(completedSessions, practiceGoal);
  const goalPct = Math.round((sessionsThisGoal / practiceGoal) * 100);

  const TIPS = [
    "Choose a topic you want to improve",
    "Start with Easy and level up",
    "AI will provide instant feedback",
    "Review suggestions and improve",
  ];

  const GET_ITEMS = [
    { icon: Sparkles, label: "AI Generated Questions", sub: "Personalized to your level", color: "#6366f1", bg: "#eef2ff" },
    { icon: MessageCircle, label: "Instant Feedback", sub: "Detailed answers & suggestions", color: "#22c55e", bg: "#dcfce7" },
    { icon: TrendingUp, label: "Performance Tracking", sub: "Track your improvement", color: "#f59e0b", bg: "#fef9c3" },
    { icon: Target, label: "Interview Simulation", sub: "Real interview experience", color: "#ec4899", bg: "#fce7f3" },
  ];

  // ── Toast auto-dismiss ──
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen bg-[#f5f5fb] font-sans dark:bg-[#0f0f1a]">
        {/* Sidebar */}
        <aside className="fixed z-20 flex h-screen w-[230px] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#13131f]">
          <div className="border-b border-slate-200 px-5 pb-4 pt-[22px] dark:border-slate-800">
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

          <div className="px-3.5 pb-2 pt-3.5">
            <button
              onClick={() => router.push("/resume")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/35"
            >
              <Upload size={15} /> Upload Resume
            </button>
          </div>

          <nav className="flex-1 px-2.5 pt-1.5">
            {NAV.map(item => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`mb-0.5 flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? "bg-indigo-50 font-semibold text-indigo-500 dark:bg-indigo-500/10"
                      : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                  }`}
                >
                  <Icon size={16} />{item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
            <button
              onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
              className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </aside>

        <main className="ml-[230px] flex flex-1 flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex h-[60px] items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
            <div className="flex max-w-[560px] flex-1 items-center gap-2.5">
              <div className="flex flex-1 items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700 dark:bg-[#22223a]">
                <Search size={15} className="text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search interviews, topics..."
                  className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                />
                <span className="whitespace-nowrap rounded-md bg-slate-200 px-2 py-0.5 text-[11px] text-slate-400 dark:bg-slate-700 dark:text-slate-400">⌘ K</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleDark}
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
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">2</span>
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-11 z-[100] w-[280px] rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Notifications</p>
                    </div>
                    {[{ icon: "🎯", title: "New session available", time: "2 mins ago" }, { icon: "📊", title: "Your score improved!", time: "1 hour ago" }].map((n, i) => (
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
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-[#22223a]">
                  <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-bold text-white">U</div>
                  <p className="text-[13px] font-bold text-slate-900 dark:text-white">User</p>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-12 z-[100] w-[220px] rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="border-b border-slate-200 px-4 py-4 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-bold text-white">U</div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">User</p>
                          <p className="text-xs text-slate-400">Signed in</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-2">
                      <button onClick={() => { setUserMenuOpen(false); setActiveTab("settings"); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#22223a]">
                        <Settings size={15} /> Settings
                      </button>
                      <button onClick={() => { setUserMenuOpen(false); router.push("/resume"); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#22223a]">
                        <Upload size={15} /> Upload Resume
                      </button>
                      <button onClick={() => { setUserMenuOpen(false); toggleDark(); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#22223a]">
                        {dark ? <Sun size={15} /> : <Moon size={15} />} {dark ? "Light Mode" : "Dark Mode"}
                      </button>
                      <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
                      <button onClick={() => { localStorage.removeItem("token"); router.push("/login"); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10">
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6">
            {/* DASHBOARD TAB */}
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
                {/* Left */}
                <div>
                  {/* Hero */}
                  <div className="mb-5 flex items-center justify-between rounded-[18px] border border-slate-200 bg-white px-6 py-[22px] dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div>
                      <h1 className="mb-1.5 text-xl font-extrabold text-slate-900 dark:text-white">Ready to ace your next interview?</h1>
                      <p className="text-[13px] text-slate-500 dark:text-slate-400">Pick a topic and difficulty — AI generates tailored questions and scores your answers instantly.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab("practice")}
                      className="ml-5 flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/35"
                    >
                      Start Practice <ArrowRight size={16} />
                    </button>
                  </div>

                  {/* Stats */}
                  <div className="mb-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {[
                      { label: "Total Interviews", value: historyLoading ? "—" : totalInterviews, icon: FileText, iconBg: "#eef2ff", iconColor: "#6366f1", growth: "+20%", up: true },
                      { label: "Average Score", value: historyLoading ? "—" : `${avgScore}%`, icon: BarChart3, iconBg: "#dcfce7", iconColor: "#22c55e", growth: "-5%", up: false },
                      { label: "Best Topic", value: historyLoading ? "—" : bestTopic, icon: Trophy, iconBg: "#fef9c3", iconColor: "#f59e0b", growth: `Viewed ${Math.max(scored.filter(s => s.category === bestTopic).length, 0)} times`, up: true },
                      { label: "Sessions Completed", value: historyLoading ? "—" : completedSessions, icon: CheckCircle, iconBg: "#dbeafe", iconColor: "#3b82f6", growth: "+100%", up: true },
                    ].map((card, i) => {
                      const Icon = card.icon;
                      return (
                        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-[18px] dark:border-slate-800 dark:bg-[#1a1a2e]">
                          <div className="mb-3.5 flex items-start justify-between">
                            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px]" style={{ background: card.iconBg }}>
                              <Icon size={17} color={card.iconColor} />
                            </div>
                          </div>
                          <p className="mb-1 text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
                          <p className="mb-1.5 text-[22px] font-extrabold text-slate-900 dark:text-white">{card.value}</p>
                          <div className="flex items-center gap-1">
                            {card.up ? <ArrowUpRight size={12} className="text-green-500" /> : <ArrowDownRight size={12} className="text-red-500" />}
                            <span className={`text-[11px] font-semibold ${card.up ? "text-green-500" : "text-red-500"}`}>{card.growth}</span>
                            <span className="text-[11px] text-slate-400">vs last month</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Skills Overview */}
                  <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-5 flex items-center justify-between">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Skills Overview</h2>
                      <button onClick={() => setActiveTab("analytics")} className="text-[13px] font-semibold text-indigo-500">View Details</button>
                    </div>
                    {skillsData.map((skill, i) => (
                      <div key={i} className="mb-4">
                        <div className="mb-2 flex justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-[7px]" style={{ background: `${skill.color}18` }}>
                              {i === 0 ? <Trophy size={13} color={skill.color} /> : i === 1 ? <Zap size={13} color={skill.color} /> : i === 2 ? <MessageCircle size={13} color={skill.color} /> : <Network size={13} color={skill.color} />}
                            </div>
                            <span className="text-sm font-medium text-slate-900 dark:text-white">{skill.name}</span>
                          </div>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">{historyLoading ? "—" : `${skill.pct}%`}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ background: skill.color, width: historyLoading ? "0%" : `${skill.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Preparation Suggestion */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-1.5 flex items-center justify-between">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Preparation Suggestion</h2>
                      <button onClick={() => setActiveTab("practice")} className="text-[13px] font-semibold text-indigo-500">View All Suggestions</button>
                    </div>
                    <p className="mb-4 text-xs text-slate-400">Based on your last interview on {bestTopic !== "—" ? bestTopic : "React"} Developer</p>
                    <div className="flex items-center gap-4 rounded-[14px] bg-slate-50 p-[18px] dark:bg-[#22223a]">
                      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                        <Trophy size={20} className="text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <p className="mb-1 text-sm font-bold text-slate-900 dark:text-white">Focus on State Management</p>
                        <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">You missed 3 out of 5 questions related to State Management.</p>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-500 dark:bg-indigo-500/10">Redux & Context API</span>
                          <span className="text-[11px] text-slate-400">📋 12 Questions</span>
                          <span className="text-[11px] text-slate-400">⏱ 20 mins</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab("practice")}
                        className="whitespace-nowrap rounded-[10px] border-[1.5px] border-slate-200 bg-white px-4.5 py-2.5 text-[13px] font-bold text-indigo-500 dark:border-slate-700 dark:bg-[#1a1a2e]"
                      >
                        Start Practice
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Panel - Recent Activities */}
                <div>
                  <div className="sticky top-[84px] rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-5 flex items-center justify-between">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">My Recent Activities</h2>
                      <button onClick={() => setActiveTab("history")} className="text-[13px] font-semibold text-indigo-500">View All</button>
                    </div>
                    {historyLoading ? [1, 2, 3].map(i => (
                      <div key={i} className="mb-5 flex gap-3">
                        <Skeleton w={40} h={40} r={10} />
                        <div className="flex-1">
                          <Skeleton w="80%" h={13} />
                          <div className="mt-1.5"><Skeleton w="60%" h={11} /></div>
                        </div>
                      </div>
                    )) : recentActivities.length === 0 ? (
                      <div className="py-7 text-center">
                        <p className="text-[13px] text-slate-400">No activities yet</p>
                        <button onClick={() => setActiveTab("practice")} className="mt-3 rounded-lg bg-indigo-500 px-4 py-2 text-[13px] font-semibold text-white">Start Now</button>
                      </div>
                    ) : recentActivities.map((a, i) => {
                      const Icon = a.icon;
                      return (
                        <div
                          key={i}
                          onClick={() => router.push(`/session/${history[i]?.id}/results`)}
                          className="mb-4.5 flex cursor-pointer gap-3 rounded-[10px] p-2 transition-colors hover:bg-slate-50 dark:hover:bg-[#22223a]"
                        >
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: a.iconBg }}>
                            <Icon size={18} color={a.iconColor} />
                          </div>
                          <div className="flex-1">
                            <p className="mb-0.5 text-[13px] font-bold text-slate-900 dark:text-white">{a.title}</p>
                            <p className="mb-1 text-xs text-slate-500 dark:text-slate-400">{a.desc}</p>
                            <p className="text-[11px] text-slate-400">{a.time}</p>
                          </div>
                        </div>
                      );
                    })}

                    {/* Quick Stats */}
                    <div className="mt-1 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <p className="mb-3 text-[13px] font-bold text-slate-900 dark:text-white">Quick Stats</p>
                      {[
                        { label: "This Week", value: `${history.filter(h => new Date(h.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} sessions` },
                        { label: "Streak", value: "3 days 🔥" },
                        { label: "Next Goal", value: "10 sessions" },
                      ].map((s, i) => (
                        <div key={i} className={`flex justify-between py-2 ${i < 2 ? "border-b border-slate-200 dark:border-slate-800" : ""}`}>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{s.label}</span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{s.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PRACTICE TAB */}
            {activeTab === "practice" && (
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_320px]">
                {/* LEFT COLUMN */}
                <div>
                  <div className="mb-6">
                    <h1 className="mb-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">Start a Practice Session</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Choose a topic and difficulty to begin your AI interview.</p>
                  </div>

                  <div className="rounded-[20px] border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    {/* Topic */}
                    <div className="mb-7">
                      <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Choose a Topic</p>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
                        {CATEGORIES.map(cat => {
                          const Icon = cat.icon;
                          const selected = category === cat.name;
                          return (
                            <button
                              key={cat.name}
                              onClick={() => setCategory(cat.name)}
                              className={`flex flex-col items-center gap-2 rounded-[14px] px-2.5 py-4 text-[13px] transition-all ${selected ? "-translate-y-0.5 font-bold shadow-lg" : "border-[1.5px] border-slate-200 bg-slate-50 font-medium text-slate-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"}`}
                              style={selected ? { border: `2px solid ${cat.color}`, background: cat.bg, color: cat.color, boxShadow: `0 4px 12px ${cat.color}25` } : undefined}
                            >
                              <Icon size={22} />{cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Difficulty */}
                    <div className="mb-7">
                      <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Select Difficulty</p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {DIFFICULTIES.map(d => {
                          const DiffIcon = d.icon;
                          const selected = difficulty === d.name;
                          return (
                            <button
                              key={d.name}
                              onClick={() => setDifficulty(d.name)}
                              className={`rounded-[14px] p-4 text-left transition-all ${selected ? "-translate-y-0.5 shadow-lg" : "border-[1.5px] border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"}`}
                              style={selected ? { border: `2px solid ${d.color}`, background: d.bg, boxShadow: `0 4px 12px ${d.color}25` } : undefined}
                            >
                              <div className="mb-1.5 flex items-center gap-2">
                                <DiffIcon size={16} color={selected ? d.color : "#6b7280"} />
                                <p className="text-[15px] font-bold" style={{ color: selected ? d.color : undefined }}>
                                  <span className={selected ? "" : "text-slate-900 dark:text-white"}>{d.label}</span>
                                </p>
                              </div>
                              <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{d.desc}</p>
                              <span
                                className="inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
                                style={{ background: d.badgeBg, color: d.badgeColor }}
                              >
                                {d.badge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Resume toggle */}
                    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#22223a]">
                      <label className="flex cursor-pointer items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setUseResume(!useResume)}
                          className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${useResume ? "bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"}`}
                        >
                          <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${useResume ? "left-[23px]" : "left-[3px]"}`} />
                        </button>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">Personalise with my resume</p>
                          <p className="text-xs text-slate-400">Questions tailored to your background</p>
                        </div>
                      </label>
                    </div>

                    {startError && (
                      <div className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                        {startError}
                      </div>
                    )}

                    {category && difficulty && (
                      <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-[13px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                        📋 <strong>{category}</strong> · <strong>{difficulty}</strong>{useResume ? " · Resume on" : ""} · 5 questions
                      </div>
                    )}

                    <button
                      onClick={handleStart}
                      disabled={starting}
                      className={`w-full rounded-2xl py-[15px] text-base font-bold text-white transition-all ${starting ? "cursor-not-allowed bg-indigo-300" : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"}`}
                    >
                      {starting ? "Generating questions..." : "Start Interview →"}
                    </button>
                  </div>
                </div>

                {/* RIGHT COLUMN - Widgets */}
                <div>
                  <div className="sticky top-[84px] space-y-5">
                    {/* Today's Progress */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-5 text-center text-sm font-bold text-slate-900 dark:text-white">Today's Progress</p>
                      <div className="mb-4 flex justify-center">
                        <CircularProgress pct={historyLoading ? 0 : goalPct} />
                      </div>
                      <p className="mb-4 text-center text-sm font-semibold text-slate-900 dark:text-white">
                        {goalPct >= 100 ? "Goal reached! 🎉" : "Keep it up! You're doing great"}
                      </p>
                      <div>
                        <div className="mb-1.5 flex justify-between">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Practice Goal</span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {historyLoading ? "—" : `${sessionsThisGoal} / ${practiceGoal} sessions`}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
                            style={{ width: historyLoading ? "0%" : `${goalPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Quick Tips */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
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

                    {/* What You'll Get */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-4 text-sm font-bold text-slate-900 dark:text-white">What You'll Get</p>
                      <div className="space-y-3.5">
                        {GET_ITEMS.map((item, i) => {
                          const Icon = item.icon;
                          return (
                            <div key={i} className="flex items-center gap-3">
                              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: item.bg }}>
                                <Icon size={16} color={item.color} />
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
            )}

            {/* HISTORY TAB */}
            {activeTab === "history" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">Interview History</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{history.length} sessions total</p>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-[#1a1a2e]">
                    <Search size={15} className="text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search by topic..."
                      className="w-[200px] border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    />
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#22223a]">
                        {["Topic", "Difficulty", "Questions", "Score", "Status", "Date", ""].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {historyLoading ? [1, 2, 3, 4, 5].map(i => (
                        <tr key={i}><td colSpan={7} className="p-4"><Skeleton h={14} /></td></tr>
                      )) : filteredHistory.length === 0 ? (
                        <tr><td colSpan={7} className="p-12 text-center text-sm text-slate-400">No sessions found</td></tr>
                      ) : filteredHistory.map(s => {
                        const cat = CATEGORIES.find(c => c.name === s.category);
                        const Icon = cat ? cat.icon : FileText;
                        const diff = DIFFICULTIES.find(d => d.name === s.difficulty);
                        return (
                          <tr
                            key={s.id}
                            onClick={() => router.push(`/session/${s.id}/results`)}
                            className="cursor-pointer border-t border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-[#22223a]"
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-lg" style={{ background: cat?.bg ?? "#f3f4f6" }}>
                                  <Icon size={15} color={cat?.color ?? "#6b7280"} />
                                </div>
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">{s.category}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize" style={{ background: diff?.bg, color: diff?.color }}>
                                {s.difficulty}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">{s.questions.length}</td>
                            <td className="px-4 py-3.5">
                              <span className="text-sm font-bold" style={{ color: getScoreColor(s.score) }}>
                                {s.score !== null && s.score !== undefined ? `${s.score}/10` : "—"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                                style={{ background: s.status === "completed" ? "#dcfce7" : "#fef9c3", color: s.status === "completed" ? "#16a34a" : "#d97706" }}
                              >
                                {s.status}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">
                              {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </td>
                            <td className="px-4 py-3.5"><ChevronRight size={16} className="text-slate-400" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === "analytics" && (
              <div className="max-w-5xl">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">Analytics</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Your performance overview across all sessions.</p>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setAnalyticsRangeOpen(!analyticsRangeOpen)}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-[#1a1a2e]"
                    >
                      <Calendar size={14} className="text-slate-400" />
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {RANGE_OPTIONS.find(o => o.value === analyticsRange)?.label}
                      </span>
                      <ChevronDown size={14} className="text-slate-400" />
                    </button>
                    {analyticsRangeOpen && (
                      <div className="absolute right-0 top-10 z-50 w-40 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1a1a2e]">
                        {RANGE_OPTIONS.map(opt => (
                          <button
                            key={opt.value}
                            onClick={() => { setAnalyticsRange(opt.value); setAnalyticsRangeOpen(false); }}
                            className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors first:rounded-t-xl last:rounded-b-xl ${
                              analyticsRange === opt.value
                                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                                : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Total Sessions", value: totalInterviewsInRange, icon: FileText, color: "#6366f1", bg: "#eef2ff" },
                    { label: "Avg Score", value: `${avgScoreInRange}%`, icon: Zap, color: "#22c55e", bg: "#dcfce7" },
                    { label: "Completed", value: completedSessionsInRange, icon: CheckCircle, color: "#3b82f6", bg: "#dbeafe" },
                    { label: "Best Topic", value: bestTopic, icon: Trophy, color: "#f59e0b", bg: "#fef9c3" },
                  ].map((card, i) => {
                    const Icon = card.icon;
                    return (
                      <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#1a1a2e]">
                        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-[9px]" style={{ background: card.bg }}>
                          <Icon size={17} color={card.color} />
                        </div>
                        <p className="mb-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                        <p className="text-lg font-extrabold text-slate-900 dark:text-white">{historyLoading ? "—" : card.value}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Main grid */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {/* Left column - 2/3 width */}
                  <div className="lg:col-span-2 space-y-5">
                    {/* Performance Trend */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Performance Trend</h2>
                        <TrendingUp size={16} className="text-indigo-500" />
                      </div>
                      {historyLoading ? (
                        <Skeleton h={80} />
                      ) : trendPoints.length === 0 ? (
                        <p className="text-sm text-slate-400">No data yet</p>
                      ) : (
                        <div className="flex justify-center">
                          <LineTrendChart points={trendPoints} />
                        </div>
                      )}
                    </div>

                    {/* Score Distribution */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Score Distribution</h2>
                      {historyLoading ? (
                        <Skeleton h={120} />
                      ) : donutTotal <= 1 && !scored.length ? (
                        <p className="text-sm text-slate-400">No data yet. Start practising!</p>
                      ) : (
                        <div className="flex items-center gap-6">
                          <div className="flex flex-col items-center">
                            <DonutChart segments={donutSegments} />
                            <p className="mt-2 text-[11px] font-medium text-slate-500">{scored.length} scored sessions</p>
                          </div>
                          <div className="flex-1 space-y-2.5">
                            {donutSegments.map((seg, i) => (
                              <div key={i} className="flex items-center gap-2.5">
                                <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ background: seg.color }} />
                                <span className="flex-1 text-[12px] text-slate-600 dark:text-slate-300">{seg.label}</span>
                                <span className="text-[13px] font-bold text-slate-900 dark:text-white">{seg.count}</span>
                                <span className="w-8 text-right text-[11px] text-slate-400">{seg.pct}%</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Performance by Topic */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Performance by Topic</h2>
                      </div>
                      {historyLoading ? (
                        [1, 2, 3].map(i => <div key={i} className="mb-4"><Skeleton h={14} /></div>)
                      ) : categoryStats.length === 0 ? (
                        <p className="text-sm text-slate-400">No data yet. Start practising!</p>
                      ) : (
                        categoryStats.map((cat, i) => {
                          const Icon = cat.icon;
                          return (
                            <div key={i} className="mb-3.5 last:mb-0">
                              <div className="mb-1.5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="flex h-6 w-6 items-center justify-center rounded-[6px]" style={{ background: cat.bg }}>
                                    <Icon size={12} color={cat.color} />
                                  </div>
                                  <span className="text-[13px] font-semibold text-slate-900 dark:text-white">{cat.name}</span>
                                </div>
                                <span className="text-[13px] font-bold" style={{ color: cat.color }}>{cat.avg}%</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#22223a]">
                                <div className="h-full rounded-full transition-all" style={{ background: cat.color, width: `${cat.avg}%` }} />
                              </div>
                              <p className="mt-0.5 text-[10px] text-slate-400">{cat.sessions} session{cat.sessions !== 1 ? "s" : ""}</p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Right column - 1/3 width */}
                  <div className="space-y-5">
                    {/* Strengths & Areas to Improve */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Strengths & Areas to Improve</h2>
                      {historyLoading ? (
                        <div className="space-y-3">
                          <Skeleton h={14} /><Skeleton h={14} /><Skeleton h={14} />
                        </div>
                      ) : categoryStats.length === 0 ? (
                        <p className="text-sm text-slate-400">No data yet</p>
                      ) : (
                        <>
                          {strengths.length > 0 && (
                            <div className="mb-4">
                              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-green-600">
                                <Star size={12} className="fill-green-500 text-green-500" /> Strengths
                              </p>
                              {strengths.map((s, i) => (
                                <div key={i} className="mb-2 flex items-center justify-between rounded-xl bg-green-50 px-3 py-2 dark:bg-green-500/10">
                                  <div className="flex items-center gap-2">
                                    <s.icon size={13} color={s.color} />
                                    <span className="text-[13px] font-medium text-slate-900 dark:text-white">{s.name}</span>
                                  </div>
                                  <span className="text-[13px] font-bold text-green-600">{s.avg}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {weaknesses.length > 0 && (
                            <div>
                              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                                <Target size={12} className="text-amber-500" /> Areas to Improve
                              </p>
                              {weaknesses.map((w, i) => (
                                <div key={i} className="mb-2 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 dark:bg-amber-500/10">
                                  <div className="flex items-center gap-2">
                                    <w.icon size={13} color={w.color} />
                                    <span className="text-[13px] font-medium text-slate-900 dark:text-white">{w.name}</span>
                                  </div>
                                  <span className="text-[13px] font-bold text-amber-600">{w.avg}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* AI Insights */}
                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                      <div className="mb-2 flex items-center gap-2">
                        <Sparkles size={15} className="text-indigo-500" />
                        <p className="text-[13px] font-bold text-indigo-700 dark:text-indigo-300">AI Insights</p>
                      </div>
                      <p className="text-[12px] leading-relaxed text-indigo-600 dark:text-indigo-300">
                        {aiInsight}
                      </p>
                    </div>

                    {/* Goal Banner */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-3 flex items-center gap-2 text-[13px] font-bold text-slate-900 dark:text-white">
                        <Target size={15} className="text-rose-500" /> Practice Goal
                      </p>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-500">Sessions this week</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {sessionsThisWeek} / {practiceGoal}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-400 to-purple-500"
                          style={{ width: `${Math.min((sessionsThisWeek / practiceGoal) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-slate-400">
                        {sessionsThisWeek >= practiceGoal
                          ? "🎉 Goal reached! Great work this week."
                          : `${practiceGoal - sessionsThisWeek} more sessions to reach your weekly goal.`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI FEEDBACK TAB */}
            {activeTab === "feedback" && (
              <div>
                <div className="mb-6">
                  <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">AI Feedback</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Detailed feedback from your past sessions.</p>
                </div>
                {historyLoading ? [1, 2, 3].map(i => (
                  <div key={i} className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <Skeleton h={80} />
                  </div>
                )) : history.filter(h => h.score !== null && h.score !== undefined).length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-3 text-4xl">🤖</p>
                    <p className="mb-2 text-base font-bold text-slate-900 dark:text-white">No feedback yet</p>
                    <p className="mb-5 text-sm text-slate-400">Complete a practice session to get AI feedback</p>
                    <button onClick={() => setActiveTab("practice")} className="rounded-[10px] bg-indigo-500 px-6 py-3 text-sm font-semibold text-white">Start Practice</button>
                  </div>
                ) : history.filter(h => h.status === "completed").map(s => {
                  const cat = CATEGORIES.find(c => c.name === s.category);
                  const Icon = cat ? cat.icon : FileText;
                  const diff = DIFFICULTIES.find(d => d.name === s.difficulty);
                  return (
                    <div
                      key={s.id}
                      onClick={() => router.push(`/session/${s.id}/results`)}
                      className="mb-4 cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-500 dark:border-slate-800 dark:bg-[#1a1a2e]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: cat?.bg ?? "#f3f4f6" }}>
                            <Icon size={20} color={cat?.color ?? "#6b7280"} />
                          </div>
                          <div>
                            <p className="mb-1 text-[15px] font-bold text-slate-900 dark:text-white">{s.category} Interview</p>
                            <div className="flex gap-2">
                              <span className="rounded-md px-2 py-0.5 text-xs font-semibold capitalize" style={{ background: diff?.bg, color: diff?.color }}>
                                {s.difficulty}
                              </span>
                              <span className="text-xs text-slate-400">{new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="mb-0.5 text-[28px] font-extrabold" style={{ color: getScoreColor(s.score) }}>{s.score}/10</p>
                          <p className="text-xs text-slate-400">View full feedback →</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === "settings" && (
              <div>
                {/* Toast notification */}
                {toast && (
                  <div className={`fixed top-20 right-6 z-[100] flex items-center gap-2.5 rounded-xl px-5 py-3 shadow-xl text-sm font-medium border ${
                    toast.type === "success"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {toast.type === "success" ? <CheckCircle2 size={18} className="text-emerald-500" /> : <AlertCircle size={18} className="text-red-500" />}
                    {toast.message}
                    <button onClick={() => setToast(null)} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
                  </div>
                )}

                <div className="mb-6">
                  <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">{t("settings.title")}</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{t("settings.desc")}</p>
                </div>

                {/* Sub-tabs - Labels use t() already above */}
                <div className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1 w-fit dark:bg-[#22223a]">
                  {[
                    { id: "general", label: t("settings.general"), icon: Settings },
                    { id: "email", label: t("settings.email"), icon: Mail },
                    { id: "language", label: t("settings.language"), icon: Globe },
                    { id: "support", label: t("settings.support"), icon: LifeBuoy },
                    { id: "tickets", label: t("settings.tickets"), icon: Ticket },
                  ].map(tab => {
                    const Icon = tab.icon;
                    const active = settingsTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSettingsTab(tab.id as any)}
                        className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? "bg-white text-indigo-600 shadow-sm dark:bg-[#13131f] dark:text-indigo-400"
                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <Icon size={14} /> {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* ── GENERAL ── */}
                {settingsTab === "general" && (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Appearance</h2>
                      <div className="flex items-center justify-between border-b border-slate-200 py-3.5 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</p>
                          <p className="text-xs text-slate-400">Switch between light and dark theme</p>
                        </div>
                        <button
                          onClick={toggleDark}
                          className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${dark ? "bg-indigo-500" : "bg-slate-300"}`}
                        >
                          <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${dark ? "left-[23px]" : "left-[3px]"}`} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">Language</p>
                          <p className="text-xs text-slate-400">Currently: {selectedLanguage === "en" ? "English" : selectedLanguage === "hi" ? "हिन्दी" : "ਪੰਜਾਬੀ"}</p>
                        </div>
                        <button onClick={() => setSettingsTab("language")} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-500 dark:bg-indigo-500/10">Change <ChevronRight size={12} /></button>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Notifications</h2>
                      {[
                        { key: "emailNotifs", label: "Email Notifications", desc: "Receive session summaries via email" },
                        { key: "sessionReminders", label: "Session Reminders", desc: "Daily practice reminders" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center justify-between border-b border-slate-200 py-3.5 last:border-b-0 dark:border-slate-800">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                            <p className="text-xs text-slate-400">{item.desc}</p>
                          </div>
                          <button
                            onClick={() => setSettings_({ ...settings, [item.key]: !(settings as any)[item.key] })}
                            className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${(settings as any)[item.key] ? "bg-indigo-500" : "bg-slate-300"}`}
                          >
                            <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${(settings as any)[item.key] ? "left-[23px]" : "left-[3px]"}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Account</h2>
                      <div className="mb-5 flex items-center gap-3.5">
                        <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xl font-bold text-white">U</div>
                        <div>
                          <p className="text-[15px] font-bold text-slate-900 dark:text-white">User</p>
                          <p className="text-[13px] text-slate-400">Free Plan</p>
                        </div>
                      </div>
                      <button onClick={() => setSettingsTab("email")} className="mb-2 flex w-full items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-transparent py-2.5 text-sm font-semibold text-indigo-500 dark:border-slate-700"><Mail size={14} /> Change Email</button>
                      <button onClick={() => setSettingsTab("support")} className="mb-2 flex w-full items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-transparent py-2.5 text-sm font-semibold text-indigo-500 dark:border-slate-700"><LifeBuoy size={14} /> Get Support</button>
                      <button onClick={() => router.push("/forgot-password")} className="mb-2 flex w-full items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-transparent py-2.5 text-sm font-semibold text-amber-600 dark:border-slate-700"><KeyRound size={14} /> Forgot Password</button>
                      <button onClick={() => router.push("/resume")} className="mb-2 w-full rounded-[10px] border border-slate-200 bg-transparent py-2.5 text-sm font-semibold text-indigo-500 dark:border-slate-700">Upload Resume</button>
                      <button onClick={() => { localStorage.removeItem("token"); router.push("/login"); }} className="w-full rounded-[10px] border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">Sign out</button>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Practice Stats</h2>
                      {[
                        { label: "Total Sessions", value: totalInterviews },
                        { label: "Completed Sessions", value: completedSessions },
                        { label: "Average Score", value: `${avgScore}%` },
                        { label: "Best Topic", value: bestTopic },
                      ].map((item, i) => (
                        <div key={i} className={`flex justify-between py-2.5 ${i < 3 ? "border-b border-slate-200 dark:border-slate-800" : ""}`}>
                          <span className="text-sm text-slate-500 dark:text-slate-400">{item.label}</span>
                          <span className="text-sm font-bold text-slate-900 dark:text-white">{historyLoading ? "—" : item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── CHANGE EMAIL ── */}
                {settingsTab === "email" && (
                  <div className="max-w-lg">
                    <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">Update the email address associated with your account.</p>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">New Email Address</label>
                          <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="new@example.com"
                            className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors ${emailErrors.newEmail ? "border-red-400" : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"}`} />
                          {emailErrors.newEmail && <span className="text-xs text-red-500">✗ {emailErrors.newEmail}</span>}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">Current Password</label>
                          <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Enter your password to confirm"
                            className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors ${emailErrors.currentPassword ? "border-red-400" : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"}`} />
                          {emailErrors.currentPassword && <span className="text-xs text-red-500">✗ {emailErrors.currentPassword}</span>}
                        </div>
                        <button onClick={async () => {
                          const errs: Record<string, string> = {};
                          if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) errs.newEmail = "Enter a valid email address.";
                          if (!currentPassword) errs.currentPassword = "Password is required.";
                          setEmailErrors(errs);
                          if (Object.keys(errs).length > 0) return;
                          setEmailLoading(true);
                          try {
                            const token = localStorage.getItem("token");
                            const res = await fetch("http://localhost:3000/api/auth/change-email", {
                              method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                              body: JSON.stringify({ newEmail, password: currentPassword }),
                            });
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.message || "Failed");
                            setToast({ message: "Email changed successfully!", type: "success" });
                            setNewEmail(""); setCurrentPassword("");
                          } catch (err: any) { setToast({ message: err.message, type: "error" }); } finally { setEmailLoading(false); }
                        }} disabled={emailLoading}
                          className={`mt-2 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all ${emailLoading ? "cursor-not-allowed bg-indigo-300" : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"}`}>
                          {emailLoading ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : <><Mail size={16} /> Update Email</>}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── LANGUAGE ── */}
                {settingsTab === "language" && (
                  <div className="max-w-lg">
                    <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">Choose your preferred language for the platform.</p>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="space-y-3">
                        {[
                          { code: "en", label: "English", native: "English", flag: "🇬🇧" },
                          { code: "hi", label: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
                          { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
                        ].map(lang => {
                          const isSelected = selectedLanguage === lang.code;
                          return (
                            <button key={lang.code} onClick={async () => {
                              setSelectedLanguage(lang.code);
                              setContextLang(lang.code as "en" | "hi" | "pa");
                              setLanguageLoading(true);
                              try {
                                const token = localStorage.getItem("token");
                                const res = await fetch("http://localhost:3000/api/auth/language", {
                                  method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                                  body: JSON.stringify({ language: lang.code }),
                                });
                                if (res.ok) setToast({ message: `Language set to ${lang.label}`, type: "success" });
                                else setToast({ message: `Language set to ${lang.label}`, type: "success" });
                              } catch { setToast({ message: `Language set to ${lang.label}`, type: "success" }); } finally { setLanguageLoading(false); }
                            }} disabled={languageLoading}
                              className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all ${isSelected ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"} ${languageLoading ? "opacity-60 cursor-not-allowed" : "hover:border-indigo-300"}`}>
                              <span className="text-2xl">{lang.flag}</span>
                              <div className="flex-1">
                                <p className={`text-sm font-semibold ${isSelected ? "text-indigo-700 dark:text-indigo-300" : "text-slate-900 dark:text-white"}`}>{lang.native}</p>
                                <p className={`text-xs ${isSelected ? "text-indigo-500" : "text-slate-500"}`}>{lang.label}</p>
                              </div>
                              {isSelected && <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500"><Check size={14} className="text-white" /></div>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── SUPPORT / TICKET ── */}
                {settingsTab === "support" && (
                  <div className="max-w-2xl">
                    <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">Facing a problem? Submit a ticket and our team will get back to you.</p>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">Category</label>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { value: "bug", label: "🐛 Bug Report" },
                              { value: "feature", label: "💡 Feature Request" },
                              { value: "account", label: "👤 Account Issue" },
                              { value: "billing", label: "💰 Billing" },
                              { value: "other", label: "❓ Other" },
                            ].map(cat => (
                              <button key={cat.value} onClick={() => setTicketCategory(cat.value)}
                                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${ticketCategory === cat.value ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300" : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"}`}>
                                {cat.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">Subject</label>
                          <input value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} placeholder="Brief summary of your issue"
                            className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors ${ticketErrors.subject ? "border-red-400" : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"}`} />
                          {ticketErrors.subject && <span className="text-xs text-red-500">✗ {ticketErrors.subject}</span>}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">Message</label>
                          <textarea value={ticketMessage} onChange={e => setTicketMessage(e.target.value)} placeholder="Describe your issue in detail…" rows={4}
                            className={`px-3.5 py-2.5 rounded-[10px] text-[15px] outline-none bg-zinc-50 dark:bg-[#22223a] text-zinc-900 dark:text-white border-[1.5px] transition-colors resize-none ${ticketErrors.message ? "border-red-400" : "border-zinc-200 dark:border-zinc-700 focus:border-indigo-500"}`} />
                          {ticketErrors.message && <span className="text-xs text-red-500">✗ {ticketErrors.message}</span>}
                        </div>
                        <button onClick={async () => {
                          const errs: Record<string, string> = {};
                          if (!ticketSubject.trim()) errs.subject = "Subject is required.";
                          if (!ticketMessage.trim()) errs.message = "Message is required.";
                          setTicketErrors(errs);
                          if (Object.keys(errs).length > 0) return;
                          setTicketLoading(true);
                          try {
                            const token = localStorage.getItem("token");
                            const res = await fetch("http://localhost:3000/api/tickets", {
                              method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                              body: JSON.stringify({ subject: ticketSubject, message: ticketMessage, category: ticketCategory }),
                            });
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.message || "Failed");
                            setTickets(prev => [data, ...prev]);
                            setToast({ message: "Ticket submitted successfully!", type: "success" });
                            setTicketSubject(""); setTicketMessage(""); setTicketCategory("bug");
                          } catch (err: any) { setToast({ message: err.message, type: "error" }); } finally { setTicketLoading(false); }
                        }} disabled={ticketLoading}
                          className={`mt-2 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all ${ticketLoading ? "cursor-not-allowed bg-indigo-300" : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"}`}>
                          {ticketLoading ? <><Loader2 size={16} className="animate-spin" /> Submitting…</> : <><Send size={16} /> Submit Ticket</>}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── MY TICKETS ── */}
                {settingsTab === "tickets" && (
                  <div className="max-w-3xl">
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-sm text-slate-500 dark:text-slate-400">Track your support requests.</p>
                      <button onClick={() => setSettingsTab("support")} className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-500 dark:bg-indigo-500/10"><Ticket size={15} /> New Ticket</button>
                    </div>
                    {tickets.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1a1a2e]">
                        <Ticket size={40} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No tickets yet</p>
                        <p className="mt-1 text-xs text-slate-500">Submit a ticket if you need help.</p>
                        <button onClick={() => setSettingsTab("support")} className="mt-4 rounded-lg bg-indigo-500 px-5 py-2 text-sm font-semibold text-white">Create a Ticket</button>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1a1a2e]">
                        <table className="w-full border-collapse">
                          <thead><tr className="bg-slate-50 dark:bg-[#22223a]">{["Subject", "Category", "Status", "Date", ""].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">{h}</th>)}</tr></thead>
                          <tbody>{tickets.map(t => (
                            <tr key={t.id} className="border-t border-slate-200 dark:border-slate-800">
                              <td className="px-4 py-3.5 text-sm font-semibold text-slate-900 dark:text-white">{t.subject}</td>
                              <td className="px-4 py-3.5 text-sm capitalize text-slate-500">{t.category}</td>
                              <td className="px-4 py-3.5">
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${t.status === "open" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" : t.status === "in_progress" ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10" : "bg-slate-100 text-slate-500 dark:bg-slate-800"}`}>
                                  {t.status === "in_progress" ? "In Progress" : t.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-[13px] text-slate-500">{new Date(t.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                              <td className="px-4 py-3.5"><ChevronRight size={16} className="text-slate-400" /></td>
                            </tr>
                          ))}</tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
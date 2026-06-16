"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid, Mic, History as HistoryIcon, BarChart3, FileText, Settings,
  Upload, LogOut, MessageSquare, Search, Atom, Hexagon, Network, Database,
  FileCode2, FileType2, CircuitBoard, Infinity as InfinityIcon, Users,
  ArrowRight, Moon, Sun, Bell, ChevronRight, Trophy, CheckCircle, Zap,
  MessageCircle, ArrowUpRight, ArrowDownRight, BookOpen, Calendar, Star,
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
  { name: "easy", label: "Easy", color: "#22c55e", bg: "#f0fdf4" },
  { name: "medium", label: "Medium", color: "#f59e0b", bg: "#fffbeb" },
  { name: "hard", label: "Hard", color: "#ef4444", bg: "#fef2f2" },
];

interface PastSession {
  id: string; category: string; difficulty: string; status: string;
  score?: number; createdAt: string; questions: { id: string }[];
}

function Skeleton({ w = "100%", h = 16, r = 8, dark = false }: { w?: string | number; h?: number; r?: number; dark?: boolean }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: dark ? "#2d2d4a" : "#f3f4f6", animation: "pulse 1.5s infinite" }} />;
}

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState<PastSession[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [useResume, setUseResume] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [settings, setSettings_] = useState({ emailNotifs: true, sessionReminders: false, language: "English" });

  const t = {
    bg: dark ? "#0f0f1a" : "#f5f5fb",
    surface: dark ? "#1a1a2e" : "#ffffff",
    surfaceAlt: dark ? "#22223a" : "#f8f8fd",
    border: dark ? "#2d2d4a" : "#ebebf5",
    text: dark ? "#f9fafb" : "#111827",
    textSub: dark ? "#9ca3af" : "#6b7280",
    textMuted: dark ? "#6b7280" : "#9ca3af",
    sidebar: dark ? "#13131f" : "#ffffff",
    indigo: "#6366f1",
  };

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

  const getScoreColor = (score?: number) => !score ? t.textMuted : score >= 8 ? "#22c55e" : score >= 6 ? "#f59e0b" : "#ef4444";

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
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "practice", label: "Practice", icon: Mic },
    { id: "history", label: "Interview History", icon: HistoryIcon },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "feedback", label: "AI Feedback", icon: MessageCircle },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Inter', system-ui, sans-serif", display: "flex" }}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}} *{box-sizing:border-box;margin:0;padding:0;}`}</style>

      {/* Sidebar */}
      <aside style={{ width: 230, background: t.sidebar, borderRight: `1px solid ${t.border}`, display: "flex", flexDirection: "column", position: "fixed", height: "100vh", zIndex: 20 }}>
        <div style={{ padding: "22px 20px 16px", borderBottom: `1px solid ${t.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}>
              <MessageSquare size={18} color="#fff" />
            </div>
            <div>
              <p style={{ fontWeight: 800, color: t.text, fontSize: 16, lineHeight: 1.1 }}>InterviewAI</p>
              <p style={{ fontSize: 9, color: "#6366f1", fontWeight: 700, letterSpacing: "0.1em" }}>PRACTICE PLATFORM</p>
            </div>
          </div>
        </div>

        <div style={{ padding: "14px 14px 8px" }}>
          <button onClick={() => router.push("/resume")} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontWeight: 600, borderRadius: 12, padding: "12px", border: "none", cursor: "pointer", fontSize: 14, boxShadow: "0 4px 14px rgba(99,102,241,0.35)" }}>
            <Upload size={15} /> Upload Resume
          </button>
        </div>

        <nav style={{ flex: 1, padding: "6px 10px" }}>
          {NAV.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 2, textAlign: "left", background: active ? "#eef2ff" : "transparent", color: active ? "#6366f1" : t.textSub, fontWeight: active ? 600 : 500, fontSize: 14 }}>
                <Icon size={16} />{item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: "12px 10px", borderTop: `1px solid ${t.border}` }}>
          <button onClick={() => { localStorage.removeItem("token"); router.push("/login"); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, border: "none", background: "transparent", color: t.textSub, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: 230, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <header style={{ background: t.surface, borderBottom: `1px solid ${t.border}`, padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 560 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: t.surfaceAlt, border: `1.5px solid ${t.border}`, borderRadius: 12, padding: "9px 16px", flex: 1 }}>
              <Search size={15} color={t.textMuted} />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search interviews, topics..." style={{ border: "none", background: "none", outline: "none", fontSize: 14, color: t.text, width: "100%" }} />
              <span style={{ fontSize: 11, color: t.textMuted, background: t.border, padding: "2px 8px", borderRadius: 6, whiteSpace: "nowrap" }}>⌘ K</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => setDark(!dark)} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {dark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#6b7280" />}
            </button>
            <div style={{ position: "relative" }}>
              <button onClick={() => setNotifOpen(!notifOpen)} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bell size={15} color={t.textSub} />
                <span style={{ position: "absolute", top: -3, right: -3, width: 16, height: 16, borderRadius: "50%", background: "#ef4444", color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>2</span>
              </button>
              {notifOpen && (
                <div style={{ position: "absolute", right: 0, top: 44, width: 280, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", zIndex: 100 }}>
                  <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.border}` }}><p style={{ fontWeight: 700, color: t.text, fontSize: 14 }}>Notifications</p></div>
                  {[{ icon: "🎯", title: "New session available", time: "2 mins ago" }, { icon: "📊", title: "Your score improved!", time: "1 hour ago" }].map((n, i) => (
                    <div key={i} style={{ padding: "12px 16px", borderBottom: `1px solid ${t.border}`, display: "flex", gap: 10 }}>
                      <span style={{ fontSize: 18 }}>{n.icon}</span>
                      <div><p style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{n.title}</p><p style={{ fontSize: 11, color: t.textMuted }}>{n.time}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>U</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: t.text }}>User</p>
                <p style={{ fontSize: 11, color: t.textMuted }}>Free Plan</p>
              </div>
              <ChevronRight size={14} color={t.textMuted} />
            </div>
          </div>
        </header>

        <div style={{ padding: "24px", flex: 1, overflowY: "auto" }}>

          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
              {/* Left */}
              <div>
                {/* Hero */}
                <div style={{ background: t.surface, borderRadius: 18, border: `1px solid ${t.border}`, padding: "22px 24px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <h1 style={{ fontSize: 20, fontWeight: 800, color: t.text, marginBottom: 6 }}>Ready to ace your next interview?</h1>
                    <p style={{ fontSize: 13, color: t.textSub }}>Pick a topic and difficulty — AI generates tailored questions and scores your answers instantly.</p>
                  </div>
                  <button onClick={() => setActiveTab("practice")} style={{ display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontWeight: 700, borderRadius: 12, padding: "12px 20px", border: "none", cursor: "pointer", fontSize: 14, whiteSpace: "nowrap", boxShadow: "0 4px 14px rgba(99,102,241,0.35)", marginLeft: 20 }}>
                    Start Practice <ArrowRight size={16} />
                  </button>
                </div>

                {/* Stats */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
                  {[
                    { label: "Total Interviews", value: historyLoading ? "—" : totalInterviews, icon: FileText, iconBg: "#eef2ff", iconColor: "#6366f1", growth: "+20%", up: true },
                    { label: "Average Score", value: historyLoading ? "—" : `${avgScore}%`, icon: BarChart3, iconBg: "#dcfce7", iconColor: "#22c55e", growth: "-5%", up: false },
                    { label: "Best Topic", value: historyLoading ? "—" : bestTopic, icon: Trophy, iconBg: "#fef9c3", iconColor: "#f59e0b", growth: `Viewed ${Math.max(scored.filter(s => s.category === bestTopic).length, 0)} times`, up: true },
                    { label: "Sessions Completed", value: historyLoading ? "—" : completedSessions, icon: CheckCircle, iconBg: "#dbeafe", iconColor: "#3b82f6", growth: "+100%", up: true },
                  ].map((card, i) => { const Icon = card.icon; return (
                    <div key={i} style={{ background: t.surface, borderRadius: 16, padding: "18px", border: `1px solid ${t.border}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: card.iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={17} color={card.iconColor} /></div>
                      </div>
                      <p style={{ fontSize: 12, color: t.textSub, marginBottom: 4 }}>{card.label}</p>
                      <p style={{ fontSize: 22, fontWeight: 800, color: t.text, marginBottom: 6 }}>{card.value}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        {card.up ? <ArrowUpRight size={12} color="#22c55e" /> : <ArrowDownRight size={12} color="#ef4444" />}
                        <span style={{ fontSize: 11, color: card.up ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{card.growth}</span>
                        <span style={{ fontSize: 11, color: t.textMuted }}>vs last month</span>
                      </div>
                    </div>
                  ); })}
                </div>

                {/* Skills Overview */}
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px", marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text }}>Skills Overview</h2>
                    <button onClick={() => setActiveTab("analytics")} style={{ fontSize: 13, color: "#6366f1", fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>View Details</button>
                  </div>
                  {skillsData.map((skill, i) => (
                    <div key={i} style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 28, height: 28, borderRadius: 7, background: `${skill.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {i === 0 ? <Trophy size={13} color={skill.color} /> : i === 1 ? <Zap size={13} color={skill.color} /> : i === 2 ? <MessageCircle size={13} color={skill.color} /> : <Network size={13} color={skill.color} />}
                          </div>
                          <span style={{ fontSize: 14, fontWeight: 500, color: t.text }}>{skill.name}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: t.text }}>{historyLoading ? "—" : `${skill.pct}%`}</span>
                      </div>
                      <div style={{ height: 8, background: t.surfaceAlt, borderRadius: 99 }}>
                        <div style={{ height: "100%", borderRadius: 99, background: skill.color, width: historyLoading ? "0%" : `${skill.pct}%`, transition: "width 0.8s ease" }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Preparation Suggestion */}
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text }}>Preparation Suggestion</h2>
                    <button onClick={() => setActiveTab("practice")} style={{ fontSize: 13, color: "#6366f1", fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>View All Suggestions</button>
                  </div>
                  <p style={{ fontSize: 12, color: t.textMuted, marginBottom: 16 }}>Based on your last interview on {bestTopic !== "—" ? bestTopic : "React"} Developer</p>
                  <div style={{ background: t.surfaceAlt, borderRadius: 14, padding: "18px", display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Trophy size={20} color="#6366f1" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>Focus on State Management</p>
                      <p style={{ fontSize: 12, color: t.textSub, marginBottom: 8 }}>You missed 3 out of 5 questions related to State Management.</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: "#eef2ff", color: "#6366f1" }}>Redux & Context API</span>
                        <span style={{ fontSize: 11, color: t.textMuted }}>📋 12 Questions</span>
                        <span style={{ fontSize: 11, color: t.textMuted }}>⏱ 20 mins</span>
                      </div>
                    </div>
                    <button onClick={() => setActiveTab("practice")} style={{ padding: "10px 18px", borderRadius: 10, border: `1.5px solid ${t.border}`, background: t.surface, color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>Start Practice</button>
                  </div>
                </div>
              </div>

              {/* Right Panel - Recent Activities */}
              <div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px", position: "sticky", top: 84 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text }}>My Recent Activities</h2>
                    <button onClick={() => setActiveTab("history")} style={{ fontSize: 13, color: "#6366f1", fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>View All</button>
                  </div>
                  {historyLoading ? [1,2,3].map(i => (
                    <div key={i} style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                      <Skeleton w={40} h={40} r={10} dark={dark} />
                      <div style={{ flex: 1 }}><Skeleton w="80%" h={13} dark={dark} /><div style={{ marginTop: 6 }}><Skeleton w="60%" h={11} dark={dark} /></div></div>
                    </div>
                  )) : recentActivities.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "30px 0" }}>
                      <p style={{ fontSize: 13, color: t.textMuted }}>No activities yet</p>
                      <button onClick={() => setActiveTab("practice")} style={{ marginTop: 12, background: "#6366f1", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>Start Now</button>
                    </div>
                  ) : recentActivities.map((a, i) => {
                    const Icon = a.icon;
                    return (
                      <div key={i} onClick={() => router.push(`/session/${history[i]?.id}/results`)} style={{ display: "flex", gap: 12, marginBottom: 18, cursor: "pointer", padding: "8px", borderRadius: 10, transition: "background 0.15s" }}
                        onMouseEnter={e => (e.currentTarget.style.background = t.surfaceAlt)}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: a.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <Icon size={18} color={a.iconColor} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 2 }}>{a.title}</p>
                          <p style={{ fontSize: 12, color: t.textSub, marginBottom: 4 }}>{a.desc}</p>
                          <p style={{ fontSize: 11, color: t.textMuted }}>{a.time}</p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Stats */}
                  <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 16, marginTop: 4 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 12 }}>Quick Stats</p>
                    {[
                      { label: "This Week", value: `${history.filter(h => new Date(h.createdAt) > new Date(Date.now() - 7*24*60*60*1000)).length} sessions` },
                      { label: "Streak", value: "3 days 🔥" },
                      { label: "Next Goal", value: "10 sessions" },
                    ].map((s, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 2 ? `1px solid ${t.border}` : "none" }}>
                        <span style={{ fontSize: 12, color: t.textSub }}>{s.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: t.text }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRACTICE TAB */}
          {activeTab === "practice" && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: t.text, marginBottom: 6 }}>Start a Practice Session</h1>
                <p style={{ fontSize: 14, color: t.textSub }}>Choose a topic and difficulty to begin your AI interview.</p>
              </div>
              <div style={{ background: t.surface, borderRadius: 20, border: `1px solid ${t.border}`, padding: "32px" }}>
                <div style={{ marginBottom: 28 }}>
                  <p style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 16 }}>Choose a Topic</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10 }}>
                    {CATEGORIES.map(cat => { const Icon = cat.icon; const selected = category === cat.name; return (
                      <button key={cat.name} onClick={() => setCategory(cat.name)} style={{ padding: "16px 10px", borderRadius: 14, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, border: selected ? `2px solid ${cat.color}` : `1.5px solid ${t.border}`, background: selected ? cat.bg : t.surfaceAlt, color: selected ? cat.color : t.textSub, fontWeight: selected ? 700 : 500, fontSize: 13, transition: "all 0.15s", transform: selected ? "translateY(-2px)" : "none", boxShadow: selected ? `0 4px 12px ${cat.color}25` : "none" }}>
                        <Icon size={22} />{cat.name}
                      </button>
                    ); })}
                  </div>
                </div>
                <div style={{ marginBottom: 28 }}>
                  <p style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 16 }}>Select Difficulty</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {DIFFICULTIES.map(d => { const selected = difficulty === d.name; return (
                      <button key={d.name} onClick={() => setDifficulty(d.name)} style={{ padding: "16px", borderRadius: 14, cursor: "pointer", textAlign: "left", border: selected ? `2px solid ${d.color}` : `1.5px solid ${t.border}`, background: selected ? d.bg : t.surfaceAlt, transition: "all 0.15s", transform: selected ? "translateY(-2px)" : "none", boxShadow: selected ? `0 4px 12px ${d.color}25` : "none" }}>
                        <p style={{ fontSize: 15, fontWeight: 700, color: selected ? d.color : t.text, marginBottom: 4 }}>{d.label}</p>
                        <p style={{ fontSize: 12, color: t.textSub }}>{d.name === "easy" ? "Fundamentals & basics" : d.name === "medium" ? "Practical scenarios" : "Advanced concepts"}</p>
                      </button>
                    ); })}
                  </div>
                </div>
                <div style={{ marginBottom: 24, padding: "14px 16px", borderRadius: 12, background: t.surfaceAlt, border: `1px solid ${t.border}` }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                    <div onClick={() => setUseResume(!useResume)} style={{ width: 44, height: 24, borderRadius: 99, position: "relative", background: useResume ? "#6366f1" : t.border, transition: "background 0.2s", flexShrink: 0 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: useResume ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                    </div>
                    <div><p style={{ fontSize: 14, fontWeight: 600, color: t.text }}>Personalise with my resume</p><p style={{ fontSize: 12, color: t.textMuted }}>Questions tailored to your background</p></div>
                  </label>
                </div>
                {startError && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", color: "#dc2626", fontSize: 13, marginBottom: 16 }}>{startError}</div>}
                {category && difficulty && <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 12, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#4338ca", fontWeight: 500 }}>📋 <strong>{category}</strong> · <strong>{difficulty}</strong>{useResume ? " · Resume on" : ""} · 5 questions</div>}
                <button onClick={handleStart} disabled={starting} style={{ width: "100%", padding: "15px", borderRadius: 14, border: "none", background: starting ? "#a5b4fc" : "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontSize: 16, fontWeight: 700, cursor: starting ? "not-allowed" : "pointer", boxShadow: starting ? "none" : "0 4px 20px rgba(99,102,241,0.35)" }}>
                  {starting ? "Generating questions..." : "Start Interview →"}
                </button>
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === "history" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div><h1 style={{ fontSize: 24, fontWeight: 800, color: t.text, marginBottom: 4 }}>Interview History</h1><p style={{ fontSize: 14, color: t.textSub }}>{history.length} sessions total</p></div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, background: t.surface, border: `1.5px solid ${t.border}`, borderRadius: 12, padding: "10px 16px" }}>
                  <Search size={15} color={t.textMuted} />
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by topic..." style={{ border: "none", background: "none", outline: "none", fontSize: 14, color: t.text, width: 200 }} />
                </div>
              </div>
              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr style={{ background: t.surfaceAlt }}>
                    {["Topic","Difficulty","Questions","Score","Status","Date",""].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: t.textSub }}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {historyLoading ? [1,2,3,4,5].map(i => <tr key={i}><td colSpan={7} style={{ padding: "16px" }}><Skeleton h={14} dark={dark} /></td></tr>) :
                      filteredHistory.length === 0 ? <tr><td colSpan={7} style={{ padding: "48px", textAlign: "center", color: t.textMuted, fontSize: 14 }}>No sessions found</td></tr> :
                      filteredHistory.map(s => {
                        const cat = CATEGORIES.find(c => c.name === s.category);
                        const Icon = cat ? cat.icon : FileText;
                        const diff = DIFFICULTIES.find(d => d.name === s.difficulty);
                        return (
                          <tr key={s.id} style={{ borderTop: `1px solid ${t.border}`, cursor: "pointer" }}
                            onClick={() => router.push(`/session/${s.id}/results`)}
                            onMouseEnter={e => (e.currentTarget.style.background = t.surfaceAlt)}
                            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                            <td style={{ padding: "14px 16px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ width: 34, height: 34, borderRadius: 8, background: cat?.bg ?? "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon size={15} color={cat?.color ?? "#6b7280"} /></div>
                                <span style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{s.category}</span>
                              </div>
                            </td>
                            <td style={{ padding: "14px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: diff?.bg ?? t.surfaceAlt, color: diff?.color ?? t.textSub, textTransform: "capitalize" }}>{s.difficulty}</span></td>
                            <td style={{ padding: "14px 16px", fontSize: 14, color: t.textSub }}>{s.questions.length}</td>
                            <td style={{ padding: "14px 16px" }}><span style={{ fontSize: 14, fontWeight: 700, color: getScoreColor(s.score) }}>{s.score !== null && s.score !== undefined ? `${s.score}/10` : "—"}</span></td>
                            <td style={{ padding: "14px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: s.status === "completed" ? "#dcfce7" : "#fef9c3", color: s.status === "completed" ? "#16a34a" : "#d97706", textTransform: "capitalize" }}>{s.status}</span></td>
                            <td style={{ padding: "14px 16px", fontSize: 13, color: t.textSub }}>{new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                            <td style={{ padding: "14px 16px" }}><ChevronRight size={16} color={t.textMuted} /></td>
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
            <div>
              <div style={{ marginBottom: 24 }}><h1 style={{ fontSize: 24, fontWeight: 800, color: t.text, marginBottom: 4 }}>Analytics</h1><p style={{ fontSize: 14, color: t.textSub }}>Your performance overview across all sessions.</p></div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                  { label: "Total Sessions", value: totalInterviews, icon: FileText, color: "#6366f1", bg: "#eef2ff" },
                  { label: "Avg Score", value: `${avgScore}%`, icon: Zap, color: "#22c55e", bg: "#dcfce7" },
                  { label: "Completed", value: completedSessions, icon: CheckCircle, color: "#3b82f6", bg: "#dbeafe" },
                  { label: "Best Topic", value: bestTopic, icon: Trophy, color: "#f59e0b", bg: "#fef9c3" },
                ].map((card, i) => { const Icon = card.icon; return (
                  <div key={i} style={{ background: t.surface, borderRadius: 16, padding: "20px", border: `1px solid ${t.border}` }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: card.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}><Icon size={18} color={card.color} /></div>
                    <p style={{ fontSize: 12, color: t.textSub, marginBottom: 4, fontWeight: 500 }}>{card.label}</p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: t.text }}>{historyLoading ? "—" : card.value}</p>
                  </div>
                ); })}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Performance by Topic</h2>
                  {historyLoading ? [1,2,3].map(i => <div key={i} style={{ marginBottom: 16 }}><Skeleton h={14} dark={dark} /></div>) :
                    categoryStats.length === 0 ? <p style={{ color: t.textMuted, fontSize: 14 }}>No data yet. Start practising!</p> :
                    categoryStats.map((cat, i) => { const Icon = cat.icon; return (
                      <div key={i} style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 7, background: cat.bg, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={13} color={cat.color} /></div>
                            <span style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{cat.name}</span>
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>{cat.avg}%</span>
                        </div>
                        <div style={{ height: 8, background: t.surfaceAlt, borderRadius: 99 }}><div style={{ height: "100%", borderRadius: 99, background: cat.color, width: `${cat.avg}%` }} /></div>
                        <p style={{ fontSize: 11, color: t.textMuted, marginTop: 4 }}>{cat.sessions} session{cat.sessions !== 1 ? "s" : ""}</p>
                      </div>
                    ); })}
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Score Distribution</h2>
                  {[
                    { label: "Excellent (8-10)", count: scored.filter(h => (h.score ?? 0) >= 8).length, color: "#22c55e", bg: "#dcfce7" },
                    { label: "Good (6-7)", count: scored.filter(h => (h.score ?? 0) >= 6 && (h.score ?? 0) < 8).length, color: "#f59e0b", bg: "#fef9c3" },
                    { label: "Needs Work (0-5)", count: scored.filter(h => (h.score ?? 0) < 6).length, color: "#ef4444", bg: "#fee2e2" },
                    { label: "In Progress", count: history.filter(h => h.score === null || h.score === undefined).length, color: "#6b7280", bg: t.surfaceAlt },
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12, padding: "14px 16px", borderRadius: 12, background: item.bg }}>
                      <div style={{ fontSize: 24, fontWeight: 800, color: item.color, minWidth: 40 }}>{item.count}</div>
                      <div><p style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{item.label}</p><p style={{ fontSize: 12, color: t.textMuted }}>{history.length ? Math.round((item.count / history.length) * 100) : 0}% of total</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI FEEDBACK TAB */}
          {activeTab === "feedback" && (
            <div>
              <div style={{ marginBottom: 24 }}><h1 style={{ fontSize: 24, fontWeight: 800, color: t.text, marginBottom: 4 }}>AI Feedback</h1><p style={{ fontSize: 14, color: t.textSub }}>Detailed feedback from your past sessions.</p></div>
              {historyLoading ? [1,2,3].map(i => <div key={i} style={{ background: t.surface, borderRadius: 16, padding: "20px", marginBottom: 16, border: `1px solid ${t.border}` }}><Skeleton h={80} dark={dark} /></div>) :
                history.filter(h => h.score !== null && h.score !== undefined).length === 0 ? (
                  <div style={{ background: t.surface, borderRadius: 16, padding: "48px", textAlign: "center", border: `1px solid ${t.border}` }}>
                    <p style={{ fontSize: 40, marginBottom: 12 }}>🤖</p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: t.text, marginBottom: 8 }}>No feedback yet</p>
                    <p style={{ fontSize: 14, color: t.textMuted, marginBottom: 20 }}>Complete a practice session to get AI feedback</p>
                    <button onClick={() => setActiveTab("practice")} style={{ background: "#6366f1", color: "#fff", border: "none", borderRadius: 10, padding: "12px 24px", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>Start Practice</button>
                  </div>
                ) : history.filter(h => h.status === "completed").map(s => {
                  const cat = CATEGORIES.find(c => c.name === s.category);
                  const Icon = cat ? cat.icon : FileText;
                  return (
                    <div key={s.id} onClick={() => router.push(`/session/${s.id}/results`)} style={{ background: t.surface, borderRadius: 16, padding: "20px", marginBottom: 16, border: `1px solid ${t.border}`, cursor: "pointer" }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = "#6366f1")}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = t.border)}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 44, height: 44, borderRadius: 12, background: cat?.bg ?? "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={20} color={cat?.color ?? "#6b7280"} /></div>
                          <div>
                            <p style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 4 }}>{s.category} Interview</p>
                            <div style={{ display: "flex", gap: 8 }}>
                              <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 8px", borderRadius: 6, background: DIFFICULTIES.find(d => d.name === s.difficulty)?.bg, color: DIFFICULTIES.find(d => d.name === s.difficulty)?.color, textTransform: "capitalize" }}>{s.difficulty}</span>
                              <span style={{ fontSize: 12, color: t.textMuted }}>{new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <p style={{ fontSize: 28, fontWeight: 800, color: getScoreColor(s.score), marginBottom: 2 }}>{s.score}/10</p>
                          <p style={{ fontSize: 12, color: t.textMuted }}>View full feedback →</p>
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
              <div style={{ marginBottom: 24 }}><h1 style={{ fontSize: 24, fontWeight: 800, color: t.text, marginBottom: 4 }}>Settings</h1><p style={{ fontSize: 14, color: t.textSub }}>Manage your account and preferences.</p></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Appearance</h2>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: `1px solid ${t.border}` }}>
                    <div><p style={{ fontSize: 14, fontWeight: 600, color: t.text }}>Dark Mode</p><p style={{ fontSize: 12, color: t.textMuted }}>Switch between light and dark theme</p></div>
                    <div onClick={() => setDark(!dark)} style={{ width: 44, height: 24, borderRadius: 99, position: "relative", background: dark ? "#6366f1" : t.border, transition: "background 0.2s", cursor: "pointer", flexShrink: 0 }}>
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: dark ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0" }}>
                    <div><p style={{ fontSize: 14, fontWeight: 600, color: t.text }}>Language</p><p style={{ fontSize: 12, color: t.textMuted }}>Select your preferred language</p></div>
                    <select value={settings.language} onChange={e => setSettings_({ ...settings, language: e.target.value })} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.text, fontSize: 13, outline: "none" }}>
                      <option>English</option><option>Hindi</option><option>Spanish</option>
                    </select>
                  </div>
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Notifications</h2>
                  {[
                    { key: "emailNotifs", label: "Email Notifications", desc: "Receive session summaries via email" },
                    { key: "sessionReminders", label: "Session Reminders", desc: "Daily practice reminders" },
                  ].map(item => (
                    <div key={item.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: `1px solid ${t.border}` }}>
                      <div><p style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{item.label}</p><p style={{ fontSize: 12, color: t.textMuted }}>{item.desc}</p></div>
                      <div onClick={() => setSettings_({ ...settings, [item.key]: !(settings as any)[item.key] })} style={{ width: 44, height: 24, borderRadius: 99, position: "relative", background: (settings as any)[item.key] ? "#6366f1" : t.border, transition: "background 0.2s", cursor: "pointer", flexShrink: 0 }}>
                        <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: (settings as any)[item.key] ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Account</h2>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                    <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 20 }}>U</div>
                    <div><p style={{ fontSize: 15, fontWeight: 700, color: t.text }}>User</p><p style={{ fontSize: 13, color: t.textMuted }}>Free Plan</p></div>
                  </div>
                  <button onClick={() => router.push("/resume")} style={{ width: "100%", padding: "11px", borderRadius: 10, border: `1px solid ${t.border}`, background: "transparent", color: "#6366f1", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 8 }}>Upload Resume</button>
                  <button onClick={() => { localStorage.removeItem("token"); router.push("/login"); }} style={{ width: "100%", padding: "11px", borderRadius: 10, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Sign out</button>
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "24px" }}>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: t.text, marginBottom: 20 }}>Practice Stats</h2>
                  {[
                    { label: "Total Sessions", value: totalInterviews },
                    { label: "Completed Sessions", value: completedSessions },
                    { label: "Average Score", value: `${avgScore}%` },
                    { label: "Best Topic", value: bestTopic },
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 3 ? `1px solid ${t.border}` : "none" }}>
                      <span style={{ fontSize: 14, color: t.textSub }}>{item.label}</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: t.text }}>{historyLoading ? "—" : item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
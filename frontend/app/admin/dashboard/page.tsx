"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface User { id: string; email: string; name: string; role: string; createdAt: string; sessions: { id: string; status: string; score?: number }[]; resumes: { id: string }[]; }
interface Stats { totalUsers: number; totalSessions: number; completedSessions: number; totalResumes: number; }
interface Category { id: string; name: string; icon?: string; isActive: boolean; order: number; interviewCount: number; }
interface ActivityLogEntry { id: string; type: string; title: string; description: string; userId?: string; createdAt: string; }
interface Analytics {
  scoreTrend: { date: string; avgScore: number }[];
  completionByCategory: { category: string; total: number; completed: number; rate: number }[];
  userGrowth: { date: string; count: number }[];
}

const ACTIVITY_ICON: Record<string, { icon: string; bg: string }> = {
  user_registered: { icon: "👤", bg: "#eef2ff" },
  interview_completed: { icon: "✅", bg: "#ecfdf5" },
  feedback_submitted: { icon: "⭐", bg: "#fffbeb" },
  interview_scheduled: { icon: "📅", bg: "#eff6ff" },
};

interface Ticket {
  id: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

function TicketTable({ getToken, t }: { getToken: () => string | null; t: ThemeTokens }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/admin/tickets", {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (res.ok) setTickets(await res.json());
      } catch {} finally { setLoading(false); }
    };
    fetchTickets();
  }, []);

  if (loading) {
    return <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20 }}>
      {[1,2,3].map(i => <div key={i} style={{ height: 50, background: t.surfaceMuted, borderRadius: 10, marginBottom: 12 }} />)}
    </div>;
  }

  if (tickets.length === 0) {
    return <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 48, textAlign: "center", color: t.textMuted }}>
      <p style={{ fontSize: 40, margin: "0 0 12px" }}>🎫</p>
      <p style={{ fontSize: 16, fontWeight: 600 }}>No tickets yet</p>
      <p style={{ fontSize: 14 }}>Users haven't submitted any support tickets.</p>
    </div>;
  }

  return (
    <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr style={{ background: t.surfaceAlt }}>
          {["Subject","User","Email","Category","Status","Date"].map(h => (
            <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: t.textSecondary }}>{h}</th>
          ))}
        </tr></thead>
        <tbody>
          {tickets.map(ticket => (
            <tr key={ticket.id} style={{ borderTop: `1px solid ${t.borderMuted}`, cursor: "pointer" }}
              onClick={() => setSelectedTicket(selectedTicket?.id === ticket.id ? null : ticket)}
              onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 600, color: t.textPrimary }}>{ticket.subject}</td>
              <td style={{ padding: "14px 16px", fontSize: 13, color: t.textBody }}>{ticket.user.name}</td>
              <td style={{ padding: "14px 16px", fontSize: 13, color: t.textSecondary }}>{ticket.user.email}</td>
              <td style={{ padding: "14px 16px", fontSize: 13, textTransform: "capitalize", color: t.textBody }}>{ticket.category}</td>
              <td style={{ padding: "14px 16px" }}>
                <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99,
                  background: ticket.status === "open" ? t.warningBg : ticket.status === "in_progress" ? t.infoBg : t.successBg,
                  color: ticket.status === "open" ? t.warning : ticket.status === "in_progress" ? t.info : t.success }}>
                  {ticket.status === "in_progress" ? "In Progress" : ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                </span>
              </td>
              <td style={{ padding: "14px 16px", fontSize: 13, color: t.textSecondary }}>{new Date(ticket.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedTicket && (
        <div style={{ borderTop: `2px solid ${t.primary}`, padding: 20, background: t.surfaceAlt }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <p style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 4px" }}>{selectedTicket.subject}</p>
              <p style={{ fontSize: 13, color: t.textSecondary, margin: 0 }}>From: {selectedTicket.user.name} ({selectedTicket.user.email})</p>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 99,
              background: t.primaryBg, color: t.primary }}>{selectedTicket.category}</span>
          </div>
          <p style={{ fontSize: 14, color: t.textBody, margin: "0 0 16px", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{selectedTicket.message}</p>
        </div>
      )}
    </div>
  );
}

function timeAgo(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

const THEME = {
  light: {
    pageBg: "#f8f9fc",
    surface: "#fff",
    surfaceAlt: "#f9fafb",
    surfaceMuted: "#f3f4f6",
    border: "#e5e7eb",
    borderMuted: "#f3f4f6",
    textPrimary: "#111827",
    textSecondary: "#6b7280",
    textMuted: "#9ca3af",
    textBody: "#374151",
    overlay: "rgba(0,0,0,0.4)",
    shadow: "0 4px 12px rgba(0,0,0,0.08)",
    skeleton: "#f3f4f6",
    disabledText: "#d1d5db",
    // brand / semantic colors stay constant across themes
    primary: "#6366f1",
    primaryAlt: "#8b5cf6",
    primaryBg: "#eef2ff",
    success: "#10b981",
    successBg: "#ecfdf5",
    danger: "#ef4444",
    warning: "#f59e0b",
    warningBg: "#fffbeb",
    info: "#3b82f6",
    infoBg: "#eff6ff",
    pink: "#ec4899",
  },
  dark: {
    pageBg: "#0f1117",
    surface: "#171a23",
    surfaceAlt: "#1c1f29",
    surfaceMuted: "#232733",
    border: "#2a2e3a",
    borderMuted: "#232733",
    textPrimary: "#f3f4f6",
    textSecondary: "#9ca3af",
    textMuted: "#6b7280",
    textBody: "#d1d5db",
    overlay: "rgba(0,0,0,0.6)",
    shadow: "0 4px 16px rgba(0,0,0,0.4)",
    skeleton: "#232733",
    disabledText: "#4b5160",
    primary: "#818cf8",
    primaryAlt: "#a78bfa",
    primaryBg: "#1e2240",
    success: "#34d399",
    successBg: "#0f2e23",
    danger: "#f87171",
    warning: "#fbbf24",
    warningBg: "#332a12",
    info: "#60a5fa",
    infoBg: "#172338",
    pink: "#f472b6",
  },
};
type ThemeTokens = typeof THEME.light;

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const t: ThemeTokens = darkMode ? THEME.dark : THEME.light;

  useEffect(() => {
    const stored = localStorage.getItem("admin_dark_mode");
    if (stored === "true") setDarkMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("admin_dark_mode", String(darkMode));
  }, [darkMode]);

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: "", icon: "" });
  const [categoryError, setCategoryError] = useState("");

  // Activity Logs
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [activityLogsLoading, setActivityLogsLoading] = useState(true);
  const [activityLogPage, setActivityLogPage] = useState(1);
  const [activityLogTotal, setActivityLogTotal] = useState(0);
  const [activityLogTypeFilter, setActivityLogTypeFilter] = useState("");
  const ACTIVITY_PAGE_SIZE = 20;

  // Analytics
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const getToken = () => localStorage.getItem("admin_token");

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/admin/categories", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setCategories(await res.json());
    } catch {} finally { setCategoriesLoading(false); }
  };

  const fetchActivityLogs = async (page = 1, type = "") => {
    setActivityLogsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(ACTIVITY_PAGE_SIZE) });
      if (type) params.set("type", type);
      const res = await fetch(`http://localhost:3000/api/admin/activity-logs?${params}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setActivityLogs(data.items);
        setActivityLogTotal(data.total);
      }
    } catch {} finally { setActivityLogsLoading(false); }
  };

  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/admin/analytics", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setAnalytics(await res.json());
    } catch {} finally { setAnalyticsLoading(false); }
  };

  useEffect(() => {
    if (activeTab === "categories") fetchCategories();
    if (activeTab === "activity-logs") fetchActivityLogs(1, activityLogTypeFilter);
    if (activeTab === "analytics") fetchAnalytics();
  }, [activeTab]);

  const openCreateCategory = () => {
    setEditingCategory(null);
    setCategoryForm({ name: "", icon: "" });
    setCategoryError("");
    setCategoryModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({ name: cat.name, icon: cat.icon ?? "" });
    setCategoryError("");
    setCategoryModalOpen(true);
  };

  const saveCategory = async () => {
    if (!categoryForm.name.trim()) { setCategoryError("Name is required"); return; }
    try {
      const url = editingCategory
        ? `http://localhost:3000/api/admin/categories/${editingCategory.id}`
        : "http://localhost:3000/api/admin/categories";
      const res = await fetch(url, {
        method: editingCategory ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ name: categoryForm.name.trim(), icon: categoryForm.icon.trim() || undefined }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setCategoryError(err?.message || "Failed to save category");
        return;
      }
      setCategoryModalOpen(false);
      fetchCategories();
    } catch {
      setCategoryError("Network error — please try again");
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category? This cannot be undone.")) return;
    try {
      const res = await fetch(`http://localhost:3000/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) fetchCategories();
    } catch {}
  };

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) { router.push("/admin/login"); return; }
    const fetchData = async () => {
      try {
        const [usersRes, statsRes] = await Promise.all([
          fetch("http://localhost:3000/api/admin/users", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("http://localhost:3000/api/admin/stats", { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        if (!usersRes.ok) { router.push("/admin/login"); return; }
        setUsers(await usersRes.json());
        setStats(await statsRes.json());
      } catch {} finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  const avatarColors = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444"];
  const getColor = (name: string) => avatarColors[name.charCodeAt(0) % avatarColors.length];

  const navSections = [
    {
      label: "MAIN",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: "⊞",
        },
        {
          id: "users",
          label: "Users",
          icon: "👥",
        },
        {
          id: "analytics",
          label: "Analytics",
          icon: "📊",
        },
        {
          id: "categories",
          label: "Categories",
          icon: "🗂️",
        },
          {
            id: "activity-logs",
            label: "Activity Logs",
            icon: "🕒",
          },
          {
            id: "tickets",
            label: "Tickets",
            icon: "🎫",
          },
        ],
      },
    {
      label: "SETTINGS",
      items: [
        {
          id: "settings",
          label: "Settings",
          icon: "⚙️",
        },
      ],
    },
  ];
  const topTopics = [
    { name: "JavaScript", count: 320, max: 320 },
    { name: "System Design", count: 265, max: 320 },
    { name: "Python", count: 198, max: 320 },
    { name: "React", count: 165, max: 320 },
  ];

  const recentActivities = [
    { icon: "👤", bg: "#eef2ff", title: "New user registered", desc: "A new user joined the platform", time: "2 mins ago" },
    { icon: "✅", bg: "#ecfdf5", title: "Interview completed", desc: "Python Developer Interview completed", time: "15 mins ago" },
    { icon: "⭐", bg: "#fffbeb", title: "New feedback submitted", desc: "Feedback on System Design Interview", time: "1 hour ago" },
    { icon: "📅", bg: "#eff6ff", title: "Interview scheduled", desc: "React Developer Interview scheduled", time: "2 hours ago" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: t.pageBg, fontFamily: "'Inter', system-ui, sans-serif", display: "flex" }}>
      <style>{`* { box-sizing: border-box; }`}</style>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? 210 : 0, background: t.surface, borderRight: "1px solid #e5e7eb",
        display: "flex", flexDirection: "column", position: "fixed", height: "100vh", zIndex: 20, overflow: "hidden", transition: "width 0.2s" }}>
        <div style={{ padding: "20px 16px", borderBottom: `1px solid ${t.borderMuted}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>💬</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: t.textPrimary, whiteSpace: "nowrap" }}>InterviewAI</div>
              <div style={{ fontSize: 10, color: t.primaryAlt, fontWeight: 700, letterSpacing: "0.05em" }}>Admin Panel</div>
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
          {navSections.map((section) => (
            <div key={section.label} style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: t.textMuted, letterSpacing: "0.08em", padding: "0 8px", marginBottom: 6 }}>{section.label}</p>
              {section.items.map((item) => (
                <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
                  width: "100%", padding: "9px 12px", borderRadius: 8, border: "none",
                  display: "flex", alignItems: "center", gap: 10, cursor: "pointer", marginBottom: 2,
                  textAlign: "left", whiteSpace: "nowrap",
                  background: activeTab === item.id ? t.primaryBg : "transparent",
                  color: activeTab === item.id ? t.primary : t.textSecondary,
                  fontWeight: activeTab === item.id ? 600 : 500, fontSize: 14 }}>
                  <span>{item.icon}</span>{item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ padding: "12px 8px", borderTop: `1px solid ${t.borderMuted}` }}>
          <button onClick={() => { localStorage.removeItem("admin_token"); router.push("/admin/login"); }}
            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "none",
              display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
              background: "transparent", color: t.textSecondary, fontSize: 14, fontWeight: 500, whiteSpace: "nowrap" }}>
            🚪 Log out
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: sidebarOpen ? 210 : 0, flex: 1, display: "flex", flexDirection: "column", transition: "margin 0.2s" }}>
        {/* Topbar */}
        <header style={{ background: t.surface, borderBottom: `1px solid ${t.border}`, padding: "0 24px",
          height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ border: "none", background: "none", cursor: "pointer", color: t.textSecondary, fontSize: 20 }}>☰</button>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.surfaceAlt, border: `1px solid ${t.border}`, borderRadius: 12, padding: "10px 18px", width: 700 }}>
              <span style={{ color: t.textMuted }}>🔍</span>
              <input placeholder="Search anything..." style={{ border: "none", background: "none", outline: "none", fontSize: 15, color: t.textBody, width: "100%", fontWeight: 500 }} />
              <span style={{ fontSize: 11, color: t.textMuted, background: t.border, padding: "2px 6px", borderRadius: 4 }}>⌘ K</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              style={{
                display: "flex", alignItems: "center", gap: 6, border: `1px solid ${t.border}`,
                background: t.surfaceAlt, color: t.textSecondary, borderRadius: 99,
                padding: "6px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}
            >
              <span>{darkMode ? "🌙" : "☀️"}</span>
              {darkMode ? "Dark" : "Light"}
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>A</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Admin User</p>
                <p style={{ fontSize: 11, color: t.primaryAlt, margin: 0 }}>Super Admin</p>
              </div>
              <span style={{ color: t.textMuted }}>▾</span>
            </div>
          </div>
        </header>

        <div style={{ padding: "28px", flex: 1, overflowY: "auto" }}>
          {/* Dashboard */}
          {activeTab === "dashboard" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Dashboard</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Overview of interviews, users and platform activity.</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: "8px 14px", fontSize: 13, color: t.textBody }}>
                  📅 15 May 2026 - 15 Jun 2026 ▾
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                  { label: "Total Interviews", value: stats?.totalSessions ?? 0, growth: "12.5%", icon: "📋", iconBg: "#eef2ff" },
                  { label: "Completed Interviews", value: stats?.completedSessions ?? 0, growth: "10.2%", icon: "✅", iconBg: "#ecfdf5" },
                  { label: "Average Score", value: "78%", growth: "6.3%", icon: "⭐", iconBg: "#fffbeb" },
                  { label: "Active Users", value: stats?.totalUsers ?? 0, growth: "8.1%", icon: "📄", iconBg: "#eff6ff" },
                ].map((card, i) => (
                  <div key={i} style={{ background: t.surface, borderRadius: 16, padding: "20px", border: `1px solid ${t.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <p style={{ fontSize: 13, color: t.textSecondary, fontWeight: 500, margin: 0 }}>{card.label}</p>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: card.iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{card.icon}</div>
                    </div>
                    {loading ? <div style={{ height: 32, background: t.surfaceMuted, borderRadius: 8 }} /> : (
                      <>
                        <p style={{ fontSize: 28, fontWeight: 800, color: t.textPrimary, margin: "0 0 8px" }}>{card.value}</p>
                        <p style={{ fontSize: 12, color: t.success, margin: 0 }}>↗ {card.growth} <span style={{ color: t.textMuted }}>vs last 30 days</span></p>
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, marginBottom: 20 }}>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
                  <div style={{ padding: "18px 20px", borderBottom: `1px solid ${t.borderMuted}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Recent Users</h2>
                    <button onClick={() => setActiveTab("users")} style={{ fontSize: 13, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>View all users →</button>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead><tr style={{ background: t.surfaceAlt }}>
                      {["User","Email","Role","Joined Date","Status","Action"].map(h => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: t.textSecondary }}>{h}</th>
                      ))}
                    </tr></thead>
                    <tbody>
                      {loading ? [1,2,3,4,5].map(i => (
                        <tr key={i}><td colSpan={6} style={{ padding: "14px 16px" }}><div style={{ height: 14, background: t.surfaceMuted, borderRadius: 6 }} /></td></tr>
                      )) : users.slice(0, 5).map((u) => (
                        <tr key={u.id} style={{ borderTop: `1px solid ${t.borderMuted}` }}>
                          <td style={{ padding: "12px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 32, height: 32, borderRadius: "50%", background: getColor(u.name), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                                {u.name.split(" ").map((n:string) => n[0]).join("").slice(0,2).toUpperCase()}
                              </div>
                              <span style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{u.email}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{u.role === "admin" ? "Admin" : "Candidate"}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: t.successBg, color: t.success }}>Active</span></td>
                          <td style={{ padding: "12px 16px", fontSize: 18, color: t.textMuted, cursor: "pointer", position: "relative" }}>
                            <span onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}>···</span>
                            {openMenuId === u.id && (
                              <div style={{ position: "absolute", right: 16, top: "100%", background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, boxShadow: t.shadow, zIndex: 30, minWidth: 140, overflow: "hidden" }}>
                                {["View Profile","Edit User","Suspend User","Delete User"].map((opt) => (
                                  <div key={opt} onClick={() => setOpenMenuId(null)} style={{ padding: "8px 14px", fontSize: 13, fontWeight: 500, color: opt === "Delete User" ? t.danger : t.textBody, whiteSpace: "nowrap" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Top Topics by Interviews</h2>
                      <button onClick={() => setActiveTab("analytics")} style={{ fontSize: 13, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>View report →</button>
                    </div>
                    {topTopics.map((topic, i) => (
                      <div key={i} style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 500, color: t.textBody }}>{topic.name}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary }}>{topic.count}</span>
                        </div>
                        <div style={{ height: 6, background: t.surfaceMuted, borderRadius: 99 }}>
                          <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #6366f1, #8b5cf6)", width: `${(topic.count/topic.max)*100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Recent Activities</h2>
                    {recentActivities.map((a, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "flex-start" }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: a.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{a.icon}</div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: "0 0 2px" }}>{a.title}</p>
                          <p style={{ fontSize: 12, color: t.textSecondary, margin: 0 }}>{a.desc}</p>
                        </div>
                        <span style={{ fontSize: 11, color: t.textMuted, whiteSpace: "nowrap" }}>{a.time}</span>
                      </div>
                    ))}
                    <button onClick={() => setActiveTab("activity-logs")} style={{ width: "100%", textAlign: "center", fontSize: 13, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer", paddingTop: 8 }}>View all activities →</button>
                  </div>
                </div>
              </div>

              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Platform Summary</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                  {[
                    { icon: "📋", iconBg: "#eef2ff", label: "Interviews Today", value: "28", growth: "15.4%" },
                    { icon: "📅", iconBg: "#ecfdf5", label: "Scheduled Interviews", value: "56", growth: "12.7%" },
                    { icon: "📊", iconBg: "#fffbeb", label: "Completion Rate", value: "67%", growth: "8.6%" },
                    { icon: "⏱", iconBg: "#eff6ff", label: "Avg. Duration", value: "42 min", growth: "5.3%" },
                  ].map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{s.icon}</div>
                      <div>
                        <p style={{ fontSize: 12, color: t.textSecondary, margin: "0 0 4px" }}>{s.label}</p>
                        <p style={{ fontSize: 18, fontWeight: 800, color: t.textPrimary, margin: 0 }}>{s.value} <span style={{ fontSize: 12, color: t.success, fontWeight: 600 }}>↗ {s.growth}</span></p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === "users" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Users</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>All registered users on the platform.</p>
                </div>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..."
                  style={{ padding: "10px 16px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, outline: "none", width: 480 }}
                  onFocus={(e) => (e.target.style.border = `1px solid ${t.primary}`)}
                  onBlur={(e) => (e.target.style.border = `1px solid ${t.border}`)} />
              </div>
              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr style={{ background: t.surfaceAlt }}>
                    {["User","Email","Role","Sessions","Avg Score","Joined Date","Status","Action"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: t.textSecondary }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {loading ? [1,2,3,4,5].map(i => (
                      <tr key={i}><td colSpan={8} style={{ padding: "16px" }}><div style={{ height: 14, background: t.surfaceMuted, borderRadius: 6 }} /></td></tr>
                    )) : filteredUsers.map((u) => {
                      const completed = u.sessions.filter(s => s.status === "completed");
                      const avgScore = completed.length ? Math.round(completed.reduce((sum, s) => sum + (s.score ?? 0), 0) / completed.length) : null;
                      return (
                        <tr key={u.id} style={{ borderTop: `1px solid ${t.borderMuted}` }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: "50%", background: getColor(u.name), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                                {u.name.split(" ").map((n:string) => n[0]).join("").slice(0,2).toUpperCase()}
                              </div>
                              <span style={{ fontSize: 14, fontWeight: 600, color: t.textPrimary }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: "14px 16px", fontSize: 13, color: t.textSecondary }}>{u.email}</td>
                          <td style={{ padding: "14px 16px" }}>
                            <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: u.role === "admin" ? t.primaryBg : t.surfaceMuted, color: u.role === "admin" ? t.primary : t.textSecondary }}>
                              {u.role === "admin" ? "Admin" : "Candidate"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 600, color: t.textPrimary }}>{u.sessions.length}</td>
                          <td style={{ padding: "14px 16px" }}>
                            <span style={{ fontSize: 14, fontWeight: 700, color: avgScore ? (avgScore >= 7 ? t.success : avgScore >= 5 ? t.warning : t.danger) : t.textMuted }}>
                              {avgScore !== null ? `${avgScore}/10` : "—"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", fontSize: 13, color: t.textSecondary }}>{new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td style={{ padding: "14px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: t.successBg, color: t.success }}>Active</span></td>
                          <td style={{ padding: "14px 16px", fontSize: 18, color: t.textMuted, cursor: "pointer", position: "relative" }}>
                            <span onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}>···</span>
                            {openMenuId === u.id && (
                              <div style={{ position: "absolute", right: 16, top: "100%", background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, boxShadow: t.shadow, zIndex: 30, minWidth: 140, overflow: "hidden" }}>
                                {["View Profile","Edit User","Suspend User","Delete User"].map((opt) => (
                                  <div key={opt} onClick={() => setOpenMenuId(null)} style={{ padding: "8px 14px", fontSize: 13, fontWeight: 500, color: opt === "Delete User" ? t.danger : t.textBody, whiteSpace: "nowrap" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                    {opt}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {!loading && filteredUsers.length === 0 && (
                      <tr><td colSpan={8} style={{ padding: "48px", textAlign: "center", color: t.textMuted, fontSize: 14 }}>No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Analytics</h1>
                <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Score trends, completion rates, and user growth over the last 30 days.</p>
              </div>

              {analyticsLoading ? (
                <div style={{ display: "grid", gap: 16 }}>
                  {[1,2,3].map(i => <div key={i} style={{ height: 220, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16 }} />)}
                </div>
              ) : !analytics ? (
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 48, textAlign: "center", color: t.textMuted }}>
                  Failed to load analytics. Check that GET /api/admin/analytics is reachable.
                </div>
              ) : (
                <>
                  <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20, marginBottom: 20 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Average Score Trend</h2>
                    {analytics.scoreTrend.length === 0 ? (
                      <p style={{ fontSize: 13, color: t.textMuted }}>No scored sessions in the last 30 days.</p>
                    ) : (
                      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 160 }}>
                        {analytics.scoreTrend.map((d, i) => (
                          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }} title={`${d.date}: ${d.avgScore}/10`}>
                            <div style={{ width: "100%", maxWidth: 18, borderRadius: 4, background: "linear-gradient(180deg, #8b5cf6, #6366f1)", height: `${(d.avgScore / 10) * 130}px` }} />
                            <span style={{ fontSize: 9, color: t.textMuted, whiteSpace: "nowrap" }}>{d.date.slice(5)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                    <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Completion Rate by Category</h2>
                      {analytics.completionByCategory.length === 0 ? (
                        <p style={{ fontSize: 13, color: t.textMuted }}>No interview sessions yet.</p>
                      ) : analytics.completionByCategory.map((c, i) => (
                        <div key={i} style={{ marginBottom: 14 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                            <span style={{ fontSize: 13, fontWeight: 500, color: t.textBody }}>{c.category}</span>
                            <span style={{ fontSize: 12, color: t.textSecondary }}>{c.completed}/{c.total} · {c.rate}%</span>
                          </div>
                          <div style={{ height: 6, background: t.surfaceMuted, borderRadius: 99 }}>
                            <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #10b981, #34d399)", width: `${c.rate}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>New User Signups</h2>
                      {analytics.userGrowth.length === 0 ? (
                        <p style={{ fontSize: 13, color: t.textMuted }}>No new signups in the last 30 days.</p>
                      ) : (
                        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 160 }}>
                          {analytics.userGrowth.map((d, i) => {
                            const max = Math.max(...analytics.userGrowth.map(x => x.count), 1);
                            return (
                              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }} title={`${d.date}: ${d.count} signups`}>
                                <div style={{ width: "100%", maxWidth: 14, borderRadius: 4, background: "linear-gradient(180deg, #3b82f6, #6366f1)", height: `${(d.count / max) * 130}px` }} />
                                <span style={{ fontSize: 9, color: t.textMuted }}>{d.date.slice(5)}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Categories Tab */}
          {activeTab === "categories" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Categories</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Manage interview topics shown to candidates.</p>
                </div>
                <button onClick={openCreateCategory} style={{ padding: "10px 18px", borderRadius: 10, border: "none", background: t.primary, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  + Add Category
                </button>
              </div>

              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr style={{ background: t.surfaceAlt }}>
                    {["Icon","Name","Interviews","Status","Action"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: t.textSecondary }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {categoriesLoading ? [1,2,3].map(i => (
                      <tr key={i}><td colSpan={5} style={{ padding: 16 }}><div style={{ height: 14, background: t.surfaceMuted, borderRadius: 6 }} /></td></tr>
                    )) : categories.length === 0 ? (
                      <tr><td colSpan={5} style={{ padding: 48, textAlign: "center", color: t.textMuted, fontSize: 14 }}>No categories yet. Click "Add Category" to create one.</td></tr>
                    ) : categories.map((c) => (
                      <tr key={c.id} style={{ borderTop: `1px solid ${t.borderMuted}` }}>
                        <td style={{ padding: "12px 16px", fontSize: 18 }}>{c.icon || "🗂️"}</td>
                        <td style={{ padding: "12px 16px", fontSize: 14, fontWeight: 600, color: t.textPrimary }}>{c.name}</td>
                        <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{c.interviewCount}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: c.isActive ? t.successBg : t.surfaceMuted, color: c.isActive ? t.success : t.textMuted }}>
                            {c.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", display: "flex", gap: 14 }}>
                          <span onClick={() => openEditCategory(c)} style={{ fontSize: 13, color: t.primary, fontWeight: 600, cursor: "pointer" }}>Edit</span>
                          <span onClick={() => deleteCategory(c.id)} style={{ fontSize: 13, color: t.danger, fontWeight: 600, cursor: "pointer" }}>Delete</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {categoryModalOpen && (
                <div style={{ position: "fixed", inset: 0, background: t.overlay, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
                  onClick={() => setCategoryModalOpen(false)}>
                  <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 16, padding: 24, width: 380 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>
                      {editingCategory ? "Edit Category" : "Add Category"}
                    </h3>
                    <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 6 }}>Name</label>
                    <input value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      placeholder="e.g. GraphQL"
                      style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, marginBottom: 14, outline: "none" }} />
                    <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 6 }}>Icon (emoji, optional)</label>
                    <input value={categoryForm.icon} onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                      placeholder="e.g. 🔷"
                      style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, marginBottom: 14, outline: "none" }} />
                    {categoryError && <p style={{ fontSize: 12, color: t.danger, margin: "0 0 14px" }}>{categoryError}</p>}
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                      <button onClick={() => setCategoryModalOpen(false)} style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, color: t.textBody, cursor: "pointer" }}>Cancel</button>
                      <button onClick={saveCategory} style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: t.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                        {editingCategory ? "Save Changes" : "Create"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Activity Logs Tab */}
          {activeTab === "activity-logs" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Activity Logs</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Platform-wide event history.</p>
                </div>
                <select value={activityLogTypeFilter} onChange={(e) => { setActivityLogTypeFilter(e.target.value); setActivityLogPage(1); fetchActivityLogs(1, e.target.value); }}
                  style={{ padding: "9px 14px", borderRadius: 10, border: `1px solid ${t.border}`, fontSize: 13, color: t.textBody, background: t.surface }}>
                  <option value="">All event types</option>
                  <option value="user_registered">User registered</option>
                  <option value="interview_completed">Interview completed</option>
                  <option value="feedback_submitted">Feedback submitted</option>
                  <option value="interview_scheduled">Interview scheduled</option>
                </select>
              </div>

              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20 }}>
                {activityLogsLoading ? (
                  <div style={{ display: "grid", gap: 14 }}>
                    {[1,2,3,4,5].map(i => <div key={i} style={{ height: 50, background: t.surfaceMuted, borderRadius: 10 }} />)}
                  </div>
                ) : activityLogs.length === 0 ? (
                  <p style={{ textAlign: "center", color: t.textMuted, fontSize: 14, padding: 48 }}>No activity recorded yet.</p>
                ) : (
                  <>
                    {activityLogs.map((a) => {
                      const meta = ACTIVITY_ICON[a.type] ?? { icon: "📌", bg: "#f3f4f6" };
                      return (
                        <div key={a.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "flex-start" }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{meta.icon}</div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: "0 0 2px" }}>{a.title}</p>
                            <p style={{ fontSize: 12, color: t.textSecondary, margin: 0 }}>{a.description}</p>
                          </div>
                          <span style={{ fontSize: 11, color: t.textMuted, whiteSpace: "nowrap" }}>{timeAgo(a.createdAt)}</span>
                        </div>
                      );
                    })}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${t.borderMuted}` }}>
                      <span style={{ fontSize: 12, color: t.textMuted }}>
                        Page {activityLogPage} of {Math.max(1, Math.ceil(activityLogTotal / ACTIVITY_PAGE_SIZE))} · {activityLogTotal} total
                      </span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button disabled={activityLogPage <= 1} onClick={() => { const p = activityLogPage - 1; setActivityLogPage(p); fetchActivityLogs(p, activityLogTypeFilter); }}
                          style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, fontSize: 12, fontWeight: 600, color: activityLogPage <= 1 ? t.disabledText : t.textBody, cursor: activityLogPage <= 1 ? "default" : "pointer" }}>
                          Previous
                        </button>
                        <button disabled={activityLogPage * ACTIVITY_PAGE_SIZE >= activityLogTotal} onClick={() => { const p = activityLogPage + 1; setActivityLogPage(p); fetchActivityLogs(p, activityLogTypeFilter); }}
                          style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, fontSize: 12, fontWeight: 600, color: activityLogPage * ACTIVITY_PAGE_SIZE >= activityLogTotal ? t.disabledText : t.textBody, cursor: activityLogPage * ACTIVITY_PAGE_SIZE >= activityLogTotal ? "default" : "pointer" }}>
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          {/* Tickets Tab */}
          {activeTab === "tickets" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Support Tickets</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Tickets submitted by users requiring attention.</p>
                </div>
              </div>

              <TicketTable getToken={getToken} t={t} />
            </div>
          )}

          {activeTab === "settings" && (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
      <p className="text-gray-500 mt-1">
        Manage platform settings and preferences
      </p>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Admin Profile */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Admin Profile</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-500">Name</label>
            <input
              type="text"
              defaultValue="Admin"
              className="w-full mt-1 px-4 py-2 border rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">Email</label>
            <input
              type="email"
              defaultValue="admin@example.com"
              className="w-full mt-1 px-4 py-2 border rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Platform Settings */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Platform Settings</h2>

        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span>Email Notifications</span>
            <input type="checkbox" defaultChecked />
          </label>

          <label className="flex items-center justify-between">
            <span>Interview Alerts</span>
            <input type="checkbox" defaultChecked />
          </label>

          <label className="flex items-center justify-between">
            <span>Maintenance Mode</span>
            <input type="checkbox" />
          </label>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">System Information</h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Platform</span>
            <span className="font-medium">InterviewAI</span>
          </div>

          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-medium">v1.0.0</span>
          </div>

          <div className="flex justify-between">
            <span>Status</span>
            <span className="text-green-600 font-medium">Active</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>



        <div className="space-y-3">
          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl">
            Save Settings
          </button>

          <button className="w-full border border-red-200 text-red-600 py-3 rounded-xl">
            Clear Cache
          </button>
        </div>
      </div>
    </div>
  </div>
)}

          {!["dashboard","users","analytics","categories","activity-logs","tickets","settings"].includes(activeTab) && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: 48, margin: "0 0 16px" }}>🚧</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: t.textPrimary, margin: "0 0 8px" }}>Coming Soon</p>
                <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>This section is under development.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
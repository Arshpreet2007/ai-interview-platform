"use client";
import React from "react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import * as LucideIcons from "lucide-react";

interface User { id: string; email: string; name: string; role: string; createdAt: string; sessions: { id: string; status: string; score?: number }[]; resumes: { id: string }[]; }
interface Stats { totalUsers: number; totalSessions: number; completedSessions: number; totalResumes: number; interviewsToday: number; interviewsTodayGrowth: number; scheduledInterviews: number; scheduledGrowth: number; completionRate: number; completionRateGrowth: number; avgDuration: number; avgDurationGrowth: number; }
interface Category { id: string; name: string; icon?: string; isActive: boolean; order: number; interviewCount: number; }
interface ActivityLogEntry { id: string; type: string; title: string; description: string; userId?: string; createdAt: string; }
interface Analytics {
  scoreTrend: { date: string; avgScore: number }[];
  completionByCategory: { category: string; total: number; completed: number; rate: number }[];
  userGrowth: { date: string; count: number }[];
}

const ACTIVITY_ICON: Record<string, { icon: string; bg: string }> = {
  user_registered: { icon: "UserPlus", bg: "#eef2ff" },
  interview_completed: { icon: "CheckCircle", bg: "#ecfdf5" },
  feedback_submitted: { icon: "Star", bg: "#fffbeb" },
  interview_scheduled: { icon: "Calendar", bg: "#eff6ff" },
};

const CATEGORY_ICON_MAP: Record<string, string> = {
  javascript: "FileJson", typescript: "FileCode", python: "FileTerminal", java: "Coffee",
  "c#": "FileCode", "c++": "FileCode", go: "FileCode", rust: "FileCode", react: "Atom",
  angular: "Angular", vue: "Vue", node: "Server", "node.js": "Server", express: "Server",
  graphql: "GitGraph", sql: "Database", postgresql: "Database", mysql: "Database",
  mongodb: "Database", redis: "Database", docker: "Container", kubernetes: "Container",
  aws: "Cloud", "cloud computing": "Cloud", devops: "Cloud", git: "GitBranch",
  html: "FileCode", css: "FileCode", "data structures": "Layers", algorithms: "GitFork",
  "machine learning": "Brain", "deep learning": "Brain", "artificial intelligence": "Brain",
  ai: "Brain", "system design": "LayoutDashboard", architecture: "Building2",
  "object oriented": "Boxes", oop: "Boxes", testing: "TestTube", jest: "TestTube",
  cypress: "TestTube", security: "Shield", networking: "Network", "web development": "Globe",
  "full stack": "Globe", frontend: "Palette", backend: "Server", mobile: "Smartphone",
  ios: "Smartphone", android: "Smartphone", swift: "FileCode", kotlin: "FileCode",
  spring: "Leaf", springboot: "Leaf", django: "Leaf", flask: "Leaf", rails: "Leaf",
  ruby: "Gem", php: "FileCode", laravel: "Leaf", scala: "FileCode", elixir: "FileCode",
  haskell: "FileCode", "block chain": "Link", blockchain: "Link", "data science": "BarChart3",
  "data analysis": "BarChart3", mathematics: "Sigma", physics: "Atom", chemistry: "FlaskConical",
  biology: "Dna", "natural language": "MessageSquare", nlp: "MessageSquare",
  "computer vision": "Eye", "software engineering": "Code2", "problem solving": "Lightbulb",
  "critical thinking": "BrainCircuit", communication: "MessageCircle", leadership: "Crown",
  teamwork: "Users", "time management": "Clock", "project management": "Kanban",
  agile: "Kanban", scrum: "Kanban", "rest api": "Api", api: "Api", microservices: "Boxes",
  "design patterns": "Puzzle", "functional programming": "FunctionSquare",
  "concurrent programming": "Cpu", "operating systems": "Monitor",
  "computer networks": "Network", dbms: "Database",
};

const LUCIDE_ICON_OPTIONS = [
  "BookOpen","Brain","BrainCircuit","Code2","Code","Coffee","Database","FileCode",
  "FileJson","FileTerminal","FileText","Globe","Layers","LayoutDashboard","Lightbulb",
  "Link","MessageCircle","MessageSquare","Monitor","Network","Palette","Puzzle",
  "Server","Shield","Sigma","Smartphone","Star","TestTube","TrendingUp",
  "Users","Zap","Atom","BarChart3","Bell","BellOff","Book","Boxes","Building2","Calendar","Clock","Cloud",
  "Container","Cpu","Crown","Dna","Eye","FlaskConical","FolderOpen","FunctionSquare","Gem",
  "GitBranch","GitFork","GitGraph","Kanban","Leaf","Api","Award","BadgeCheck",
  "BookMarked","Bot","Brackets","Bug","Calculator","CheckCircle",
  "ClipboardList","Compass","Copy","Crosshair","Cuboid","Disc3","Download",
  "Earth","Equal","Fingerprint","Flag","FlaskRound","GanttChart","Gauge",
  "GraduationCap","Grid3x3","Group","Headphones","Heart","HelpCircle","History",
  "Home","Image","Infinity","Info","Key","Keyboard","Laptop","LifeBuoy",
  "List","Lock","LogIn","LogOut","Map","MapPin","Maximize2","Megaphone",
  "Menu","MessageCircleMore","MessagesSquare","Mic","Minimize2","Minus",
  "Moon","MoreHorizontal","MoreVertical","Mouse","Move","Music","Navigation",
  "Notebook","NotebookPen","NotebookText","Nut","Option","Package","Paperclip",
  "Pause","Pen","Pencil","Phone","Pi","PictureInPicture2","PieChart","Pilcrow",
  "Pin","Play","Plus","Podcast","Power","Printer","Radio","RefreshCw",
  "Repeat","Reply","Rocket","RotateCw","Rss","Ruler","Save","Scan",
  "Scissors","Search","Send","SeparatorHorizontal","Settings","Share2",
  "Shirt","ShoppingCart","Shuffle","Sidebar","Signpost","SkipBack",
  "SkipForward","SlidersHorizontal","SlidersVertical","SmartphoneNfc",
  "Smile","Sofa","SortAsc","SortDesc","Sparkles","Speaker","Spline",
  "Split","SquareCode","SquareStack","StarHalf","StickyNote","StopCircle",
  "StretchHorizontal","StretchVertical","Subscript","Sun","Superscript",
  "Sword","Table","Table2","Tablet","Tag","Tally1","Tally2","Tally3",
  "Tally4","Tally5","Telescope","Terminal","Text","TextCursor",
  "TextQuote","TextSearch","Thermometer","ThumbsUp","Ticket","Timer",
  "ToggleLeft","ToggleRight","Tool","Torus","Touchpad","ToyBrick",
  "Train","Trash2","Triangle","Trophy","Truck","Tv","Type","Umbrella",
  "Underline","Undo","Unlink","Unlock","Unplug","Upload","Usb",
  "UserCheck","UserCircle","UserCog","UserMinus","UserPlus","UserRound",
  "UserX","UsersRound","UtilityPole","Variable","Vegan","VenetianMask",
  "Verified","Vibrate","Video","VideoOff","View","Voicemail","Volume1",
  "Volume2","VolumeX","Vote","Wallet","Wallpaper","Wand","WandSparkles",
  "Watch","Waves","Waypoints","Webcam","Webhook","Weight","Wheat",
  "Wifi","Wind","Wine","Wrench","X","Youtube","ZapOff","ZoomIn","ZoomOut",
];
function LucideIcon({ name, size = 18, color }: { name?: string; size?: number; color?: string }) {
  if (!name) return <span style={{ fontSize: size }}>🗂️</span>;
  const iconName = name.replace(/-./g, (m) => m[1].toUpperCase()).replace(/^[a-z]/, (c) => c.toUpperCase());
  const IconComp = (LucideIcons as Record<string, unknown>)[iconName] as ((props: { size: number; color?: string }) => React.ReactElement) | undefined;
  if (!IconComp) return <span style={{ fontSize: size }}>🗂️</span>;
  return <IconComp size={size} color={color} />;
}

function detectIconForCategory(name: string): string {
  const key = name.toLowerCase().trim();
  if (CATEGORY_ICON_MAP[key]) return CATEGORY_ICON_MAP[key];
  for (const [k, v] of Object.entries(CATEGORY_ICON_MAP)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return "";
}

interface Ticket {
  id: string; subject: string; message: string; category: string;
  status: string; createdAt: string; user: { id: string; name: string; email: string };
}

function TicketTable({ getToken, t }: { getToken: () => string | null; t: ThemeTokens }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setTickets(await res.json());
    } catch {}
  };

  useEffect(() => {
    const init = async () => { await fetchTickets(); setLoading(false); };
    init();
  }, []);

  const handleReply = async (ticketId: string) => {
    if (!replyText.trim()) return;
    setSendingReply(ticketId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets/${ticketId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ message: replyText.trim() }),
      });
      if (res.ok) {
        setReplyText("");
        const refreshedRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (refreshedRes.ok) {
          const allTickets: Ticket[] = await refreshedRes.json();
          setTickets(allTickets);
          setSelectedTicket(allTickets.find(tk => tk.id === ticketId) || null);
        }
      }
    } catch {} finally { setSendingReply(null); }
  };

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    setUpdatingStatus(ticketId);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets/${ticketId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const refreshedRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (refreshedRes.ok) {
          const allTickets: Ticket[] = await refreshedRes.json();
          setTickets(allTickets);
          setSelectedTicket(allTickets.find(tk => tk.id === ticketId) || null);
        }
      }
    } catch {} finally { setUpdatingStatus(null); }
  };

  if (loading) {
    return <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 20 }}>
      {[1,2,3].map(i => <div key={i} style={{ height: 50, background: t.surfaceMuted, borderRadius: 10, marginBottom: 12 }} />)}
    </div>;
  }

  if (tickets.length === 0) {
    return <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 48, textAlign: "center", color: t.textMuted }}>
      <p style={{ fontSize: 40, margin: "0 0 12px" }}>🎫</p>
      <p style={{ fontSize: 16, fontWeight: 600 }}>No tickets yet</p>
      <p style={{ fontSize: 14 }}>Users haven&apos;t submitted any support tickets.</p>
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
                  background: ticket.status === "open" ? t.warningBg : ticket.status === "in_progress" ? t.infoBg : ticket.status === "resolved" ? t.successBg : t.surfaceMuted,
                  color: ticket.status === "open" ? t.warning : ticket.status === "in_progress" ? t.info : ticket.status === "resolved" ? t.success : t.textMuted }}>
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
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <select value={selectedTicket.status}
                onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value)}
                disabled={updatingStatus === selectedTicket.id}
                style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${t.border}`, fontSize: 12, fontWeight: 600, color: t.textBody, background: t.surface, cursor: "pointer" }}>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
              <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 99, background: t.primaryBg, color: t.primary }}>{selectedTicket.category}</span>
            </div>
          </div>
          <div style={{ background: t.surface, borderRadius: 12, padding: 14, marginBottom: 12, border: `1px solid ${t.border}` }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: "0 0 4px" }}>{selectedTicket.user.name} wrote:</p>
            <p style={{ fontSize: 14, color: t.textBody, margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{selectedTicket.message}</p>
          </div>

          {selectedTicket &&
            Array.isArray((selectedTicket as unknown as { replies?: unknown }).replies) &&
            (selectedTicket as unknown as { replies: Array<{ id: string; message: string; createdAt: string }> }).replies.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                {(selectedTicket as unknown as { replies: Array<{ id: string; message: string; createdAt: string }> }).replies.map(
                  (reply) => (
                    <div key={reply.id} style={{ background: t.primaryBg, borderRadius: 12, padding: 14, marginBottom: 8, border: `1px solid ${t.primary}22` }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: t.primary, margin: "0 0 4px" }}>Admin replied:</p>
                      <p style={{ fontSize: 14, color: t.textBody, margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{reply.message}</p>
                      <p style={{ fontSize: 11, color: t.textMuted, margin: "6px 0 0" }}>{new Date(reply.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  )
                )}
              </div>
            )}

          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply..." rows={2}
              style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 13, resize: "none", outline: "none", fontFamily: "inherit" }}
              onFocus={(e) => (e.target.style.border = `1px solid ${t.primary}`)}
              onBlur={(e) => (e.target.style.border = `1px solid ${t.border}`)} />
            <button onClick={() => handleReply(selectedTicket.id)} disabled={sendingReply === selectedTicket.id || !replyText.trim()}
              style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: t.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: sendingReply === selectedTicket.id ? "default" : "pointer", opacity: sendingReply === selectedTicket.id || !replyText.trim() ? 0.6 : 1 }}>
              {sendingReply === selectedTicket.id ? "Sending..." : "Send Reply"}
            </button>
          </div>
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
    pageBg: "#f8f9fc", surface: "#fff", surfaceAlt: "#f9fafb", surfaceMuted: "#f3f4f6",
    border: "#e5e7eb", borderMuted: "#f3f4f6", textPrimary: "#111827", textSecondary: "#6b7280",
    textMuted: "#9ca3af", textBody: "#374151", overlay: "rgba(0,0,0,0.4)",
    shadow: "0 4px 12px rgba(0,0,0,0.08)", skeleton: "#f3f4f6", disabledText: "#d1d5db",
    primary: "#6366f1", primaryAlt: "#8b5cf6", primaryBg: "#eef2ff",
    success: "#10b981", successBg: "#ecfdf5", danger: "#ef4444",
    warning: "#f59e0b", warningBg: "#fffbeb", info: "#3b82f6", infoBg: "#eff6ff", pink: "#ec4899",
  },
  dark: {
    pageBg: "#0f1117", surface: "#171a23", surfaceAlt: "#1c1f29", surfaceMuted: "#232733",
    border: "#2a2e3a", borderMuted: "#232733", textPrimary: "#f3f4f6", textSecondary: "#9ca3af",
    textMuted: "#6b7280", textBody: "#d1d5db", overlay: "rgba(0,0,0,0.6)",
    shadow: "0 4px 16px rgba(0,0,0,0.4)", skeleton: "#232733", disabledText: "#4b5160",
    primary: "#818cf8", primaryAlt: "#a78bfa", primaryBg: "#1e2240",
    success: "#34d399", successBg: "#0f2e23", danger: "#f87171",
    warning: "#fbbf24", warningBg: "#332a12", info: "#60a5fa", infoBg: "#172338", pink: "#f472b6",
  },
};
type ThemeTokens = typeof THEME.light;

const USER_PAGE_SIZE = 10;

type NotificationItem = {
  id: string; type: string; title: string;
  description: string; createdAt: string; kind: "activity" | "ticket";
};

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState<User[]>([]);
  const [userTotal, setUserTotal] = useState(0);
  const [userPage, setUserPage] = useState(1);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const userSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userSearchAbortRef = useRef<AbortController | null>(null);


  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchLoading, setGlobalSearchLoading] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSidebarOpen(window.innerWidth >= 768);
    }
  }, []);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const t: ThemeTokens = darkMode ? THEME.dark : THEME.light;

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const notificationPollIntervalMs = 20000;
  const openMenuRef = useRef<HTMLDivElement>(null);

  const [viewUser, setViewUser] = useState<User | null>(null);
const [adminUser, setAdminUser] = useState<{name:string;email:string} | null>(null);
const [editUser, setEditUser] = useState<User | null>(null);
const [editUserForm, setEditUserForm] = useState({ name: "", email: "", role: "" });
const [editUserLoading, setEditUserLoading] = useState(false);
const [editUserError, setEditUserError] = useState("");
const [suspendUser, setSuspendUser] = useState<User | null>(null);
const [deleteUser, setDeleteUser] = useState<User | null>(null);
const [actionLoading, setActionLoading] = useState(false);
const [userSessions, setUserSessions] = useState<{id:string;category:string;difficulty:string;status:string;score?:number;createdAt:string}[]>([]);
const [userSessionsLoading, setUserSessionsLoading] = useState(false);

  const fromRef = useRef<HTMLInputElement>(null);
  const toRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("admin_dark_mode");
    if (stored === "true") queueMicrotask(() => setDarkMode(true));
  }, []);

  useEffect(() => {
    localStorage.setItem("admin_dark_mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setGlobalSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (openMenuRef.current && !openMenuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: "", icon: "" });
  const [categoryError, setCategoryError] = useState("");

  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [activityLogsLoading, setActivityLogsLoading] = useState(true);

  const performGlobalSearch = useRef<((query: string) => void) | null>(null);
  useEffect(() => {
    performGlobalSearch.current = async (query: string) => {
      if (!query.trim()) {
        setGlobalSearchResults({ users: [], tickets: [], categories: [], activities: [] });
        setGlobalSearchOpen(false);
        return;
      }
      setGlobalSearchLoading(true);
      setGlobalSearchOpen(true);
      const q = query.toLowerCase();
      const token = getToken();
      try {
        const userResults = users.filter(u =>
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        );
        const catResults = categories.filter(c =>
          c.name.toLowerCase().includes(q)
        );
        const actResults = activityLogs.filter(a =>
          a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
        );
        let ticketResults: Ticket[] = [];
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const allTickets: Ticket[] = await res.json();
            ticketResults = allTickets.filter(tk =>
              tk.subject.toLowerCase().includes(q) ||
              tk.message.toLowerCase().includes(q) ||
              tk.user.name.toLowerCase().includes(q) ||
              tk.user.email.toLowerCase().includes(q)
            );
          }
        } catch {}
        setGlobalSearchResults({
          users: userResults.slice(0, 5),
          tickets: ticketResults.slice(0, 5),
          categories: catResults.slice(0, 5),
          activities: actResults.slice(0, 5),
        });
      } catch {} finally {
        setGlobalSearchLoading(false);
      }
    };
  }, [users, categories, activityLogs]);

  const [activityLogPage, setActivityLogPage] = useState(1);
  const [activityLogTotal, setActivityLogTotal] = useState(0);
  const [activityLogTypeFilter, setActivityLogTypeFilter] = useState("");
  const ACTIVITY_PAGE_SIZE = 20;

  const [globalSearchResults, setGlobalSearchResults] = useState<{
    users: User[];
    tickets: Ticket[];
    categories: Category[];
    activities: ActivityLogEntry[];
  }>({ users: [], tickets: [], categories: [], activities: [] });
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const globalSearchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsFrom, setAnalyticsFrom] = useState<string>("");
  const [analyticsTo, setAnalyticsTo] = useState<string>("");

  const getToken = () => localStorage.getItem("admin_token");
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json()).then(d => setAdminUser({ name: d.name, email: d.email })).catch(() => {});
  }, []);

  const fetchUsers = async (page = 1, searchTerm = "", signal?: AbortSignal) => {

    setLoading(true);
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) { router.push("/admin/login"); return; }
      const params = new URLSearchParams({ page: String(page), pageSize: String(USER_PAGE_SIZE) });
      if (searchTerm) params.set("search", searchTerm);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });

      if (!res.ok) { router.push("/admin/login"); return; }
      const data = await res.json() as { users: Array<Omit<User, "sessions" | "resumes"> & { interviewSessions?: User["sessions"] }>; total: number };
      setUsers(
        data.users.map((u) => ({
          ...u,
          sessions: ((u as unknown as { interviewSessions?: User["sessions"] }).interviewSessions ?? []),
          resumes: ((u as unknown as { resumes?: User["resumes"] }).resumes ?? [] as User["resumes"]),
        }))
      );
      setUserTotal(data.total);
      setUserPage(page);
    } catch {} finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/categories`, {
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/activity-logs?${params}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        setActivityLogs(data.items);
        setActivityLogTotal(data.total);
      }
    } catch {} finally { setActivityLogsLoading(false); }
  };

  const fetchStats = async (from?: string, to?: string) => {
    try {
      const token = localStorage.getItem("admin_token");
      if (!token) return;
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/stats${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setStats(await res.json());
    } catch (e) { console.error("fetchStats error", e); }
  };

  const fetchAnalytics = async (from?: string, to?: string) => {
    setAnalyticsLoading(true);
    try {
      const token = getToken();
      if (!token) return;
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/analytics${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setAnalytics(await res.json());
    } catch {} finally { setAnalyticsLoading(false); }
  };

  const fetchAndBuildNotifications = async () => {
    try {
      const token = getToken();
      if (!token) return;
      const [activityRes, ticketRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/activity-logs?page=1&pageSize=10`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/tickets`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const next: NotificationItem[] = [];

      if (activityRes.ok) {
        const data = await activityRes.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        for (const a of items) {
          if (!ACTIVITY_ICON[a.type]) continue;
          next.push({ id: `act_${a.id}`, kind: "activity", type: a.type, title: a.title, description: a.description, createdAt: a.createdAt });
        }
      }

      if (ticketRes.ok) {
        const tickets = (await ticketRes.json()) as Array<{ id: string; subject: string; message?: string; category?: string; status?: string; createdAt: string }>;
        for (const tkt of tickets.slice(0, 10)) {
          next.push({
            id: `tkt_${tkt.id}`, kind: "ticket", type: "ticket", title: tkt.subject,
            description: tkt.category ? `${tkt.category} · ${tkt.status ?? ""}`.trim() : (tkt.message ?? ""),
            createdAt: tkt.createdAt,
          });
        }
      }

      next.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNotifications(next.slice(0, 20));
    } catch {}
  };

  useEffect(() => {
    queueMicrotask(() => {
      if (activeTab === "dashboard") { fetchCategories(); fetchActivityLogs(1, ""); }
      if (activeTab === "categories") fetchCategories();
      if (activeTab === "activity-logs") fetchActivityLogs(1, activityLogTypeFilter);
      if (activeTab === "analytics") fetchAnalytics(analyticsFrom || undefined, analyticsTo || undefined);
    });
  }, [activeTab, activityLogTypeFilter, analyticsFrom, analyticsTo]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (!mounted) return;
      await fetchAndBuildNotifications();
      if (!mounted) return;
      setNotificationsLoading(false);
    };
    if (activeTab) init();
    const interval = window.setInterval(() => { fetchAndBuildNotifications(); }, notificationPollIntervalMs);
    return () => { mounted = false; window.clearInterval(interval); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) { router.push("/admin/login"); return; }
    const init = async () => {
      await fetchUsers(1, "");
      await fetchStats();
      await fetchCategories();
      await fetchActivityLogs(1, "");
    };
    init();
  }, []);

  const handleApply = async () => {
    const from = analyticsFrom;
    const to = analyticsTo;
    if (!from && !to) { await Promise.all([fetchStats(), fetchAnalytics()]); return; }
    if (!from || !to) { alert("Please select both a From and To date."); return; }
    if (from > to) { alert("'From' date must be before 'To' date."); return; }
    await Promise.all([fetchStats(from, to), fetchAnalytics(from, to)]);
  };

  const openCreateCategory = () => {
    setEditingCategory(null); setCategoryForm({ name: "", icon: "" });
    setCategoryError(""); setCategoryModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategory(cat); setCategoryForm({ name: cat.name, icon: cat.icon ?? "" });
    setCategoryError(""); setCategoryModalOpen(true);
  };

  const saveCategory = async () => {
    if (!categoryForm.name.trim()) { setCategoryError("Name is required"); return; }
    try {
      const url = editingCategory
        ? `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/categories/${editingCategory.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/categories`;
      const res = await fetch(url, {
        method: editingCategory ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ name: categoryForm.name.trim(), icon: categoryForm.icon.trim() || undefined }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setCategoryError(err?.message || "Failed to save category"); return;
      }
      setCategoryModalOpen(false); fetchCategories();
    } catch { setCategoryError("Network error — please try again"); }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category? This cannot be undone.")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/categories/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) fetchCategories();
    } catch {}
  };

  const avatarColors = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444"];
  const getColor = (name: string) => avatarColors[name.charCodeAt(0) % avatarColors.length];

  const navSections = [
    {
      label: "MAIN",
      items: [
        { id: "dashboard", label: "Dashboard", icon: "LayoutDashboard" },
        { id: "users", label: "Users", icon: "Users" },
        { id: "analytics", label: "Analytics", icon: "BarChart2" },
        { id: "categories", label: "Categories", icon: "FolderOpen" },
        { id: "activity-logs", label: "Activity Logs", icon: "Activity" },
        { id: "notifications", label: "Notifications", icon: "Bell" },
        { id: "tickets", label: "Tickets", icon: "Ticket" },
      ],
    },
    { label: "SETTINGS", items: [{ id: "settings", label: "Settings", icon: "Settings" }] },
  ];

  const topTopics = categories
    .filter(c => c.isActive)
    .map(c => ({ name: c.name, count: c.interviewCount }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const topMax = topTopics.length > 0 ? Math.max(...topTopics.map(tp => tp.count), 1) : 1;

  const totalPages = Math.ceil(userTotal / USER_PAGE_SIZE);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(p => p === 1 || p === totalPages || Math.abs(p - userPage) <= 1)
    .reduce<(number | string)[]>((acc, p, i, arr) => {
      if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push("...");
      acc.push(p); return acc;
    }, []);

  const notifIconMap: Record<string, { icon: string; bg: string }> = {
    user_registered:     { icon: "UserPlus", bg: "#eef2ff" },
    interview_completed: { icon: "CheckCircle", bg: "#ecfdf5" },
    feedback_submitted:  { icon: "Star", bg: "#fffbeb" },
    interview_scheduled: { icon: "Calendar", bg: "#eff6ff" },
    ticket:              { icon: "Ticket", bg: "#fdf4ff" },
  };

  const unreadCount = notifications.filter(n => !readIds.has(n.id)).length;

  return (
    <div style={{ minHeight: "100vh", background: t.pageBg, fontFamily: "'Inter', system-ui, sans-serif", display: "flex" }}>
      <style>{`* { box-sizing: border-box; }`}</style>

      {/* ── Sidebar ── */}
      <>
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{
              position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 19,
              display: typeof window !== "undefined" && window.innerWidth >= 768 ? "none" : "block"
            }}
          />
        )}
        <aside style={{
          width: sidebarOpen ? 210 : 0,
          background: t.surface,
          borderRight: `1px solid ${t.border}`,
          display: "flex", flexDirection: "column",
          position: "fixed", height: "100vh", zIndex: 20,
          overflow: "hidden", transition: "width 0.2s"
        }}>
          <div style={{ padding: "20px 12px", borderBottom: `1px solid ${t.borderMuted}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: sidebarOpen ? "flex-start" : "center" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <LucideIcon name="MessageCircle" size={18} color="#fff" />
              </div>
              {sidebarOpen && (
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: t.textPrimary, whiteSpace: "nowrap" }}>InterviewAI</div>
                  <div style={{ fontSize: 10, color: t.primaryAlt, fontWeight: 700, letterSpacing: "0.05em" }}>Admin Panel</div>
                </div>
              )}
            </div>
          </div>
          <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
            {navSections.map((section) => (
              <div key={section.label} style={{ marginBottom: 20 }}>
                {sidebarOpen && (
                  <p style={{ fontSize: 10, fontWeight: 700, color: t.textMuted, letterSpacing: "0.08em", padding: "0 8px", marginBottom: 6 }}>{section.label}</p>
                )}
                {section.items.map((item) => (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    title={!sidebarOpen ? item.label : undefined}
                    style={{
                      width: "100%", padding: "9px 12px", borderRadius: 8, border: "none",
                      display: "flex", alignItems: "center", gap: 10, cursor: "pointer", marginBottom: 2,
                      justifyContent: sidebarOpen ? "flex-start" : "center",
                      textAlign: "left", whiteSpace: "nowrap",
                      background: activeTab === item.id ? t.primaryBg : "transparent",
                      color: activeTab === item.id ? t.primary : t.textSecondary,
                      fontWeight: activeTab === item.id ? 600 : 500, fontSize: 14
                    }}>
                    <LucideIcon name={item.icon} size={16} />
                    {sidebarOpen && item.label}
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div style={{ padding: "12px 8px", borderTop: `1px solid ${t.borderMuted}` }}>
            <button onClick={() => { localStorage.removeItem("admin_token"); router.push("/admin/login"); }}
              title={!sidebarOpen ? "Log out" : undefined}
              style={{
                width: "100%", padding: "9px 12px", borderRadius: 8, border: "none",
                display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                background: "transparent", color: t.textSecondary, fontSize: 14, fontWeight: 500, whiteSpace: "nowrap"
              }}>
              <LucideIcon name="LogOut" size={16} />{sidebarOpen && " Log out"}
            </button>
          </div>
        </aside>
      </>

      <main style={{
        marginLeft: typeof window !== "undefined" && window.innerWidth < 768 ? 0 : sidebarOpen ? 210 : 0,
        flex: 1, display: "flex", flexDirection: "column", transition: "margin 0.2s"
      }}>

        {/* ── Topbar ── */}
        <header style={{
          background: t.surface, borderBottom: `1px solid ${t.border}`, padding: "0 24px",
          height: 60, display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky", top: 0, zIndex: 10
        }}>
          {/* LEFT side */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ border: "none", background: "none", cursor: "pointer", color: t.textSecondary, display: "flex", alignItems: "center" }}>
              <LucideIcon name="Menu" size={20} color={t.textSecondary} />
            </button>

            {/* Search */}
            <div ref={searchContainerRef} style={{ position: "relative", width: 700 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.surfaceAlt, border: `1px solid ${t.border}`, borderRadius: 12, padding: "10px 18px", width: "100%", maxWidth: 700 }}>
                <LucideIcon name="Search" size={16} color={t.textMuted} />
                <input
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value);
                    if (globalSearchTimer.current) clearTimeout(globalSearchTimer.current);
                    globalSearchTimer.current = setTimeout(() => {
                      if (performGlobalSearch.current) performGlobalSearch.current(e.target.value);
                    }, 300);
                  }}
                  onFocus={() => { if (search.trim()) setGlobalSearchOpen(true); }}
                  placeholder="Search users, tickets, categories, activities..."
                  style={{ border: "none", background: "none", outline: "none", fontSize: 15, color: t.textBody, width: "100%", fontWeight: 500 }}
                />
                {search && (
                    <button onClick={() => { setSearch(""); setGlobalSearchOpen(false); setGlobalSearchResults({ users: [], tickets: [], categories: [], activities: [] }); }}
                      style={{ border: "none", background: "none", cursor: "pointer", color: t.textMuted, padding: 0, display: "flex", alignItems: "center" }}>
                      <LucideIcon name="X" size={16} color={t.textMuted} />
                    </button>
                )}
              </div>
              {globalSearchOpen && (
                <div style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, width: "100%", background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16, boxShadow: t.shadow, zIndex: 100, maxHeight: 400, overflowY: "auto" }}>
                  {globalSearchLoading ? (
                    <div style={{ padding: 20, textAlign: "center", color: t.textMuted, fontSize: 13 }}>Searching...</div>
                  ) : (() => {
                    const total = globalSearchResults.users.length + globalSearchResults.tickets.length + globalSearchResults.categories.length + globalSearchResults.activities.length;
                    if (total === 0) return <div style={{ padding: 24, textAlign: "center", color: t.textMuted, fontSize: 13 }}>No results found for &quot;{search}&quot;</div>;
                    return (
                      <>
                        {globalSearchResults.users.length > 0 && (
                          <div>
                            <div style={{ padding: "8px 16px", fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", background: t.surfaceAlt }}>Users</div>
                            {globalSearchResults.users.map(u => (
                              <div key={u.id} onClick={() => { setActiveTab("users"); setSearch(u.name); setGlobalSearchOpen(false); }}
                                style={{ padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: t.textBody, borderBottom: `1px solid ${t.borderMuted}` }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                <span>👤</span>
                                <div><span style={{ fontWeight: 600 }}>{u.name}</span> — {u.email}</div>
                              </div>
                            ))}
                          </div>
                        )}
                        {globalSearchResults.tickets.length > 0 && (
                          <div>
                            <div style={{ padding: "8px 16px", fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", background: t.surfaceAlt }}>Tickets</div>
                            {globalSearchResults.tickets.map(ticketItem => (
                              <div key={ticketItem.id} onClick={() => { setActiveTab("tickets"); setSearch(ticketItem.subject); setGlobalSearchOpen(false); }}
                                style={{ padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: t.textBody, borderBottom: `1px solid ${t.borderMuted}` }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                <span>🎫</span>
                                <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><span style={{ fontWeight: 600 }}>{ticketItem.subject}</span> — {ticketItem.user.name}</div>
                              </div>
                            ))}
                          </div>
                        )}
                        {globalSearchResults.categories.length > 0 && (
                          <div>
                            <div style={{ padding: "8px 16px", fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", background: t.surfaceAlt }}>Categories</div>
                            {globalSearchResults.categories.map(c => (
                              <div key={c.id} onClick={() => { setActiveTab("categories"); setSearch(c.name); setGlobalSearchOpen(false); }}
                                style={{ padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: t.textBody, borderBottom: `1px solid ${t.borderMuted}` }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                <span>🗂️</span>
                                <span><span style={{ fontWeight: 600 }}>{c.name}</span> — {c.interviewCount} interviews</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {globalSearchResults.activities.length > 0 && (
                          <div>
                            <div style={{ padding: "8px 16px", fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", background: t.surfaceAlt }}>Activities</div>
                            {globalSearchResults.activities.map(a => (
                              <div key={a.id} onClick={() => { setActiveTab("activity-logs"); setSearch(a.title); setGlobalSearchOpen(false); }}
                                style={{ padding: "10px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: t.textBody, borderBottom: `1px solid ${t.borderMuted}` }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                                <span>🕒</span>
                                <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><span style={{ fontWeight: 600 }}>{a.title}</span> — {a.description}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            {/* END searchContainerRef */}
          </div>
          {/* END left side */}

          {/* RIGHT side */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode"
              style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${t.border}`,
                background: t.surfaceAlt, color: t.textSecondary, borderRadius: 99,
                padding: "6px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {darkMode ? <LucideIcon name="Moon" size={16} color={t.textSecondary} /> : <LucideIcon name="Sun" size={16} color={t.textSecondary} />}
              {darkMode ? "Dark" : "Light"}
            </button>

            {/* Notification Bell */}
            <div ref={notifRef} style={{ position: "relative" }} onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label="Notifications"
                style={{ position: "relative", border: `1px solid ${t.border}`, background: t.surfaceAlt,
                  borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center",
                  justifyContent: "center", cursor: "pointer", fontSize: 18 }}
              >
                <LucideIcon name="Bell" size={18} color={t.textSecondary} />
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: 4, right: 4, width: 8, height: 8,
                    borderRadius: "50%", background: "#ef4444", border: `2px solid ${t.surface}` }} />
                )}
              </button>

              {notifOpen && (
                <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 360,
                  background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16,
                  boxShadow: t.shadow, zIndex: 50, overflow: "hidden" }}>
                  <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.borderMuted}`,
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: t.surfaceAlt }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: t.textPrimary }}>Notifications</span>
                      {unreadCount > 0 && (
                        <span style={{ background: "#ef4444", color: "#fff", fontSize: 11,
                          fontWeight: 600, borderRadius: 99, padding: "1px 7px" }}>
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setReadIds(new Set(notifications.map(n => n.id)))}
                      style={{ fontSize: 12, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>
                      Mark all read
                    </button>
                  </div>
                  <div style={{ maxHeight: 340, overflowY: "auto" }}>
                    {notificationsLoading ? (
                      [1,2,3].map(i => (
                        <div key={i} style={{ padding: "12px 16px", borderBottom: `1px solid ${t.borderMuted}` }}>
                          <div style={{ height: 12, background: t.surfaceMuted, borderRadius: 6, marginBottom: 6 }} />
                          <div style={{ height: 10, background: t.surfaceMuted, borderRadius: 6, width: "60%" }} />
                        </div>
                      ))
                    ) : notifications.length === 0 ? (
                      <div style={{ padding: 40, textAlign: "center", color: t.textMuted }}>
                        <p style={{ fontSize: 28, margin: "0 0 8px" }}>🔕</p>
                        <p style={{ fontSize: 13, margin: 0 }}>No notifications yet</p>
                      </div>
                    ) : notifications.slice(0, 10).map((n) => {
                      const isUnread = !readIds.has(n.id);
                      const meta = notifIconMap[n.type] ?? { icon: "📌", bg: t.surfaceMuted };
                      return (
                        <div key={n.id}
                          onClick={() => {
                            setReadIds(prev => new Set([...prev, n.id]));
                            if (n.kind === "ticket") { setActiveTab("tickets"); setNotifOpen(false); }
                            else { setActiveTab("activity-logs"); setNotifOpen(false); }
                          }}
                          style={{ display: "flex", gap: 12, padding: "12px 16px",
                            borderBottom: `1px solid ${t.borderMuted}`, cursor: "pointer",
                            background: isUnread ? (darkMode ? "#1e2240" : "#f5f7ff") : "transparent",
                            transition: "background 0.15s" }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                          onMouseLeave={(e) => (e.currentTarget.style.background = isUnread ? (darkMode ? "#1e2240" : "#f5f7ff") : "transparent")}>
                          <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                            background: meta.bg, display: "flex", alignItems: "center",
                            justifyContent: "center", fontSize: 16 }}>
                            <LucideIcon name={meta.icon} size={16} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: "0 0 2px",
                              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {n.title}
                            </p>
                            <p style={{ fontSize: 12, color: t.textSecondary, margin: 0,
                              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {n.description}
                            </p>
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                            <span style={{ fontSize: 11, color: t.textMuted, whiteSpace: "nowrap" }}>{timeAgo(n.createdAt)}</span>
                            {isUnread && <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.primary, display: "block" }} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ padding: "10px 16px", borderTop: `1px solid ${t.borderMuted}`, textAlign: "center" }}>
                    <button onClick={() => { setActiveTab("notifications"); setNotifOpen(false); }}
                      style={{ fontSize: 13, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer" }}>
                      View all notifications →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile avatar */}
            <div ref={profileRef} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative" }}
              onClick={(e) => { e.stopPropagation(); setProfileMenuOpen(!profileMenuOpen); }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>A</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Admin User</p>
                <p style={{ fontSize: 11, color: t.primaryAlt, margin: 0 }}>Super Admin</p>
              </div>
              <span style={{ color: t.textMuted, transition: "transform 0.2s", transform: profileMenuOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
              {profileMenuOpen && (
                <div style={{ position: "absolute", top: "100%", right: 0, marginTop: 8, background: t.surface,
                  border: `1px solid ${t.border}`, borderRadius: 12, boxShadow: t.shadow, zIndex: 50, minWidth: 200, overflow: "hidden" }}
                  onClick={(e) => e.stopPropagation()}>
                  <div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.borderMuted}` }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: t.textPrimary, margin: "0 0 2px" }}>Admin User</p>
                    <p style={{ fontSize: 12, color: t.textSecondary, margin: 0 }}>{adminUser?.email || "admin@example.com"}</p>
                  </div>
                  <div>
                    {[{ label: "Profile", icon: "User", tab: "settings" }, { label: "Account Settings", icon: "Settings", tab: "settings" }, { label: "Notifications", icon: "Bell", tab: "notifications" }].map((item) => (
                      <div key={item.label} onClick={() => { setActiveTab(item.tab); setProfileMenuOpen(false); }}
                        style={{ padding: "10px 16px", fontSize: 13, fontWeight: 500, color: t.textBody, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                        <LucideIcon name={item.icon} size={16} /><span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: `1px solid ${t.borderMuted}` }}>
                    <div onClick={() => { localStorage.removeItem("admin_token"); router.push("/admin/login"); }}
                      style={{ padding: "10px 16px", fontSize: 13, fontWeight: 500, color: t.danger, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <LucideIcon name="LogOut" size={16} color={t.danger} /><span>Log out</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* END right side */}
        </header>

        <div style={{ padding: "28px", flex: 1, overflowY: "auto" }}>

          {/* ── Dashboard Tab ── */}
          {activeTab === "dashboard" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Dashboard</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Overview of interviews, users and platform activity.</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: "8px 14px" }}>
                  <span style={{ fontSize: 13, color: t.textBody }}>📅</span>
                  <input ref={fromRef} type="date" defaultValue={analyticsFrom}
                    onChange={(e) => setAnalyticsFrom(e.target.value)}
                    style={{ fontSize: 13, color: t.textBody, background: "transparent", border: `1px solid ${t.border}`, borderRadius: 8, padding: "6px 8px", outline: "none" }} />
                  <span style={{ fontSize: 13, color: t.textMuted }}>–</span>
                  <input ref={toRef} type="date" defaultValue={analyticsTo}
                    onChange={(e) => setAnalyticsTo(e.target.value)}
                    style={{ fontSize: 13, color: t.textBody, background: "transparent", border: `1px solid ${t.border}`, borderRadius: 8, padding: "6px 8px", outline: "none" }} />
                  <button onClick={handleApply}
                    style={{ fontSize: 13, color: "#fff", fontWeight: 700, border: "none", background: t.primary, borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>
                    Apply
                  </button>
                  <button onClick={async () => {
                    if (fromRef.current) fromRef.current.value = "";
                    if (toRef.current) toRef.current.value = "";
                    setAnalyticsFrom(""); setAnalyticsTo("");
                    await Promise.all([fetchStats(), fetchAnalytics()]);
                  }}
                    style={{ fontSize: 13, color: t.textSecondary, fontWeight: 600, border: `1px solid ${t.border}`, background: t.surface, borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>
                    Clear
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                  { label: "Total Interviews", value: stats?.totalSessions ?? 0, growth: "12.5%", icon: "ClipboardList", iconBg: "#eef2ff" },
                  { label: "Completed Interviews", value: stats?.completedSessions ?? 0, growth: "10.2%", icon: "CheckCircle", iconBg: "#ecfdf5" },
                  { label: "Average Score", value: stats?.totalSessions ? `${Math.round((stats?.completedSessions / stats.totalSessions) * 100)}%` : "78%", growth: "6.3%", icon: "Star", iconBg: "#fffbeb" },
                  { label: "Active Users", value: stats?.totalUsers ?? 0, growth: "8.1%", icon: "Users", iconBg: "#eff6ff" },
                ].map((card, i) => (
                  <div key={i} style={{ background: t.surface, borderRadius: 16, padding: "20px", border: `1px solid ${t.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <p style={{ fontSize: 13, color: t.textSecondary, fontWeight: 500, margin: 0 }}>{card.label}</p>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: card.iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}><LucideIcon name={card.icon} size={20} /></div>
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
                                {u.name.split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase()}
                              </div>
                              <span style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary }}>{u.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{u.email}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{u.role === "admin" ? "Admin" : "Candidate"}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: t.textSecondary }}>{new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: t.successBg, color: t.success }}>Active</span></td>
                          <td style={{ padding: "12px 16px", fontSize: 18, color: t.textMuted, cursor: "pointer", position: "relative" }}>
                            <div ref={openMenuId === u.id ? openMenuRef : null}>
                            <span onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}>···</span>
                            {openMenuId === u.id && (
                              <div style={{ position: "absolute", right: 16, top: "100%", background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, boxShadow: t.shadow, zIndex: 30, minWidth: 140, overflow: "hidden" }}>
{[
  { label: "View Profile", icon: "Eye" },
  { label: "Edit User", icon: "Pencil" },
  { label: "Suspend User", icon: "Ban" },
  { label: "Delete User", icon: "Trash2" },
].map((opt) => (
  <div key={opt.label}
    onClick={async () => {
      setOpenMenuId(null);
      if (opt.label === "View Profile") {
        setViewUser(u);
        setUserSessionsLoading(true);
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users/${u.id}`, {
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUserSessions(data.sessions || data.interviewSessions || []);
          }
        } catch {} finally { setUserSessionsLoading(false); }
      }
      if (opt.label === "Edit User") {
        setEditUser(u);
        setEditUserForm({ name: u.name, email: u.email, role: u.role });
        setEditUserError("");
      }
      if (opt.label === "Suspend User") setSuspendUser(u);
      if (opt.label === "Delete User") setDeleteUser(u);
    }}
    style={{
      padding: "9px 14px", fontSize: 13, fontWeight: 500,
      color: opt.label === "Delete User" ? t.danger : opt.label === "Suspend User" ? t.warning : t.textBody,
      whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 8, cursor: "pointer"
    }}
    onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
    <LucideIcon name={opt.icon} size={14} color={opt.label === "Delete User" ? t.danger : opt.label === "Suspend User" ? t.warning : t.textSecondary} />
    {opt.label}
  </div>
))}
                              </div>
                            )}
                            </div>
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
                    {topTopics.length === 0 ? (
                      <p style={{ fontSize: 13, color: t.textMuted, textAlign: "center", padding: 20 }}>No interview data yet.</p>
                    ) : topTopics.map((topic, i) => (
                      <div key={i} style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 500, color: t.textBody }}>{topic.name}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary }}>{topic.count}</span>
                        </div>
                        <div style={{ height: 6, background: t.surfaceMuted, borderRadius: 99 }}>
                          <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #6366f1, #8b5cf6)", width: `${(topic.count/topMax)*100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Recent Activities</h2>
                    {activityLogsLoading ? (
                      <div style={{ display: "grid", gap: 14 }}>
                        {[1,2,3,4].map(i => <div key={i} style={{ height: 50, background: t.surfaceMuted, borderRadius: 10 }} />)}
                      </div>
                    ) : activityLogs.length === 0 ? (
                      <p style={{ fontSize: 13, color: t.textMuted, textAlign: "center", padding: "12px 0" }}>No recent activity</p>
                    ) : activityLogs.slice(0, 4).map((a) => {
                      const meta = ACTIVITY_ICON[a.type] ?? { icon: "📌", bg: "#f3f4f6" };
                      return (
                        <div key={a.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "flex-start" }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}><LucideIcon name={meta.icon} size={16} /></div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: "0 0 2px" }}>{a.title}</p>
                            <p style={{ fontSize: 12, color: t.textSecondary, margin: 0 }}>{a.description}</p>
                          </div>
                          <span style={{ fontSize: 11, color: t.textMuted, whiteSpace: "nowrap" }}>{timeAgo(a.createdAt)}</span>
                        </div>
                      );
                    })}
                    <button onClick={() => setActiveTab("activity-logs")} style={{ width: "100%", textAlign: "center", fontSize: 13, color: t.primary, fontWeight: 600, border: "none", background: "none", cursor: "pointer", paddingTop: 8 }}>View all activities →</button>
                  </div>
                </div>
              </div>

              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: "20px" }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 20px" }}>Platform Summary</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                  {[
                    { icon: "ClipboardList", iconBg: "#eef2ff", label: "Interviews Today", value: stats?.interviewsToday ?? 0, growth: stats?.interviewsTodayGrowth ?? 0 },
                    { icon: "Calendar", iconBg: "#ecfdf5", label: "Scheduled Interviews", value: stats?.scheduledInterviews ?? 0, growth: stats?.scheduledGrowth ?? 0 },
                    { icon: "BarChart2", iconBg: "#fffbeb", label: "Completion Rate", value: `${stats?.completionRate ?? 0}%`, growth: stats?.completionRateGrowth ?? 0 },
                    { icon: "Clock", iconBg: "#eff6ff", label: "Avg. Duration", value: `${stats?.avgDuration ?? 0} min`, growth: stats?.avgDurationGrowth ?? 0 },
                  ].map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: s.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><LucideIcon name={s.icon} size={20} /></div>
                      <div>
                        <p style={{ fontSize: 12, color: t.textSecondary, margin: "0 0 4px" }}>{s.label}</p>
                        <p style={{ fontSize: 18, fontWeight: 800, color: t.textPrimary, margin: 0 }}>{s.value} {s.growth !== 0 && <span style={{ fontSize: 12, color: t.success, fontWeight: 600 }}>↗ {s.growth}%</span>}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Users Tab ── */}
          {activeTab === "users" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Users</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>{userTotal} registered user{userTotal !== 1 ? "s" : ""} on the platform.</p>
                </div>
                  <input value={search}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearch(next);

                    if (userSearchTimer.current) clearTimeout(userSearchTimer.current);

                    // cancel previous in-flight request (if any)
                    if (userSearchAbortRef.current) userSearchAbortRef.current.abort();

                    userSearchTimer.current = setTimeout(() => {
                      const controller = new AbortController();
                      userSearchAbortRef.current = controller;
                      fetchUsers(1, next, controller.signal);
                    }, 3000);
                  }}

                  placeholder="Search by name or email..."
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
                    )) : users.map((u) => {
                      const completed = (u.sessions || []).filter(s => s.status === "completed");
                      const avgScore = completed.length ? Math.round(completed.reduce((sum, s) => sum + (s.score ?? 0), 0) / completed.length) : null;
                      return (
                        <tr key={u.id} style={{ borderTop: `1px solid ${t.borderMuted}` }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                          <td style={{ padding: "14px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: "50%", background: getColor(u.name), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                                {u.name.split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase()}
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
                          <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 600, color: t.textPrimary }}>{(u.sessions || []).length}</td>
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
                                {[
  { label: "View Profile", icon: "Eye" },
  { label: "Edit User", icon: "Pencil" },
  { label: "Suspend User", icon: "Ban" },
  { label: "Delete User", icon: "Trash2" },
].map((opt) => (
  <div key={opt.label}
    onClick={async () => {
      setOpenMenuId(null);
      if (opt.label === "View Profile") {
        setViewUser(u);
        setUserSessionsLoading(true);
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users/${u.id}`, {
            headers: { Authorization: `Bearer ${getToken()}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUserSessions(data.sessions || data.interviewSessions || []);
          }
        } catch {} finally { setUserSessionsLoading(false); }
      }
      if (opt.label === "Edit User") {
        setEditUser(u);
        setEditUserForm({ name: u.name, email: u.email, role: u.role });
        setEditUserError("");
      }
      if (opt.label === "Suspend User") setSuspendUser(u);
      if (opt.label === "Delete User") setDeleteUser(u);
    }}
    style={{
      padding: "9px 14px", fontSize: 13, fontWeight: 500,
      color: opt.label === "Delete User" ? t.danger : opt.label === "Suspend User" ? t.warning : t.textBody,
      whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 8, cursor: "pointer"
    }}
    onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
    <LucideIcon name={opt.icon} size={14} color={opt.label === "Delete User" ? t.danger : opt.label === "Suspend User" ? t.warning : t.textSecondary} />
    {opt.label}
  </div>
))}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {!loading && users.length === 0 && (
                      <tr><td colSpan={8} style={{ padding: "48px", textAlign: "center", color: t.textMuted, fontSize: 14 }}>No users found</td></tr>
                    )}
                  </tbody>
                </table>

                {userTotal > USER_PAGE_SIZE && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderTop: `1px solid ${t.borderMuted}` }}>
                    <span style={{ fontSize: 13, color: t.textMuted }}>
                      Showing {(userPage - 1) * USER_PAGE_SIZE + 1}–{Math.min(userPage * USER_PAGE_SIZE, userTotal)} of {userTotal} users
                    </span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <button disabled={userPage === 1} onClick={() => fetchUsers(userPage - 1, search)}
                        style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, cursor: userPage === 1 ? "default" : "pointer", color: userPage === 1 ? t.disabledText : t.textBody }}>←</button>
                      {pageNumbers.map((p, i) =>
                        p === "..." ? (
                          <span key={`e${i}`} style={{ fontSize: 13, color: t.textMuted, padding: "0 4px" }}>…</span>
                        ) : (
                          <button key={p} onClick={() => fetchUsers(p as number, search)}
                            style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${p === userPage ? t.primary : t.border}`, background: p === userPage ? t.primary : t.surface, color: p === userPage ? "#fff" : t.textBody, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                            {p}
                          </button>
                        )
                      )}
                      <button disabled={userPage * USER_PAGE_SIZE >= userTotal} onClick={() => fetchUsers(userPage + 1, search)}
                        style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, cursor: userPage * USER_PAGE_SIZE >= userTotal ? "default" : "pointer", color: userPage * USER_PAGE_SIZE >= userTotal ? t.disabledText : t.textBody }}>→</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Analytics Tab ── */}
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

          {/* ── Categories Tab ── */}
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
                      <tr><td colSpan={5} style={{ padding: "48px", textAlign: "center", color: t.textMuted, fontSize: 14 }}>No categories yet. Click &quot;Add Category&quot; to create one.</td></tr>
                    ) : categories.map((c) => (
                      <tr key={c.id} style={{ borderTop: `1px solid ${t.borderMuted}` }}>
                        <td style={{ padding: "12px 16px", fontSize: 18 }}>
                          <LucideIcon name={c.icon} size={18} color={t.primary} />
                        </td>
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
                  <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 16, padding: 24, width: 440 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>
                      {editingCategory ? "Edit Category" : "Add Category"}
                    </h3>
                    <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 6 }}>Name</label>
                    <input value={categoryForm.name} onChange={(e) => {
                      const newName = e.target.value;
                      const detected = !editingCategory ? detectIconForCategory(newName) : categoryForm.icon;
                      setCategoryForm({ name: newName, icon: detected || categoryForm.icon });
                    }}
                      placeholder="e.g. GraphQL"
                      style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, marginBottom: 14, outline: "none" }} />
                    <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 8 }}>Icon</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: t.primaryBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <LucideIcon name={categoryForm.icon} size={20} color={t.primary} />
                      </div>
                      <span style={{ fontSize: 13, color: t.textSecondary }}>{categoryForm.icon || "Auto-detected or pick below"}</span>
                    </div>
                    <div style={{ maxHeight: 200, overflowY: "auto", border: `1px solid ${t.border}`, borderRadius: 10, padding: 8, marginBottom: 14, display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {LUCIDE_ICON_OPTIONS.map((iconName) => {
                        const isSelected = categoryForm.icon === iconName;
                        const IconComp = (LucideIcons as Record<string, unknown>)[iconName] as ((props: { size: number; color?: string }) => React.ReactElement) | undefined;
                        if (!IconComp) return null;
                        return (
                          <button key={iconName} onClick={() => setCategoryForm({ ...categoryForm, icon: iconName === categoryForm.icon ? "" : iconName })}
                            title={iconName}
                            style={{ width: 36, height: 36, borderRadius: 8, border: `1px solid ${isSelected ? t.primary : "transparent"}`, background: isSelected ? t.primaryBg : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: isSelected ? t.primary : t.textSecondary, padding: 0 }}>
                            <IconComp size={16} color={isSelected ? t.primary : t.textSecondary} />
                          </button>
                        );
                      })}
                    </div>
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

          {/* ── Activity Logs Tab ── */}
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
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: meta.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}><LucideIcon name={meta.icon} size={16} /></div>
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

          {/* ── Tickets Tab ── */}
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

          {/* ── Notifications Tab ── */}
          {activeTab === "notifications" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Notifications</h1>
                  <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>
                    {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
                    {unreadCount > 0 && ` · ${unreadCount} unread`}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => setReadIds(new Set(notifications.map(n => n.id)))}
                    style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.border}`,
                      background: t.surface, color: t.textBody, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                    ✓ Mark all read
                  </button>
                  <button
                    onClick={() => setNotifications([])}
                    style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.danger}`,
                      background: "transparent", color: t.danger, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                    🗑 Delete all
                  </button>
                </div>
              </div>

              <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
                {notificationsLoading ? (
                  <div style={{ padding: 20 }}>
                    {[1,2,3,4,5].map(i => (
                      <div key={i} style={{ height: 60, background: t.surfaceMuted, borderRadius: 10, marginBottom: 12 }} />
                    ))}
                  </div>
                ) : notifications.length === 0 ? (
                  <div style={{ padding: 64, textAlign: "center", color: t.textMuted }}>
                    <p style={{ fontSize: 40, margin: "0 0 12px" }}>🔕</p>
                    <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 6px", color: t.textPrimary }}>No notifications</p>
                    <p style={{ fontSize: 14, margin: 0 }}>You&apos;re all caught up!</p>
                  </div>
                ) : (
                  notifications.map((n, idx) => {
                    const isUnread = !readIds.has(n.id);
                    const meta = notifIconMap[n.type] ?? { icon: "📌", bg: t.surfaceMuted };
                    return (
                      <div key={n.id} style={{
                        display: "flex", gap: 14, padding: "16px 20px", alignItems: "center",
                        borderBottom: idx < notifications.length - 1 ? `1px solid ${t.borderMuted}` : "none",
                        background: isUnread ? (darkMode ? "#1e2240" : "#f5f7ff") : "transparent",
                        transition: "background 0.15s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = t.surfaceAlt)}
                        onMouseLeave={(e) => (e.currentTarget.style.background = isUnread ? (darkMode ? "#1e2240" : "#f5f7ff") : "transparent")}>
                        <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                          background: meta.bg, display: "flex", alignItems: "center",
                          justifyContent: "center", fontSize: 18 }}>
                          <LucideIcon name={meta.icon} size={16} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                            <p style={{ fontSize: 14, fontWeight: 600, color: t.textPrimary, margin: 0 }}>{n.title}</p>
                            {isUnread && (
                              <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.primary, flexShrink: 0, display: "block" }} />
                            )}
                          </div>
                          <p style={{ fontSize: 13, color: t.textSecondary, margin: 0 }}>{n.description}</p>
                          <p style={{ fontSize: 11, color: t.textMuted, margin: "4px 0 0" }}>{timeAgo(n.createdAt)}</p>
                        </div>
                        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                          {isUnread && (
                            <button
                              onClick={() => setReadIds(prev => new Set([...prev, n.id]))}
                              title="Mark as read"
                              style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`,
                                background: t.surface, color: t.textSecondary, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                              Mark read
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotifications(prev => prev.filter(x => x.id !== n.id));
                              setReadIds(prev => { const next = new Set(prev); next.delete(n.id); return next; });
                            }}
                            title="Delete notification"
                            style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${t.border}`,
                              background: t.surface, color: t.danger, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                            🗑
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ── Settings Tab ── */}
          {activeTab === "settings" && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: t.textPrimary, margin: "0 0 4px" }}>Settings</h1>
                <p style={{ fontSize: 14, color: t.textSecondary, margin: 0 }}>Manage platform settings and preferences.</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 24 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>Admin Profile</h2>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ fontSize: 12, color: t.textSecondary, display: "block", marginBottom: 6 }}>Name</label>
                    <input type="text" defaultValue={adminUser?.name || "Admin"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, outline: "none" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, color: t.textSecondary, display: "block", marginBottom: 6 }}>Email</label>
                    <input type="email" defaultValue={adminUser?.email || "admin@example.com"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, color: t.textBody, fontSize: 14, outline: "none" }} />
                  </div>
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 24 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>Platform Settings</h2>
                  {[["Email Notifications", true], ["Interview Alerts", true], ["Maintenance Mode", false]].map(([label, def]) => (
                    <label key={String(label)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, fontSize: 14, color: t.textBody, cursor: "pointer" }}>
                      <span>{label}</span>
                      <input type="checkbox" defaultChecked={Boolean(def)} />
                    </label>
                  ))}
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 24 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>System Information</h2>
                  {[["Platform", "InterviewAI"], ["Version", "v1.0.0"], ["Status", "Active"]].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14 }}>
                      <span style={{ color: t.textSecondary }}>{k}</span>
                      <span style={{ fontWeight: 600, color: k === "Status" ? t.success : t.textPrimary }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: t.surface, borderRadius: 16, border: `1px solid ${t.border}`, padding: 24 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: "0 0 16px" }}>Quick Actions</h2>
                  <button style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", background: t.primary, color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 12 }}>Save Settings</button>
                  <button style={{ width: "100%", padding: "12px", borderRadius: 10, border: `1px solid ${t.danger}`, background: "transparent", color: t.danger, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Clear Cache</button>
                </div>
              </div>
            </div>
          )}

          {!["dashboard","users","analytics","categories","activity-logs","tickets","settings","notifications"].includes(activeTab) && (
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

      {/* ── View Profile Modal ── */}
      {viewUser && (
        <div onClick={() => setViewUser(null)} style={{ position: "fixed", inset: 0, background: t.overlay, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 20, width: "100%", maxWidth: 620, maxHeight: "85vh", overflowY: "auto", border: `1px solid ${t.border}` }}>
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${t.borderMuted}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: t.textPrimary, margin: 0 }}>User Profile</h2>
              <button onClick={() => setViewUser(null)} style={{ border: "none", background: "none", cursor: "pointer", color: t.textMuted }}><LucideIcon name="X" size={20} /></button>
            </div>
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${t.borderMuted}`, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: getColor(viewUser.name), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 20, fontWeight: 800, flexShrink: 0 }}>
                {viewUser.name.split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: 18, fontWeight: 700, color: t.textPrimary, margin: "0 0 4px" }}>{viewUser.name}</p>
                <p style={{ fontSize: 13, color: t.textSecondary, margin: "0 0 6px" }}>{viewUser.email}</p>
                <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: t.primaryBg, color: t.primary }}>{viewUser.role}</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, padding: "16px 24px", borderBottom: `1px solid ${t.borderMuted}` }}>
              {[
                { label: "Total Sessions", value: viewUser.sessions?.length ?? 0, icon: "ClipboardList", bg: "#eef2ff" },
                { label: "Completed", value: viewUser.sessions?.filter(s => s.status === "completed").length ?? 0, icon: "CheckCircle", bg: "#ecfdf5" },
                { label: "Avg Score", value: (() => { const sc = viewUser.sessions?.filter(s => s.score != null) ?? []; return sc.length ? `${Math.round(sc.reduce((a,b) => a+(b.score??0),0)/sc.length)}/10` : "—"; })(), icon: "Star", bg: "#fffbeb" },
              ].map((stat, i) => (
                <div key={i} style={{ background: t.surfaceAlt, borderRadius: 12, padding: "14px 16px", border: `1px solid ${t.borderMuted}` }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}><LucideIcon name={stat.icon} size={16} /></div>
                  <p style={{ fontSize: 12, color: t.textSecondary, margin: "0 0 4px" }}>{stat.label}</p>
                  <p style={{ fontSize: 20, fontWeight: 800, color: t.textPrimary, margin: 0 }}>{stat.value}</p>
                </div>
              ))}
            </div>
            <div style={{ padding: "16px 24px", borderBottom: `1px solid ${t.borderMuted}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: t.surfaceAlt, borderRadius: 10, padding: "12px 14px" }}>
                <p style={{ fontSize: 11, color: t.textMuted, margin: "0 0 4px" }}>Member Since</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: t.textPrimary, margin: 0 }}>{new Date(viewUser.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
              <div style={{ background: t.surfaceAlt, borderRadius: 10, padding: "12px 14px" }}>
                <p style={{ fontSize: 11, color: t.textMuted, margin: "0 0 4px" }}>Resumes Uploaded</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: t.textPrimary, margin: 0 }}>{viewUser.resumes?.length ?? 0}</p>
              </div>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: "0 0 12px" }}>Interview History</h3>
              {userSessionsLoading ? (
                <div style={{ display: "grid", gap: 8 }}>{[1,2,3].map(i => <div key={i} style={{ height: 44, background: t.surfaceMuted, borderRadius: 8 }} />)}</div>
              ) : userSessions.length === 0 ? (
                <div style={{ padding: 24, textAlign: "center", color: t.textMuted, background: t.surfaceAlt, borderRadius: 12 }}><p style={{ margin: 0, fontSize: 13 }}>No sessions yet</p></div>
              ) : userSessions.map((s) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: t.surfaceAlt, borderRadius: 10, border: `1px solid ${t.borderMuted}`, marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: t.primaryBg, display: "flex", alignItems: "center", justifyContent: "center" }}><LucideIcon name="FileText" size={14} color={t.primary} /></div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: t.textPrimary, margin: 0 }}>{s.category}</p>
                      <p style={{ fontSize: 11, color: t.textMuted, margin: 0, textTransform: "capitalize" }}>{s.difficulty}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: s.score != null ? (s.score >= 7 ? t.success : s.score >= 5 ? t.warning : t.danger) : t.textMuted }}>{s.score != null ? `${s.score}/10` : "—"}</span>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, fontWeight: 600, background: s.status === "completed" ? t.successBg : t.surfaceMuted, color: s.status === "completed" ? t.success : t.textMuted }}>{s.status}</span>
                    <span style={{ fontSize: 11, color: t.textMuted }}>{new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Edit User Modal ── */}
      {editUser && (
        <div onClick={() => setEditUser(null)} style={{ position: "fixed", inset: 0, background: t.overlay, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 16, padding: 24, width: 420, border: `1px solid ${t.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Edit User</h2>
              <button onClick={() => setEditUser(null)} style={{ border: "none", background: "none", cursor: "pointer", color: t.textMuted }}><LucideIcon name="X" size={18} /></button>
            </div>
            {[{ label: "Full Name", key: "name", type: "text" }, { label: "Email", key: "email", type: "email" }].map((field) => (
              <div key={field.key} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 6 }}>{field.label}</label>
                <input type={field.type} value={editUserForm[field.key as "name"|"email"]}
                  onChange={(e) => setEditUserForm({ ...editUserForm, [field.key]: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.textBody, fontSize: 14, outline: "none" }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: 6 }}>Role</label>
              <select value={editUserForm.role} onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surfaceAlt, color: t.textBody, fontSize: 14, outline: "none" }}>
                <option value="user">Candidate</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {editUserError && <p style={{ fontSize: 12, color: t.danger, margin: "0 0 12px" }}>{editUserError}</p>}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setEditUser(null)} style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, color: t.textBody, cursor: "pointer" }}>Cancel</button>
              <button disabled={editUserLoading}
                onClick={async () => {
                  setEditUserLoading(true); setEditUserError("");
                  try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users/${editUser.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
                      body: JSON.stringify(editUserForm),
                    });
                    if (!res.ok) { const e = await res.json(); throw new Error(e.message || "Failed"); }
                    setEditUser(null); fetchUsers(userPage, search);
                  } catch (e: any) { setEditUserError(e.message); }
                  finally { setEditUserLoading(false); }
                }}
                style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: t.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: editUserLoading ? 0.6 : 1 }}>
                {editUserLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Suspend User Modal ── */}
      {suspendUser && (
        <div onClick={() => setSuspendUser(null)} style={{ position: "fixed", inset: 0, background: t.overlay, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 16, padding: 24, width: 400, border: `1px solid ${t.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: t.warningBg, display: "flex", alignItems: "center", justifyContent: "center" }}><LucideIcon name="AlertTriangle" size={22} color={t.warning} /></div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Suspend User?</p>
                <p style={{ fontSize: 13, color: t.textSecondary, margin: 0 }}>{suspendUser.name}</p>
              </div>
            </div>
            <p style={{ fontSize: 13, color: t.textBody, lineHeight: 1.6, margin: "0 0 20px" }}>This will prevent <strong>{suspendUser.name}</strong> from accessing the platform.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setSuspendUser(null)} style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, color: t.textBody, cursor: "pointer" }}>Cancel</button>
              <button disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users/${suspendUser.id}/suspend`, {
                      method: "PATCH", headers: { Authorization: `Bearer ${getToken()}` },
                    });
                    setSuspendUser(null); fetchUsers(userPage, search);
                  } catch {} finally { setActionLoading(false); }
                }}
                style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: t.warning, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: actionLoading ? 0.6 : 1 }}>
                {actionLoading ? "Suspending..." : "Yes, Suspend"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete User Modal ── */}
      {deleteUser && (
        <div onClick={() => setDeleteUser(null)} style={{ position: "fixed", inset: 0, background: t.overlay, zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: t.surface, borderRadius: 16, padding: 24, width: 400, border: `1px solid ${t.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center" }}><LucideIcon name="Trash2" size={22} color={t.danger} /></div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: t.textPrimary, margin: 0 }}>Delete User?</p>
                <p style={{ fontSize: 13, color: t.textSecondary, margin: 0 }}>{deleteUser.name}</p>
              </div>
            </div>
            <p style={{ fontSize: 13, color: t.textBody, lineHeight: 1.6, margin: "0 0 20px" }}>This will <strong>permanently delete</strong> {deleteUser.name}&apos;s account. This cannot be undone.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteUser(null)} style={{ padding: "9px 16px", borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, fontSize: 13, fontWeight: 600, color: t.textBody, cursor: "pointer" }}>Cancel</button>
              <button disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/admin/users/${deleteUser.id}`, {
                      method: "DELETE", headers: { Authorization: `Bearer ${getToken()}` },
                    });
                    setDeleteUser(null); fetchUsers(userPage, search);
                  } catch {} finally { setActionLoading(false); }
                }}
                style={{ padding: "9px 16px", borderRadius: 10, border: "none", background: t.danger, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: actionLoading ? 0.6 : 1 }}>
                {actionLoading ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
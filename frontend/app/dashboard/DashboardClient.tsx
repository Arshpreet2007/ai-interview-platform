"use client";
import LiveChatWidget from "@/components/chat/LiveChatWidget";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";
import {
  LayoutGrid, Mic, History as HistoryIcon, BarChart3, FileText, Settings,
  Upload, LogOut, MessageSquare, Search, Atom, Hexagon, Network, Database,
  FileCode2, FileType2, CircuitBoard, Infinity as InfinityIcon, Users, User,
  ArrowRight, Moon, Sun, Bell, ChevronRight, Trophy, CheckCircle, Zap,
  MessageCircle, ArrowUpRight, ArrowDownRight, BookOpen,
  Sparkles, TrendingUp, Target, Smile, Meh, Check,
  Calendar, ChevronDown, Star, Mail, Globe, LifeBuoy, Ticket,
  Send, Loader2, AlertCircle, X, CheckCircle2, KeyRound,
  Map as MapIcon, Circle, Lock, RotateCcw, ChevronsLeft, ChevronsRight,
  Server, Coffee, Container, Cloud, Brain, Layers, GitFork, Shield,
  TestTube, GitBranch, Kanban, GitGraph, Boxes, Puzzle, FunctionSquare,
  Monitor, Link, Eye, Code2, Lightbulb, BrainCircuit, Crown, Clock, Leaf,
  Gem, Smartphone, Palette, FileCode, BarChart3 as BarChart3Icon,
  ChevronLeft, ClipboardList, // ← added for pagination
  Menu, // ← added for mobile hamburger
} from "lucide-react";

// Map icon string names from the API to actual Lucide components
const ALL_ICONS: Record<string, React.ComponentType<any>> = {
  Atom, Hexagon, Network, Database, FileCode2, FileType2, CircuitBoard,
  Infinity: InfinityIcon, Users, Server, Coffee, FileCode, Container,
  Cloud, Brain, Layers, GitFork, Shield, TestTube, GitBranch, Kanban,
  GitGraph, Boxes, Puzzle, FunctionSquare, Monitor, BarChart3: BarChart3Icon,
  Link, MessageSquare, Eye, Code2, Lightbulb, BrainCircuit, MessageCircle,
  Crown, Clock, Leaf, Gem, Smartphone, Palette, Globe, Angular: Atom,
  Vue: Hexagon,
};

const CATEGORY_COLORS = [
  { color: "#0ea5e9", bg: "#e0f2fe" },
  { color: "#22c55e", bg: "#dcfce7" },
  { color: "#f97316", bg: "#ffedd5" },
  { color: "#a855f7", bg: "#f3e8ff" },
  { color: "#ec4899", bg: "#fce7f3" },
  { color: "#eab308", bg: "#fef9c3" },
  { color: "#3b82f6", bg: "#dbeafe" },
  { color: "#6366f1", bg: "#e0e7ff" },
  { color: "#6b7280", bg: "#f3f4f6" },
  { color: "#14b8a6", bg: "#ccfbf1" },
  { color: "#8b5cf6", bg: "#ede9fe" },
  { color: "#f43f5e", bg: "#ffe4e6" },
  { color: "#84cc16", bg: "#ecfccb" },
  { color: "#06b6d4", bg: "#cffafe" },
  { color: "#d946ef", bg: "#fae8ff" },
];

const DIFFICULTIES = [
  { name: "easy", label: "Easy", color: "#22c55e", bg: "#f0fdf4", icon: Smile, desc: "Fundamentals & basics", badge: "Beginner friendly", badgeBg: "#dcfce7", badgeColor: "#16a34a" },
  { name: "medium", label: "Medium", color: "#f59e0b", bg: "#fffbeb", icon: Meh, desc: "Practical scenarios", badge: "Recommended", badgeBg: "#fef3c7", badgeColor: "#b45309" },
  { name: "hard", label: "Hard", color: "#ef4444", bg: "#fef2f2", icon: Target, desc: "Advanced concepts", badge: "For experienced", badgeBg: "#fee2e2", badgeColor: "#dc2626" },
];

// ── Pagination constant ──────────────────────────────────────────────────────
const HISTORY_PAGE_SIZE = 10;

interface PastSession {
  id: string; category: string; difficulty: string; status: string;
  score?: number; createdAt: string; questions: { id: string }[];
}

interface PrepSuggestion {
  topic: string;
  weakness: string;
  missedCount: number;
  totalCount: number;
  difficulty: string;
  subtopicLabel: string;
  subtopicQuestions: number;
  subtopicMinutes: number;
}

interface CategoryItem {
  id: string;
  name: string;
  icon?: string;
  isActive: boolean;
  order: number;
}

function resolveIcon(iconName?: string): React.ComponentType<any> {
  if (!iconName) return FileText;
  const name = iconName.replace(/-./g, (m: string) => m[1].toUpperCase()).replace(/^[a-z]/, (c: string) => c.toUpperCase());
  return ALL_ICONS[name] || FileText;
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

// ── Roadmap types & tree renderer ──
interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  isCore: boolean;
  children: RoadmapNode[];
}

interface RoadmapData {
  topic: string;
  summary: string;
  nodes: RoadmapNode[];
}

const ROADMAP_LEVEL_DOT: Record<RoadmapNode["level"], string> = {
  beginner: "#22c55e",
  intermediate: "#f59e0b",
  advanced: "#ef4444",
};

function countRoadmapNodes(nodes: RoadmapNode[]): number {
  return nodes.reduce((sum, n) => sum + 1 + countRoadmapNodes(n.children || []), 0);
}

const SPINE_X = 140;
const SPINE_W = 220;
const BRANCH_X = 430;
const BRANCH_W = 230;
const NODE_H = 64;
const ROW_GAP = 34;
const BRANCH_GAP = 14;

interface PositionedNode {
  node: RoadmapNode;
  renderId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  parentId?: string;
}

function layoutRoadmap(nodes: RoadmapNode[]): { positioned: PositionedNode[]; totalHeight: number } {
  const positioned: PositionedNode[] = [];
  const seenIds = new Set<string>();
  let counter = 0;

  const makeRenderId = (rawId: string) => {
    const base = rawId || `node-${counter}`;
    if (!seenIds.has(base)) {
      seenIds.add(base);
      return base;
    }
    let candidate = `${base}-${++counter}`;
    while (seenIds.has(candidate)) candidate = `${base}-${++counter}`;
    seenIds.add(candidate);
    return candidate;
  };

  let cursorY = 30;

  const spineNodes = nodes.filter(n => n.isCore !== false);
  const looseNodes = nodes.filter(n => n.isCore === false);

  const placeSpineNode = (node: RoadmapNode, parentId?: string) => {
    const renderId = makeRenderId(node.id);
    const startY = cursorY;
    positioned.push({ node, renderId, x: SPINE_X, y: startY, w: SPINE_W, h: NODE_H, parentId });
    cursorY += NODE_H;

    const branches = (node.children || []).filter(c => c.isCore === false);
    const nextSpineChildren = (node.children || []).filter(c => c.isCore !== false);

    if (branches.length) {
      let branchY = startY;
      branches.forEach(b => {
        const branchRenderId = makeRenderId(b.id);
        positioned.push({ node: b, renderId: branchRenderId, x: BRANCH_X, y: branchY, w: BRANCH_W, h: NODE_H, parentId: renderId });
        branchY += NODE_H + BRANCH_GAP;
        (b.children || []).forEach(gc => {
          const gcRenderId = makeRenderId(gc.id);
          positioned.push({ node: gc, renderId: gcRenderId, x: BRANCH_X, y: branchY, w: BRANCH_W, h: NODE_H, parentId: branchRenderId });
          branchY += NODE_H + BRANCH_GAP;
        });
      });
      cursorY = Math.max(cursorY, branchY) + ROW_GAP;
    } else {
      cursorY += ROW_GAP;
    }

    nextSpineChildren.forEach(c => placeSpineNode(c, renderId));
  };

  spineNodes.forEach(n => placeSpineNode(n));

  if (looseNodes.length) {
    let branchY = cursorY;
    looseNodes.forEach(n => {
      const renderId = makeRenderId(n.id);
      positioned.push({ node: n, renderId, x: BRANCH_X, y: branchY, w: BRANCH_W, h: NODE_H });
      branchY += NODE_H + BRANCH_GAP;
    });
    cursorY = branchY;
  }

  return { positioned, totalHeight: cursorY + 10 };
}

function RoadmapTree({
  data,
  completed,
  onToggleComplete,
}: {
  data: RoadmapData;
  completed: Set<string>;
  onToggleComplete: (id: string) => void;
}) {
  const { positioned, totalHeight } = layoutRoadmap(data.nodes);
  const byRenderId = new Map(positioned.map(p => [p.renderId, p]));

  const isLocked = (p: PositionedNode) => {
    if (!p.parentId) return false;
    return !completed.has(p.parentId);
  };

  const totalWidth = BRANCH_X + BRANCH_W + 20;

  return (
    <div className="overflow-x-auto pb-2">
      <div className="relative" style={{ width: totalWidth, minWidth: totalWidth, height: totalHeight }}>
        <svg
          className="pointer-events-none absolute left-0 top-0"
          width={totalWidth}
          height={totalHeight}
          style={{ overflow: "visible" }}
        >
          {positioned.map(p => {
            if (!p.parentId) return null;
            const parent = byRenderId.get(p.parentId);
            if (!parent) return null;
            const onSpine = p.x === SPINE_X;
            const fromX = onSpine ? parent.x + parent.w / 2 : parent.x + parent.w;
            const fromY = onSpine ? parent.y + parent.h : parent.y + parent.h / 2;
            const toX = onSpine ? p.x + p.w / 2 : p.x;
            const toY = onSpine ? p.y : p.y + p.h / 2;
            const dashed = !onSpine;
            const pathD = onSpine
              ? `M ${fromX} ${fromY} L ${toX} ${toY}`
              : `M ${fromX} ${fromY} C ${fromX + 30} ${fromY}, ${toX - 30} ${toY}, ${toX} ${toY}`;
            return (
              <path
                key={`${p.parentId}-${p.renderId}`}
                d={pathD}
                fill="none"
                stroke={completed.has(p.parentId) ? "#a78bfa" : "#cbd5e1"}
                strokeWidth={1.5}
                strokeDasharray={dashed ? "4 4" : undefined}
              />
            );
          })}
        </svg>

        {positioned.map(p => {
          const dotColor = ROADMAP_LEVEL_DOT[p.node.level] || ROADMAP_LEVEL_DOT.beginner;
          const done = completed.has(p.renderId);
          const locked = isLocked(p);
          const onSpine = p.x === SPINE_X;
          return (
            <button
              key={p.renderId}
              type="button"
              disabled={locked}
              onClick={() => onToggleComplete(p.renderId)}
              className={`absolute flex flex-col justify-center rounded-xl border-[1.5px] px-3.5 py-2.5 text-left transition-all ${
                locked
                  ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-50 dark:border-slate-700 dark:bg-[#1a1a2e]"
                  : done
                  ? "border-indigo-300 bg-indigo-50 hover:-translate-y-0.5 dark:border-indigo-500/40 dark:bg-indigo-500/10"
                  : onSpine
                  ? "border-slate-300 bg-white hover:-translate-y-0.5 hover:shadow-md dark:border-slate-600 dark:bg-[#22223a]"
                  : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-[#1a1a2e]"
              }`}
              style={{ left: p.x, top: p.y, width: p.w, height: p.h }}
            >
              <div className="mb-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full" style={{ background: locked ? "#cbd5e1" : dotColor }} />
                <p className="flex-1 truncate text-[12.5px] font-bold leading-snug text-slate-900 dark:text-white">
                  {p.node.title}
                </p>
                {locked ? (
                  <Lock size={12} className="flex-shrink-0 text-slate-400" />
                ) : done ? (
                  <CheckCircle size={13} className="flex-shrink-0 text-indigo-500" />
                ) : (
                  <Circle size={13} className="flex-shrink-0 text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <p className="truncate text-[10.5px] leading-snug text-slate-500 dark:text-slate-400">
                {p.node.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
// Add this BEFORE "export default function DashboardPage() {"
const NAV_SECTIONS = [
  { id: "feedback", label: "AI Feedback", keywords: ["feedback", "ai", "review", "results", "score"] },
  { id: "settings", label: "Help & Support", keywords: ["help", "support", "contact", "issue", "problem"] },
  { id: "settings", label: "Tickets", keywords: ["ticket", "tickets", "complaint", "request"] },
  { id: "settings", label: "Settings", keywords: ["settings", "account", "email", "language", "password"] },
  { id: "analytics", label: "Analytics", keywords: ["analytics", "stats", "performance", "progress", "chart"] },
  { id: "history", label: "Interview History", keywords: ["history", "past", "sessions", "interviews"] },
  { id: "practice", label: "Practice", keywords: ["practice", "start", "interview", "topic", "difficulty"] },
  { id: "roadmap", label: "Roadmap", keywords: ["roadmap", "learning", "path", "plan", "guide"] },
  { id: "dashboard", label: "Dashboard", keywords: ["dashboard", "home", "overview", "summary"] },
];
export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    router.replace(`/dashboard?tab=${tab}`, { scroll: false });
  };

  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  const [dark, setDark] = useState(false);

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

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    if (saved === "true") setSidebarCollapsed(true);
  }, []);

  // Detect mobile screen and auto-close sidebar
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setMobileSidebarOpen(false);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem("sidebarCollapsed", next ? "true" : "false");
      return next;
    });
  };

  const handleMobileNavClick = (tabId: string) => {
    setMobileSidebarOpen(false);
    handleTabChange(tabId);
  };

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/categories`);
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch {} finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState<PastSession[]>([]);

  // ── Pagination state ───────────────────────────────────────────────────────
  const [historyPage, setHistoryPage] = useState(1);

  const [prepSuggestion, setPrepSuggestion] = useState<PrepSuggestion | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [useResume, setUseResume] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<{id:string;type:string;title:string;desc:string;time:string;read:boolean}[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [userData, setUserData] = useState<{ name: string; email: string; createdAt?: string } | null>(null);
const [profileName, setProfileName] = useState("");
const [profileEmail, setProfileEmail] = useState("");
const [profileSaving, setProfileSaving] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);

  // ── Global search state ──
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchResults, setGlobalSearchResults] = useState<{
    sessions: PastSession[];
    tickets: { id: string; subject: string; status: string; createdAt: string }[];
    categories: CategoryItem[];
    nav: { id: string; label: string; keywords: string[] }[];
  }>({ sessions: [], tickets: [], categories: [], nav: [] });
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const globalSearchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setGlobalSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setUserProfileOpen(false);
      }
      if (analyticsRangeRef.current && !analyticsRangeRef.current.contains(e.target as Node)) {
        setAnalyticsRangeOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const fetchNotifications = async (markRead = false) => {
    setNotifLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        if (markRead) {
          localStorage.setItem("lastSeenNotif", new Date().toISOString());
          setUnreadCount(0);
        } else {
          const lastSeen = localStorage.getItem("lastSeenNotif");
          const newCount = lastSeen
            ? data.filter((n: any) => new Date(n.time) > new Date(lastSeen)).length
            : data.length;
          setUnreadCount(newCount);
        }
      }
    } catch {} finally { setNotifLoading(false); }
  };

  useEffect(() => {
    fetchNotifications(false);
  }, []);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          console.log("🔍 Profile API response:", data); // ← ADD THIS
          const name = data.name || data.username || data.fullName || data.email?.split("@")[0] || "User";
          const email = data.email || data.emailAddress || "";
          setUserData({ name, email, createdAt: data.createdAt || data.created_at });
          setProfileName(name);
          setProfileEmail(email);
        }
      } catch (e) {
        console.error("fetchUser error:", e);
      }
    };
    fetchUser();
  }, []);

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [settings, setSettings_] = useState({ emailNotifs: true, sessionReminders: false, language: "English" });

  const [settingsTab, setSettingsTab] = useState<"profile" | "general" | "email" | "language" | "support" | "tickets">("profile");

  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [emailErrors, setEmailErrors] = useState<Record<string, string>>({});
  const [emailLoading, setEmailLoading] = useState(false);

  const { lang: currentLang, setLang: setContextLang, t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [languageLoading, setLanguageLoading] = useState(false);

  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketCategory, setTicketCategory] = useState("bug");
  const [ticketErrors, setTicketErrors] = useState<Record<string, string>>({});
  const [ticketLoading, setTicketLoading] = useState(false);
  const [tickets, setTickets] = useState<{ id: string; subject: string; message: string; category: string; status: string; createdAt: string; replies: { id: string; message: string; createdAt: string }[] }[]>([]);
  const [liveChatOpen, setLiveChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [roadmapTopic, setRoadmapTopic] = useState("");
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState("");
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);
  const [roadmapCompleted, setRoadmapCompleted] = useState<Set<string>>(new Set());
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);
  const [roadmapHistory, setRoadmapHistory] = useState<{ id: string; topic: string; createdAt: string; data: RoadmapData; completed: string[] }[]>([]);
  const [roadmapHistoryLoading, setRoadmapHistoryLoading] = useState(true);
  const roadmapSyncTimer = useState<ReturnType<typeof setTimeout> | null>(null);

  const ROADMAP_SUGGESTIONS = ["Node.js", "React", "System Design", "Python", "DevOps"];

  useEffect(() => {
    const fetchRoadmaps = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/roadmaps`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setRoadmapHistory(data);
        }
      } catch {} finally { setRoadmapHistoryLoading(false); }
    };
    fetchRoadmaps();
  }, []);

  const generateRoadmap = async (topicInput?: string) => {
    const topic = (topicInput ?? roadmapTopic).trim();
    if (!topic) { setRoadmapError("Enter a topic to generate a roadmap."); return; }
    setRoadmapError("");
    setRoadmapLoading(true);
    setRoadmapData(null);
    setActiveRoadmapId(null);
    try {
      const prompt = `You are a learning-path planner. Build a study roadmap for the topic: "${topic}".
Return ONLY valid JSON (no markdown, no commentary, no code fences) matching exactly this shape:
{
  "topic": string,
  "summary": string (1-2 sentences on what mastering this topic enables),
  "nodes": [
    {
      "id": string (short slug, unique),
      "title": string (max 4 words),
      "description": string (max 10 words, what to learn/do here),
      "level": "beginner" | "intermediate" | "advanced",
      "isCore": boolean,
      "children": [ /* same node shape */ ]
    }
  ]
}
This represents a roadmap with a MAIN PATH (a straight vertical spine of the essential topics to learn in order) plus OPTIONAL BRANCHES (related/supporting topics that hang off a main-path topic but aren't required to move forward).
Rules:
- "nodes" is the spine: 4-7 root-level nodes with isCore=true, in the exact order they should be learned. Each spine node's "children" array should contain ONLY further spine nodes (isCore=true) that come immediately after it, OR branch nodes (isCore=false) that are optional/supporting topics for that step. Mix both if relevant: list isCore=true children first, then isCore=false ones.
- A spine node should have at most 1 spine child (the next step) — this is a path, not a wide tree. It can have 0-3 branch children (isCore=false).
- Branch nodes (isCore=false) should NOT have spine children. They may have 0-2 of their own branch children for slightly deeper optional detail.
- Keep titles under 4 words and descriptions under 10 words — they must fit in a small card.
- Order levels logically: beginner -> intermediate -> advanced as the spine progresses.
- Output raw JSON only, starting with { and ending with }.`;

      const res = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.2",
          prompt,
          stream: false,
          format: "json",
        }),
      });

      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`Ollama returned 404 — model "llama3.2" not found. Run "ollama pull llama3.2" or update the model name in code.`);
        }
        throw new Error(`Ollama request failed (${res.status}). Is Ollama running on localhost:11434?`);
      }
      const ollamaData = await res.json();
      const raw: string = ollamaData.response ?? "";

      const jsonStart = raw.indexOf("{");
      const jsonEnd = raw.lastIndexOf("}");
      if (jsonStart === -1 || jsonEnd === -1) throw new Error("Model did not return JSON. Try again.");
      const parsed: RoadmapData = JSON.parse(raw.slice(jsonStart, jsonEnd + 1));

      if (!parsed.nodes || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
        throw new Error("Roadmap came back empty. Try rephrasing the topic.");
      }

      setRoadmapData(parsed);
      setRoadmapCompleted(new Set());

      try {
        const token = localStorage.getItem("token");
        const saveRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/roadmaps`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ topic: parsed.topic, data: parsed, completed: [] }),
        });
        if (saveRes.ok) {
          const saved = await saveRes.json();
          setActiveRoadmapId(saved.id);
          setRoadmapHistory(prev => [saved, ...prev]);
        }
      } catch {}

    } catch (err: any) {
      setRoadmapError(err.message || "Couldn't generate a roadmap. Try again.");
    } finally {
      setRoadmapLoading(false);
    }
  };

  const toggleRoadmapNodeComplete = (id: string) => {
    setRoadmapCompleted(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);

      if (activeRoadmapId) {
        if (roadmapSyncTimer[0]) clearTimeout(roadmapSyncTimer[0]);
        roadmapSyncTimer[0] = setTimeout(async () => {
          try {
            const token = localStorage.getItem("token");
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/roadmaps/${activeRoadmapId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ completed: Array.from(next) }),
            });
            setRoadmapHistory(ph => ph.map(h => h.id === activeRoadmapId ? { ...h, completed: Array.from(next) } : h));
          } catch {}
        }, 800);
      }

      return next;
    });
  };

  const loadRoadmapFromHistory = (entry: typeof roadmapHistory[0]) => {
    setRoadmapData(entry.data);
    setRoadmapCompleted(new Set(entry.completed));
    setActiveRoadmapId(entry.id);
    setRoadmapTopic(entry.topic);
    setRoadmapError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteRoadmapFromHistory = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/roadmaps/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoadmapHistory(prev => prev.filter(h => h.id !== id));
      if (activeRoadmapId === id) {
        setRoadmapData(null);
        setRoadmapCompleted(new Set());
        setActiveRoadmapId(null);
      }
    } catch {}
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/tickets`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } catch {}
    };
    if (settingsTab === "tickets") fetchTickets();
  }, [settingsTab]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/sessions`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (res.ok) setHistory(data);
      } catch {} finally { setHistoryLoading(false); }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    if (history.length === 0 || historyLoading) return;

    const computePrepSuggestion = async () => {
      setPrepLoading(true);
      try {
        const scoredByTopic: Record<string, { totalScore: number; count: number }> = {};
        history.forEach(h => {
          if (h.score !== null && h.score !== undefined) {
            if (!scoredByTopic[h.category]) scoredByTopic[h.category] = { totalScore: 0, count: 0 };
            scoredByTopic[h.category].totalScore += h.score;
            scoredByTopic[h.category].count += 1;
          }
        });

        let weakestTopic = "";
        let lowestAvg = 11;
        Object.entries(scoredByTopic).forEach(([topic, data]) => {
          const avg = data.totalScore / data.count;
          if (avg < lowestAvg && data.count >= 1) {
            lowestAvg = avg;
            weakestTopic = topic;
          }
        });

        if (!weakestTopic) {
          setPrepSuggestion(null);
          return;
        }

        const topicSessions = history
          .filter(h => h.category === weakestTopic && h.score !== null)
          .sort((a, b) => (a.score ?? 0) - (b.score ?? 0));

        if (topicSessions.length === 0) return;

        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/sessions/${topicSessions[0].id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) return;
        const sessionDetail = await res.json();

        const questions = sessionDetail.questions || [];
        const lowScored = questions.filter((q: any) => q.score !== null && q.score !== undefined && q.score < 6);
        const totalScored = questions.filter((q: any) => q.score !== null && q.score !== undefined);

        if (lowScored.length === 0) return;

        const worstQ = lowScored[0];

        let weaknessName = weakestTopic;
        let feedbackParsed: any = null;
        try {
          if (worstQ.feedback) feedbackParsed = JSON.parse(worstQ.feedback);
        } catch {}

        if (feedbackParsed?.improvements?.length) {
          const tip = feedbackParsed.improvements[0] || "";
          const match = tip.match(/(?:about|on|with|in|for|understand|learn|study|focus on)\s+([^.,!?]+)/i);
          if (match) weaknessName = match[1].trim();
          else weaknessName = tip.split(" ").slice(0, 4).join(" ");
        }

        const suggestedDifficulty = topicSessions[0].difficulty || "medium";

        const missedCount = lowScored.length;
        const totalQuestions = totalScored.length;

        setPrepSuggestion({
          topic: weakestTopic,
          weakness: weaknessName,
          missedCount,
          totalCount: totalQuestions,
          difficulty: suggestedDifficulty,
          subtopicLabel: weaknessName.length > 20 ? weaknessName.slice(0, 20) + "..." : weaknessName,
          subtopicQuestions: Math.max(totalQuestions * 2, 8),
          subtopicMinutes: Math.max(totalQuestions * 4, 15),
        });
      } catch {} finally {
        setPrepLoading(false);
      }
    };

    computePrepSuggestion();
  }, [history, historyLoading]);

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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/sessions`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, difficulty, useResume }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      router.push(`/session/${data.sessionId}`);
    } catch (err: any) { setStartError(err.message); } finally { setStarting(false); }
  };

  const handleSubmitTicket = async () => {
    const errors: Record<string, string> = {};

    if (!ticketSubject.trim()) {
      errors.subject = "Subject is required.";
    } else if (ticketSubject.trim().length < 5) {
      errors.subject = "Subject must be at least 5 characters.";
    } else if (ticketSubject.trim().length > 100) {
      errors.subject = "Subject must be under 100 characters.";
    }

    if (!ticketMessage.trim()) {
      errors.message = "Message is required.";
    } else if (ticketMessage.trim().length < 10) {
      errors.message = "✗ Message must be greater than 10 characters.";
    } else if (ticketMessage.trim().length > 1000) {
      errors.message = "Message must be under 1000 characters.";
    }

    setTicketErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setTicketLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          subject: ticketSubject,
          message: ticketMessage,
          category: ticketCategory,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create ticket");
      }
      const newTicket = await res.json();
      setTickets(prev => [newTicket, ...prev]);
      setTicketSubject("");
      setTicketMessage("");
      setTicketCategory("bug");
      setToast({ message: "Ticket created successfully!", type: "success" });
    } catch (err: any) {
      setToast({ message: err.message || "Failed to create ticket", type: "error" });
    } finally {
      setTicketLoading(false);
    }
  };

  const handleSendChatMessage = async () => {
    const msg = chatInput.trim();
    if (!msg) return;
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", text: msg }]);
    setChatLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: msg, context: "support" }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages(prev => [...prev, { role: "bot", text: data.response || data.reply || "Thank you for your message. Our support team will get back to you shortly." }]);
      } else {
        setChatMessages(prev => [...prev, { role: "bot", text: "Thank you for your message. Our support team will get back to you shortly." }]);
      }
    } catch {
      setChatMessages(prev => [...prev, { role: "bot", text: "Thank you for your message. Our support team will get back to you shortly." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const filteredHistory = history.filter(h =>
    h.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.difficulty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Pagination derived values ──────────────────────────────────────────────
  const totalHistoryPages = Math.max(1, Math.ceil(filteredHistory.length / HISTORY_PAGE_SIZE));
  const paginatedHistory = filteredHistory.slice(
    (historyPage - 1) * HISTORY_PAGE_SIZE,
    historyPage * HISTORY_PAGE_SIZE
  );

  // Reset to page 1 whenever the search query changes
  useEffect(() => {
    setHistoryPage(1);
  }, [searchQuery]);

  const categoryStats = categories.map((cat, idx) => {
    const sessions = scored.filter(h => h.category === cat.name);
    const avg = sessions.length ? Math.round(sessions.reduce((s, h) => s + (h.score || 0), 0) / sessions.length * 10) : 0;
    const colors = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
    const Icon = resolveIcon(cat.icon);
    return { ...cat, icon: Icon, sessions: sessions.length, avg, color: colors.color, bg: colors.bg };
  }).filter(c => c.sessions > 0).sort((a, b) => b.sessions - a.sessions);

  const analyticsRangeRef = useRef<HTMLDivElement>(null);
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

  const techCategories = ["React", "Node.js", "JavaScript", "TypeScript", "Python", "DevOps", "Databases"];
  const techScores = categoryStats.filter(c => techCategories.includes(c.name));
  const techAvg = techScores.length ? Math.round(techScores.reduce((s, c) => s + c.avg, 0) / techScores.length) : avgScore;
  const commCat = categoryStats.find(c => c.name === "HR");
  const commAvg = commCat ? commCat.avg : avgScore;
  const sdCat = categoryStats.find(c => c.name === "System Design");
  const sdAvg = sdCat ? sdCat.avg : avgScore;
  const psAvg = avgScore;

  const skillsData = [
    { name: "Problem Solving", pct: Math.min(psAvg, 100), color: "#6366f1" },
    { name: "Technical Knowledge", pct: Math.min(techAvg, 100), color: "#22c55e" },
    { name: "Communication", pct: Math.min(commAvg, 100), color: "#3b82f6" },
    { name: "System Design", pct: Math.min(sdAvg, 100), color: "#f59e0b" },
  ];

  const NAV = [
    { id: "dashboard", label: t("nav.dashboard"), icon: LayoutGrid },
    { id: "practice", label: t("nav.practice"), icon: Mic },
    { id: "roadmap", label: t("nav.roadmap"), icon: MapIcon },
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

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Map categories to include resolved Lucide icon component and color
  const displayCategories = categories.map((cat, idx) => {
    const Icon = resolveIcon(cat.icon);
    const colors = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
    return { ...cat, icon: Icon, ...colors };
  });

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen bg-[#f5f5fb] font-sans dark:bg-[#0f0f1a]">
        {/* Desktop sidebar - hidden on mobile */}
        <aside
          className={`sidebar-desktop fixed z-20 flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#13131f] ${
            sidebarCollapsed ? "w-[72px]" : "w-[230px]"
          }`}
        >
          <div className="relative border-b border-slate-200 px-5 pb-4 pt-[22px] dark:border-slate-800">
            <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : ""}`}>
              <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
                <MessageSquare size={18} className="text-white" />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <p className="text-[16px] font-extrabold leading-tight text-slate-900 dark:text-white">InterviewAI</p>
                  <p className="text-[9px] font-bold tracking-widest text-indigo-500">PRACTICE PLATFORM</p>
                </div>
              )}
            </div>
            <button
              onClick={toggleSidebar}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`absolute flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-[#1a1a2e] dark:text-slate-500 dark:hover:bg-[#22223a] dark:hover:text-white ${
                sidebarCollapsed ? "-right-3 top-[26px]" : "-right-3 top-[26px]"
              }`}
            >
              {sidebarCollapsed ? <ChevronsRight size={13} /> : <ChevronsLeft size={13} />}
            </button>
          </div>

          <div className="px-3.5 pb-2 pt-3.5">
            <button
              onClick={() => router.push("/resume")}
              title="Upload Resume"
              className={`flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-sm font-semibold text-white shadow-lg shadow-indigo-500/35 ${
                sidebarCollapsed ? "px-3 py-3" : "px-3 py-3"
              }`}
            >
              <Upload size={15} />{!sidebarCollapsed && "Upload Resume"}
            </button>
          </div>

          <nav className="flex-1 px-2.5 pt-1.5">
            {NAV.map(item => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`mb-0.5 flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors ${
                    sidebarCollapsed ? "justify-center" : ""
                  } ${
                    active
                      ? "bg-indigo-50 font-semibold text-indigo-500 dark:bg-indigo-500/10"
                      : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                  }`}
                >
                  <Icon size={16} />{!sidebarCollapsed && item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
            <button
              onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
              title={sidebarCollapsed ? "Sign out" : undefined}
              className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <LogOut size={15} />{!sidebarCollapsed && "Sign out"}
            </button>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        <div
          className={`sidebar-overlay ${mobileSidebarOpen ? "open" : ""}`}
          onClick={() => setMobileSidebarOpen(false)}
        />

        {/* Mobile sidebar drawer */}
        <aside className={`sidebar-mobile flex flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#13131f] ${mobileSidebarOpen ? "open" : ""}`}>
          {/* Mobile sidebar header */}
          <div className="relative flex items-center border-b border-slate-200 px-5 pb-4 pt-[22px] dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30">
                <MessageSquare size={18} className="text-white" />
              </div>
              <div>
                <p className="text-[16px] font-extrabold leading-tight text-slate-900 dark:text-white">InterviewAI</p>
                <p className="text-[9px] font-bold tracking-widest text-indigo-500">PRACTICE PLATFORM</p>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute -right-3 top-[26px] flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-[#1a1a2e] dark:text-slate-500 dark:hover:bg-[#22223a] dark:hover:text-white"
            >
              <X size={13} />
            </button>
          </div>

          {/* Upload Resume */}
          <div className="px-3.5 pb-2 pt-3.5">
            <button
              onClick={() => { router.push("/resume"); setMobileSidebarOpen(false); }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/35"
            >
              <Upload size={15} />Upload Resume
            </button>
          </div>

          {/* Mobile navigation */}
          <nav className="flex-1 overflow-y-auto px-2.5 pt-1.5">
            {NAV.map(item => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMobileNavClick(item.id)}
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

          {/* Sign out */}
          <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
            <button
              onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
              className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
            >
              <LogOut size={15} />Sign out
            </button>
          </div>
        </aside>

        <main className={`flex flex-1 flex-col transition-all duration-200 ${isMobile ? "ml-0" : sidebarCollapsed ? "ml-[72px]" : "ml-[230px]"}`}>
          <header className="sticky top-0 z-10 flex h-[60px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
            {/* Hamburger menu - visible only on mobile */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="sidebar-mobile-toggle mr-2 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"
            >
              <Menu size={16} />
            </button>
            <div className="flex max-w-[800px] flex-1 items-center gap-2.5">
                  <div ref={searchContainerRef} className="relative flex-1">
                <div className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-700 dark:bg-[#22223a]">
                  <Search size={15} className="text-slate-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => {
                      const next = e.target.value;
                      setSearchQuery(next);

                      if (globalSearchTimer.current) clearTimeout(globalSearchTimer.current);
                      globalSearchTimer.current = setTimeout(() => {
                        const query = next.toLowerCase().trim();
                        if (!query) {
                          setGlobalSearchOpen(false);
                          setGlobalSearchResults({ sessions: [], tickets: [], categories: [], nav: [] });
                          return;
                        }

                        setGlobalSearchOpen(true);
                        const sessionResults = history.filter((h) =>
                          h.category.toLowerCase().includes(query) || h.difficulty.toLowerCase().includes(query)
                        );
                        const catResults = categories.filter((c) => c.name.toLowerCase().includes(query));
                        const ticketResults = tickets.filter((t) =>
                          t.subject.toLowerCase().includes(query) || t.message.toLowerCase().includes(query)
                        );
                        const navResults = NAV_SECTIONS.filter((s) =>
                          s.label.toLowerCase().includes(query) || s.keywords.some((k) => k.includes(query))
                        );

                        setGlobalSearchResults({
                          sessions: sessionResults.slice(0, 5),
                          tickets: ticketResults.slice(0, 5),
                          categories: catResults.slice(0, 5),
                          nav: navResults,
                        });
                      }, 300);
                    }}
                    onFocus={() => {
                      if (searchQuery.trim()) setGlobalSearchOpen(true);
                    }}
                    placeholder="Search interviews, topics, tickets..."
                    className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                  />
                  <button
  onClick={() => {
    setSearchQuery("");
    setGlobalSearchOpen(false);
    setGlobalSearchResults({ sessions: [], tickets: [], categories: [], nav: [] });
  }}
  className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
>
  <X size={15} />
</button>
                </div>
                {globalSearchOpen && (
                  <div className="absolute left-0 top-full mt-2 w-full rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1a1a2e] z-50 max-h-80 overflow-y-auto">
                    {(() => {
                      const total = (globalSearchResults.sessions?.length ?? 0) + (globalSearchResults.tickets?.length ?? 0) + (globalSearchResults.categories?.length ?? 0) + (globalSearchResults.nav?.length ?? 0);
                      if (total === 0) return <div className="p-4 text-center text-sm text-slate-400">No results found for "{searchQuery}"</div>;
                      return (
                        <>
                          {globalSearchResults.sessions.length > 0 && (
                            <div>
                              <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-[#22223a]">Interviews</div>
                              {globalSearchResults.sessions.map(s => (
                                <div key={s.id} onClick={() => { setSearchQuery(s.category); setGlobalSearchOpen(false); handleTabChange("history"); }}
                                  className="px-4 py-2.5 flex items-center gap-3 cursor-pointer text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a] border-b border-slate-100 dark:border-slate-800">
                                  <ClipboardList size={16} />
                                  <div className="flex-1 min-w-0">
                                    <span className="font-medium">{s.category}</span>
                                    <span className="ml-2 text-xs text-slate-400">{s.difficulty} · {s.score ? `${s.score}/10` : "—"}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {globalSearchResults.tickets.length > 0 && (
                            <div>
                              <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-[#22223a]">Tickets</div>
                              {globalSearchResults.tickets.map(t => (
                                <div key={t.id} onClick={() => { setSearchQuery(t.subject); setGlobalSearchOpen(false); handleTabChange("settings"); }}
                                  className="px-4 py-2.5 flex items-center gap-3 cursor-pointer text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a] border-b border-slate-100 dark:border-slate-800">
                                  <span>🎫</span>
                                  <div className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                                    <span className="font-medium">{t.subject}</span>
                                    <span className="ml-2 text-xs text-slate-400">{t.status}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {globalSearchResults.categories.length > 0 && (
                            <div>
                              <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-[#22223a]">Topics</div>
                              {globalSearchResults.categories.map(c => (
                                <div key={c.id} onClick={() => { setSearchQuery(c.name); setGlobalSearchOpen(false); handleTabChange("practice"); }}
                                  className="px-4 py-2.5 flex items-center gap-3 cursor-pointer text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a] border-b border-slate-100 dark:border-slate-800">
                                  <span>🗂️</span>
                                  <span className="font-medium">{c.name}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {(globalSearchResults.nav?.length ?? 0) > 0 && (

                            <div>
                              <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-[#22223a]">
                                Pages
                              </div>
                              {(globalSearchResults.nav ?? []).map(item => (
                                <div
                                  key={item.id}
                                  onClick={() => { setGlobalSearchOpen(false); setSearchQuery(""); handleTabChange(item.id); }}
                                  className="px-4 py-2.5 flex items-center gap-3 cursor-pointer text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a] border-b border-slate-100 dark:border-slate-800"
                                >
                                  <span>
                                    {item.id === "feedback" ? "🤖" :
                                     item.id === "settings" ? "⚙️" :
                                     item.id === "analytics" ? <BarChart3 size={16} /> :
                                     item.id === "history" ? "🕒" :
                                     item.id === "practice" ? "🎤" :
                                     item.id === "roadmap" ? "🗺️" : "🏠"}
                                  </span>
                                  <span className="font-medium">{item.label}</span>
                                  <span className="ml-auto text-xs text-slate-400">Go to page →</span>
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
            </div>
            <div className="flex items-center gap-2.5">
              <button onClick={toggleDark} className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]">
                {dark ? <Sun size={15} className="text-amber-500" /> : <Moon size={15} className="text-slate-500" />}
              </button>

              {/* ── Notification Bell ── */}
              <div ref={notifRef} className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
                >
                  <Bell size={15} className="text-slate-500 dark:text-slate-400" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1a1a2e] z-50 overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-[#22223a]">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
                        )}
                      </div>
                      <button
                        onClick={() => fetchNotifications(true)}
                        className="text-xs font-semibold text-indigo-500 hover:text-indigo-700 dark:text-indigo-400"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifLoading ? (
                        [1,2,3].map(i => (
                          <div key={i} className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                            <div className="mb-1 h-3 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                            <div className="h-2 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                          </div>
                        ))
                      ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-slate-400">
                          <Bell size={24} className="mb-2" />
                          <p className="text-sm font-medium">No notifications yet</p>
                        </div>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => { setNotifOpen(false); handleTabChange("settings"); }}
                            className={`flex cursor-pointer items-start gap-3 border-b border-slate-100 px-4 py-3 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-[#22223a] ${
                              !n.read ? "bg-indigo-50/50 dark:bg-indigo-500/5" : ""
                            }`}
                          >
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                              n.type === "new_session" ? "bg-green-50 text-green-500" :
                              n.type === "feedback" ? "bg-amber-50 text-amber-500" :
                              "bg-indigo-50 text-indigo-500"
                            } dark:bg-opacity-20`}>
                              <Bell size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{n.title}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{n.desc}</p>
                            </div>
                            <span className="flex-shrink-0 text-[10px] text-slate-400">{n.time}</span>
                          </div>
                        ))
                      )}
                    </div>
                    {notifications.length > 10 && (
                      <div className="border-t border-slate-200 px-4 py-2.5 text-center dark:border-slate-800">
                        <button onClick={() => { setNotifOpen(false); handleTabChange("settings"); }} className="text-xs font-semibold text-indigo-500 hover:text-indigo-700 dark:text-indigo-400">
                          View all notifications
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── User Profile ── */}
              <div ref={profileRef} className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setUserProfileOpen(!userProfileOpen); }}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#22223a] dark:hover:bg-slate-700"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-bold text-white">
                    {userData?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="text-[12px] font-bold leading-tight text-slate-900 dark:text-white">{userData?.name || "User"}</p>
                    <p className="text-[9px] leading-tight text-slate-400">User</p>
                  </div>
                  <ChevronDown size={14} className={`hidden text-slate-400 transition-transform sm:block ${userProfileOpen ? "rotate-180" : ""}`} />
                </button>

                {userProfileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1a1a2e] z-50 overflow-hidden">
                    <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{userData?.name || "User"}</p>
                      <p className="text-xs text-slate-400">{userData?.email || ""}</p>
                    </div>
                    <div>
  <button onClick={() => { setUserProfileOpen(false); handleTabChange("settings"); setSettingsTab("profile"); }}
    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a]">
    <User size={14} /> Profile
  </button>
  <button onClick={() => { setUserProfileOpen(false); handleTabChange("settings"); setSettingsTab("general"); }}
    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#22223a]">
    <Settings size={14} /> Settings
  </button>
</div>
                    <div className="border-t border-slate-200 dark:border-slate-800">
                      <button
                        onClick={() => { localStorage.removeItem("token"); router.push("/login"); }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <LogOut size={14} /> Sign out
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
                <div>
                  {/* Hero / Welcome */}
                  <div className="mb-5 rounded-[20px] bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white shadow-xl">
                    <div className="mb-1 flex items-center gap-2">
                      <Sparkles size={18} />
                      <span className="text-xs font-semibold uppercase tracking-wider opacity-80">AI Interview Platform</span>
                    </div>
                    <h1 className="mb-1 text-[22px] font-extrabold">Welcome back!</h1>
                    <p className="mb-4 text-sm text-indigo-100">Continue your interview practice journey.</p>
                    <div className="flex items-center gap-3">
                      <button onClick={() => handleTabChange("practice")} className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-600 shadow-lg transition-all hover:-translate-y-0.5">
                        Start Practice →
                      </button>
                      <button onClick={() => handleTabChange("history")} className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/10">
                        View History
                      </button>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: "Total Sessions", value: totalInterviews, icon: FileText, color: "#6366f1", bg: "#eef2ff" },
                      { label: "Avg Score", value: `${avgScore}%`, icon: Zap, color: "#22c55e", bg: "#dcfce7" },
                      { label: "Completed", value: completedSessions, icon: CheckCircle, color: "#3b82f6", bg: "#dbeafe" },
                      { label: "Best Topic", value: bestTopic, icon: Trophy, color: "#f59e0b", bg: "#fef9c3" },
                    ].map((card, i) => {
                      const Icon = card.icon;
                      return (
                        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#1a1a2e]">
                          <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-[9px]" style={{ background: card.bg }}><Icon size={17} color={card.color} /></div>
                          <p className="mb-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                          <p className="text-lg font-extrabold text-slate-900 dark:text-white">{historyLoading ? "—" : card.value}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Skills Breakdown */}
                  <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Skills Breakdown</h2>
                      <BarChart3 size={16} className="text-indigo-500" />
                    </div>
                    {historyLoading ? (
                      <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} h={14} />)}</div>
                    ) : (
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
                        {skillsData.map((skill, i) => (
                          <div key={i}>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-300">{skill.name}</span>
                              <span className="text-[13px] font-bold" style={{ color: skill.color }}>{skill.pct}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${skill.pct}%`, background: skill.color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Prep Suggestion */}
                  {prepSuggestion && !prepLoading && (
                    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
                      <div className="mb-3 flex items-center gap-2">
                        <Target size={16} className="text-amber-500" />
                        <p className="text-[15px] font-bold text-amber-800 dark:text-amber-300">Focus Area: {prepSuggestion.topic}</p>
                      </div>
                      <p className="mb-3 text-[13px] leading-relaxed text-amber-700 dark:text-amber-200">
                        You missed <strong>{prepSuggestion.missedCount}/{prepSuggestion.totalCount}</strong> questions on <strong>{prepSuggestion.weakness}</strong>.
                        Try a focused practice session to improve.
                      </p>
                      <button
                        onClick={() => { setCategory(prepSuggestion.topic); setDifficulty(prepSuggestion.difficulty); handleTabChange("practice"); }}
                        className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/30 transition-all hover:-translate-y-0.5"
                      >
                        Practice {prepSuggestion.topic} →
                      </button>
                    </div>
                  )}

                  {/* AI Insight */}
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                    <div className="mb-2 flex items-center gap-2"><Sparkles size={15} className="text-indigo-500" /><p className="text-[13px] font-bold text-indigo-700 dark:text-indigo-300">AI Insight</p></div>
                    <p className="text-[12px] leading-relaxed text-indigo-600 dark:text-indigo-300">{aiInsight}</p>
                  </div>
                </div>

                <div>
                  {/* Recent Activity */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Recent Activity</h2>
                      <HistoryIcon size={16} className="text-slate-400" />
                    </div>
                    {historyLoading ? (
                      <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} h={14} />)}</div>
                    ) : recentActivities.length === 0 ? (
                      <div className="py-7 text-center">
                        <p className="mb-2 text-3xl">📝</p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">No activity yet</p>
                        <p className="mb-4 text-xs text-slate-400">Start a practice session to see your activity here.</p>
                        <button onClick={() => handleTabChange("practice")} className="rounded-[10px] bg-indigo-500 px-4 py-2 text-xs font-semibold text-white">Start Practice</button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {recentActivities.map((act, i) => {
                          const Icon = act.icon;
                          return (
                            <div key={i} className="flex items-start gap-3">
                              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: act.iconBg }}>
                                <Icon size={15} color={act.iconColor} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{act.title}</p>
                                <p className="text-[11px] text-slate-400">{act.desc}</p>
                              </div>
                              <span className="flex-shrink-0 text-[11px] text-slate-400">{act.time}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Weekly Goal */}
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-3 flex items-center gap-2 text-[13px] font-bold text-slate-900 dark:text-white"><Target size={15} className="text-rose-500" /> Weekly Goal</p>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-slate-500">Sessions this week</span>
                      <span className="font-bold text-slate-900 dark:text-white">{sessionsThisWeek} / {practiceGoal}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                      <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-purple-500" style={{ width: `${Math.min((sessionsThisWeek / practiceGoal) * 100, 100)}%` }} />
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {sessionsThisWeek >= practiceGoal ? "🎉 Goal reached! Great work this week." : `${practiceGoal - sessionsThisWeek} more sessions to reach your weekly goal.`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PRACTICE TAB */}
            {activeTab === "practice" && (
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_320px]">
                <div>
                  <div className="mb-6">
                    <h1 className="mb-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">Start a Practice Session</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Choose a topic and difficulty to begin your AI interview.</p>
                  </div>

                  <div className="rounded-[20px] border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-7">
                      <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Choose a Topic</p>
                      {categoriesLoading ? (
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
                          {[1,2,3,4,5,6].map(i => <Skeleton key={i} h={72} r={14} />)}
                        </div>
                      ) : (
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
                        {displayCategories.map(cat => {
                          const Icon = cat.icon;
                          const selected = category === cat.name;
                          return (
                            <button
                              key={cat.id}
                              onClick={() => { setCategory(cat.name); setStartError(""); }}
                              className={`flex flex-col items-center gap-2 rounded-[14px] px-2.5 py-4 text-[13px] transition-all ${selected ? "-translate-y-0.5 font-bold shadow-lg" : "border-[1.5px] border-slate-200 bg-slate-50 font-medium text-slate-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400"}`}
                              style={selected ? { border: `2px solid ${cat.color}`, background: cat.bg, color: cat.color, boxShadow: `0 4px 12px ${cat.color}25` } : undefined}
                            >
                              <Icon size={22} />{cat.name}
                            </button>
                          );
                        })}
                      </div>
                      )}
                    </div>

                    <div className="mb-7">
                      <p className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Select Difficulty</p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {DIFFICULTIES.map(d => {
                          const DiffIcon = d.icon;
                          const selected = difficulty === d.name;
                          return (
                            <button
                              key={d.name}
                              onClick={() => { setDifficulty(d.name); setStartError(""); }}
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
                              <span className="inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold" style={{ background: d.badgeBg, color: d.badgeColor }}>{d.badge}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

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
                      <div className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">{startError}</div>
                    )}

                    {category && difficulty && (
                      <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-[13px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                        <ClipboardList size={14} style={{display:"inline",verticalAlign:"middle"}} /> <strong>{category}</strong> · <strong>{difficulty}</strong>{useResume ? " · Resume on" : ""} · 5 questions
                      </div>
                    )}

                    <button onClick={handleStart} disabled={starting}
                      className={`w-full rounded-2xl py-[15px] text-base font-bold text-white transition-all ${starting ? "cursor-not-allowed bg-indigo-300" : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"}`}>
                      {starting ? "Generating questions..." : "Start Interview →"}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="sticky top-[84px] space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-5 text-center text-sm font-bold text-slate-900 dark:text-white">Today's Progress</p>
                      <div className="mb-4 flex justify-center"><CircularProgress pct={historyLoading ? 0 : goalPct} /></div>
                      <p className="mb-4 text-center text-sm font-semibold text-slate-900 dark:text-white">
                        {goalPct >= 100 ? "Goal reached! 🎉" : "Keep it up! You're doing great"}
                      </p>
                      <div>
                        <div className="mb-1.5 flex justify-between">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Practice Goal</span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{historyLoading ? "—" : `${sessionsThisGoal} / ${practiceGoal} sessions`}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700" style={{ width: historyLoading ? "0%" : `${goalPct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><BookOpen size={15} className="text-amber-500" /> Quick Tips</p>
                      <div className="space-y-3">
                        {TIPS.map((tip, i) => (
                          <div key={i} className="flex items-start gap-2.5">
                            <Check size={15} className="mt-0.5 flex-shrink-0 text-green-500" />
                            <p className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>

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

            {/* ROADMAP TAB */}
            {activeTab === "roadmap" && (
              <div>
                <div className="mb-6">
                  <h1 className="mb-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">Learning Roadmap</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Type a topic and get a visual path of what to learn next, generated by your local AI model.</p>
                </div>

                <div className="mb-6 rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex flex-1 items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#22223a]">
                      <MapIcon size={16} className="text-slate-400" />
                      <input value={roadmapTopic} onChange={e => setRoadmapTopic(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !roadmapLoading) generateRoadmap(); }} placeholder="e.g. Node.js, React, System Design..." className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
                    </div>
                    <button onClick={() => generateRoadmap()} disabled={roadmapLoading}
                      className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-bold text-white transition-all ${roadmapLoading ? "cursor-not-allowed bg-indigo-300" : "bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:-translate-y-0.5"}`}>
                      {roadmapLoading ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Sparkles size={16} /> Generate Roadmap</>}
                    </button>
                  </div>

                  {roadmapError && (
                    <div className="mt-3.5 flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"><AlertCircle size={14} /> {roadmapError}</div>
                  )}

                  {!roadmapData && !roadmapLoading && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-400">Try:</span>
                      {ROADMAP_SUGGESTIONS.map(s => (
                        <button key={s} onClick={() => { setRoadmapTopic(s); generateRoadmap(s); }}
                          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-300">{s}</button>
                      ))}
                    </div>
                  )}
                </div>

                {roadmapLoading && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="flex gap-6">{[1, 2, 3].map(i => <Skeleton key={i} w={220} h={110} r={16} />)}</div>
                  </div>
                )}

                {!roadmapData && !roadmapLoading && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <MapIcon size={36} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                    <p className="mb-1 text-base font-bold text-slate-900 dark:text-white">No roadmap yet</p>
                    <p className="text-sm text-slate-400">Enter a topic above to generate a personalized learning path.</p>
                  </div>
                )}

                {roadmapData && !roadmapLoading && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="mb-5 flex items-start justify-between gap-4">
                      <div>
                        <h2 className="mb-1 text-[17px] font-bold text-slate-900 dark:text-white">{roadmapData.topic}</h2>
                        <p className="text-[13px] text-slate-500 dark:text-slate-400">{roadmapData.summary}</p>
                      </div>
                      <button onClick={() => generateRoadmap()} className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-300"><RotateCcw size={13} /> Regenerate</button>
                    </div>

                    <div className="mb-4 flex items-center gap-4">
                      <span className="text-[11px] font-medium text-slate-400">{roadmapCompleted.size} of {countRoadmapNodes(roadmapData.nodes)} steps completed</span>
                      <div className="h-1.5 flex-1 max-w-[200px] rounded-full bg-slate-100 dark:bg-[#22223a]">
                        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500" style={{ width: `${Math.round((roadmapCompleted.size / Math.max(countRoadmapNodes(roadmapData.nodes), 1)) * 100)}%` }} />
                      </div>
                    </div>

                    <RoadmapTree data={roadmapData} completed={roadmapCompleted} onToggleComplete={toggleRoadmapNodeComplete} />
                    <p className="mt-4 text-[11px] text-slate-400">Click a step to mark it complete and unlock what comes next.</p>
                  </div>
                )}

                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Past Roadmaps</h2>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-500 dark:bg-indigo-500/10">{roadmapHistory.length} saved</span>
                  </div>

                  {roadmapHistoryLoading ? (
                    <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} h={56} r={12} />)}</div>
                  ) : roadmapHistory.length === 0 ? (
                    <div className="py-7 text-center">
                      <MapIcon size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                      <p className="text-[13px] text-slate-400">No roadmaps saved yet — generate one above to get started.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {roadmapHistory.map(entry => {
                        const total = countRoadmapNodes(entry.data.nodes);
                        const done = entry.completed.length;
                        const pct = total ? Math.round((done / total) * 100) : 0;
                        const isActive = activeRoadmapId === entry.id;
                        return (
                          <div key={entry.id} className={`flex items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 transition-all ${
                            isActive ? "border-indigo-300 bg-indigo-50 dark:border-indigo-500/40 dark:bg-indigo-500/10" : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-[#22223a] dark:hover:border-slate-600"}`}>
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: isActive ? "#e0e7ff" : "#f1f5f9" }}>
                              <MapIcon size={16} color={isActive ? "#6366f1" : "#94a3b8"} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex items-center gap-2">
                                <p className="truncate text-[13px] font-bold text-slate-900 dark:text-white">{entry.topic}</p>
                                {isActive && <span className="flex-shrink-0 rounded-full bg-indigo-500 px-2 py-0.5 text-[9px] font-bold text-white">ACTIVE</span>}
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="h-1 w-[80px] flex-shrink-0 rounded-full bg-slate-200 dark:bg-slate-700">
                                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="text-[11px] text-slate-400">{done}/{total} steps</span>
                                <span className="text-[11px] text-slate-300 dark:text-slate-600">·</span>
                                <span className="text-[11px] text-slate-400">{new Date(entry.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                              </div>
                            </div>
                            <div className="flex flex-shrink-0 items-center gap-1.5">
                              {!isActive && (
                                <button onClick={() => loadRoadmapFromHistory(entry)} className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[12px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/20">Open</button>
                              )}
                              <button onClick={() => deleteRoadmapFromHistory(entry.id)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" title="Delete roadmap"><X size={13} /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── HISTORY TAB ──────────────────────────────────────────────── */}
            {activeTab === "history" && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">Interview History</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {filteredHistory.length} session{filteredHistory.length !== 1 ? "s" : ""}
                      {searchQuery ? " found" : " total"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-[#1a1a2e]">
                    <Search size={15} className="text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => {
                        if (globalSearchTimer.current) clearTimeout(globalSearchTimer.current);
                        const next = e.target.value;
                        setSearchQuery(next);
                        globalSearchTimer.current = setTimeout(() => {
                          // no-op: we already filter using `searchQuery`, but keep the handler debounced
                          // so other side-effects tied to typing won’t run repeatedly
                        }, 300);
                      }}
                      placeholder="Search by topic..."
                      className="w-[200px] border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    />
                  </div>
                </div>

                {/* Table */}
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
                      {historyLoading
                        ? [1, 2, 3, 4, 5].map(i => (
                            <tr key={i}><td colSpan={7} className="p-4"><Skeleton h={14} /></td></tr>
                          ))
                        : paginatedHistory.length === 0
                        ? (
                            <tr>
                              <td colSpan={7} className="p-12 text-center text-sm text-slate-400">
                                {searchQuery ? "No sessions match your search." : "No sessions found"}
                              </td>
                            </tr>
                          )
                        : paginatedHistory.map(s => {
                            const cat = categories.find(c => c.name === s.category);
                            const Icon = cat ? resolveIcon(cat.icon) : FileText;
                            const diff = DIFFICULTIES.find(d => d.name === s.difficulty);
                            return (
                              <tr
                                key={s.id}
                                onClick={() => router.push(`/session/${s.id}/results`)}
                                className="cursor-pointer border-t border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-[#22223a]"
                              >
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <div className="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-lg" style={{ background: cat?.icon ? "#eef2ff" : "#f3f4f6" }}>
                                      <Icon size={15} color="#6366f1" />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{s.category}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize" style={{ background: diff?.bg, color: diff?.color }}>{s.difficulty}</span>
                                </td>
                                <td className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">{s.questions.length}</td>
                                <td className="px-4 py-3.5">
                                  <span className="text-sm font-bold" style={{ color: getScoreColor(s.score) }}>
                                    {s.score !== null && s.score !== undefined ? `${s.score}/10` : "—"}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize" style={{
                                    background: s.status === "completed" ? "#dcfce7" : "#fef9c3",
                                    color: s.status === "completed" ? "#16a34a" : "#d97706",
                                  }}>{s.status}</span>
                                </td>
                                <td className="px-4 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">
                                  {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                </td>
                                <td className="px-4 py-3.5"><ChevronRight size={16} className="text-slate-400" /></td>
                              </tr>
                            );
                          })
                      }
                    </tbody>
                  </table>

                  {/* ── Pagination controls ─────────────────────────────────── */}
                  {!historyLoading && filteredHistory.length > HISTORY_PAGE_SIZE && (
                    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-800">
                      {/* Left: page info */}
                      <p className="text-[13px] text-slate-500 dark:text-slate-400">
                        Showing{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {(historyPage - 1) * HISTORY_PAGE_SIZE + 1}–{Math.min(historyPage * HISTORY_PAGE_SIZE, filteredHistory.length)}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-slate-900 dark:text-white">{filteredHistory.length}</span>
                      </p>

                      {/* Right: prev / page numbers / next */}
                      <div className="flex items-center gap-1">
                        {/* Prev */}
                        <button
                          onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                          disabled={historyPage === 1}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
                        >
                          <ChevronLeft size={15} />
                        </button>

                        {/* Page number pills */}
                        {Array.from({ length: totalHistoryPages }, (_, i) => i + 1)
                          .filter(page => {
                            // Show first, last, current ± 1, and ellipsis placeholders
                            return (
                              page === 1 ||
                              page === totalHistoryPages ||
                              Math.abs(page - historyPage) <= 1
                            );
                          })
                          .reduce<(number | "…")[]>((acc, page, idx, arr) => {
                            if (idx > 0 && (page as number) - (arr[idx - 1] as number) > 1) {
                              acc.push("…");
                            }
                            acc.push(page);
                            return acc;
                          }, [])
                          .map((item, idx) =>
                            item === "…" ? (
                              <span key={`ellipsis-${idx}`} className="flex h-8 w-8 items-center justify-center text-[13px] text-slate-400">…</span>
                            ) : (
                              <button
                                key={item}
                                onClick={() => setHistoryPage(item as number)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-semibold transition-colors ${
                                  historyPage === item
                                    ? "bg-indigo-500 text-white shadow-sm shadow-indigo-500/30"
                                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
                                }`}
                              >
                                {item}
                              </button>
                            )
                          )}

                        {/* Next */}
                        <button
                          onClick={() => setHistoryPage(p => Math.min(totalHistoryPages, p + 1))}
                          disabled={historyPage === totalHistoryPages}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-400 dark:hover:border-indigo-500/50 dark:hover:text-indigo-400"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    </div>
                  )}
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
                  <div ref={analyticsRangeRef} className="relative">
                    <button onClick={() => setAnalyticsRangeOpen(!analyticsRangeOpen)} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-[#1a1a2e]">
                      <Calendar size={14} className="text-slate-400" />
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{RANGE_OPTIONS.find(o => o.value === analyticsRange)?.label}</span>
                      <ChevronDown size={14} className="text-slate-400" />
                    </button>
                    {analyticsRangeOpen && (
                      <div className="absolute right-0 top-10 z-50 w-40 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1a1a2e]">
                        {RANGE_OPTIONS.map(opt => (
                          <button key={opt.value} onClick={() => { setAnalyticsRange(opt.value); setAnalyticsRangeOpen(false); }}
                            className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors first:rounded-t-xl last:rounded-b-xl ${
                              analyticsRange === opt.value ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400" : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60"}`}>{opt.label}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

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
                        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-[9px]" style={{ background: card.bg }}><Icon size={17} color={card.color} /></div>
                        <p className="mb-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
                        <p className="text-lg font-extrabold text-slate-900 dark:text-white">{historyLoading ? "—" : card.value}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <div className="lg:col-span-2 space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Performance Trend</h2>
                        <TrendingUp size={16} className="text-indigo-500" />
                      </div>
                      {historyLoading ? <Skeleton h={80} /> : trendPoints.length === 0 ? <p className="text-sm text-slate-400">No data yet</p> : <div className="flex justify-center"><LineTrendChart points={trendPoints} /></div>}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Score Distribution</h2>
                      {historyLoading ? <Skeleton h={120} /> : donutTotal <= 1 && !scored.length ? <p className="text-sm text-slate-400">No data yet. Start practising!</p> : (
                        <div className="flex items-center gap-6">
                          <div className="flex flex-col items-center"><DonutChart segments={donutSegments} /><p className="mt-2 text-[11px] font-medium text-slate-500">{scored.length} scored sessions</p></div>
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

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="mb-4 flex items-center justify-between"><h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Performance by Topic</h2></div>
                      {historyLoading ? [1, 2, 3].map(i => <div key={i} className="mb-4"><Skeleton h={14} /></div>) : categoryStats.length === 0 ? <p className="text-sm text-slate-400">No data yet. Start practising!</p> : categoryStats.map((cat, i) => {
                        const Icon = cat.icon;
                        return (
                          <div key={i} className="mb-3.5 last:mb-0">
                            <div className="mb-1.5 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="flex h-6 w-6 items-center justify-center rounded-[6px]" style={{ background: cat.bg }}><Icon size={12} color={cat.color} /></div>
                                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">{cat.name}</span>
                              </div>
                              <span className="text-[13px] font-bold" style={{ color: cat.color }}>{cat.avg}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#22223a]"><div className="h-full rounded-full transition-all" style={{ background: cat.color, width: `${cat.avg}%` }} /></div>
                            <p className="mt-0.5 text-[10px] text-slate-400">{cat.sessions} session{cat.sessions !== 1 ? "s" : ""}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <h2 className="mb-4 text-[15px] font-bold text-slate-900 dark:text-white">Strengths & Areas to Improve</h2>
                      {historyLoading ? <div className="space-y-3"><Skeleton h={14} /><Skeleton h={14} /><Skeleton h={14} /></div> : categoryStats.length === 0 ? <p className="text-sm text-slate-400">No data yet</p> : (
                        <>
                          {strengths.length > 0 && (
                            <div className="mb-4">
                              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-green-600"><Star size={12} className="fill-green-500 text-green-500" /> Strengths</p>
                              {strengths.map((s, i) => (
                                <div key={i} className="mb-2 flex items-center justify-between rounded-xl bg-green-50 px-3 py-2 dark:bg-green-500/10">
                                  <div className="flex items-center gap-2"><s.icon size={13} color={s.color} /><span className="text-[13px] font-medium text-slate-900 dark:text-white">{s.name}</span></div>
                                  <span className="text-[13px] font-bold text-green-600">{s.avg}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {weaknesses.length > 0 && (
                            <div>
                              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-amber-600"><Target size={12} className="text-amber-500" /> Areas to Improve</p>
                              {weaknesses.map((w, i) => (
                                <div key={i} className="mb-2 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 dark:bg-amber-500/10">
                                  <div className="flex items-center gap-2"><w.icon size={13} color={w.color} /><span className="text-[13px] font-medium text-slate-900 dark:text-white">{w.name}</span></div>
                                  <span className="text-[13px] font-bold text-amber-600">{w.avg}%</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                      <div className="mb-2 flex items-center gap-2"><Sparkles size={15} className="text-indigo-500" /><p className="text-[13px] font-bold text-indigo-700 dark:text-indigo-300">AI Insights</p></div>
                      <p className="text-[12px] leading-relaxed text-indigo-600 dark:text-indigo-300">{aiInsight}</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <p className="mb-3 flex items-center gap-2 text-[13px] font-bold text-slate-900 dark:text-white"><Target size={15} className="text-rose-500" /> Practice Goal</p>
                      <div className="mb-2 flex justify-between text-xs"><span className="text-slate-500">Sessions this week</span><span className="font-bold text-slate-900 dark:text-white">{sessionsThisWeek} / {practiceGoal}</span></div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#22223a]"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-purple-500" style={{ width: `${Math.min((sessionsThisWeek / practiceGoal) * 100, 100)}%` }} /></div>
                      <p className="mt-2 text-[11px] text-slate-400">{sessionsThisWeek >= practiceGoal ? "🎉 Goal reached! Great work this week." : `${practiceGoal - sessionsThisWeek} more sessions to reach your weekly goal.`}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === "settings" && (
              <div className="max-w-4xl">
                <div className="mb-6">
                  <h1 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">Settings</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Manage your account and preferences.</p>
                </div>

                <div className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-[#1a1a2e]">
                  {[
                    { id: "profile" as const, label: "Profile", icon: User },
                    { id: "general" as const, label: "General", icon: Settings },
                    { id: "email" as const, label: "Email", icon: Mail },
                    { id: "language" as const, label: "Language", icon: Globe },
                    { id: "support" as const, label: "Help & Support", icon: LifeBuoy },
                    { id: "tickets" as const, label: "Tickets", icon: Ticket },
                  ].map(tab => {
                    const TabIcon = tab.icon;
                    const active = settingsTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSettingsTab(tab.id)}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all ${
                          active
                            ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        <TabIcon size={15} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {settingsTab === "profile" && (
  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xl font-bold text-white shadow-lg">
        {profileName?.charAt(0)?.toUpperCase() || "U"}
      </div>
      <div>
        <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">{profileName || "User"}</h2>
        <p className="text-sm text-slate-400">{profileEmail || ""}</p>
        <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">User</span>
      </div>
    </div>

    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
        <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#22223a]">
          <User size={16} className="text-slate-400" />
          <input
            value={profileName}
            onChange={e => setProfileName(e.target.value)}
            placeholder="Enter your name"
            className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
        <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#22223a]">
          <Mail size={16} className="text-slate-400" />
          <input
            value={profileEmail}
            onChange={e => setProfileEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full border-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Member Since</label>
        <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#22223a]">
          <Calendar size={16} className="text-slate-400" />
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {userData?.createdAt
              ? new Date(userData.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : "—"}
          </span>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Total Sessions</label>
        <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#22223a]">
          <FileText size={16} className="text-slate-400" />
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {historyLoading ? "Loading..." : `${totalInterviews} sessions completed`}
          </span>
        </div>
      </div>

      <button
        disabled={profileSaving}
        onClick={async () => {
          setProfileSaving(true);
          try {
            const token = localStorage.getItem("token");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/auth/me`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ name: profileName, email: profileEmail }),
            });
            if (res.ok) {
              setUserData(prev => prev ? { ...prev, name: profileName, email: profileEmail } : prev);
              setToast({ message: "Profile updated successfully!", type: "success" });
            } else {
              throw new Error("Failed to update profile");
            }
          } catch (e: any) {
            setToast({ message: e.message || "Failed to update profile", type: "error" });
          } finally {
            setProfileSaving(false);
          }
        }}
        className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {profileSaving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : "Save Changes"}
      </button>
    </div>
  </div>
)}

                {settingsTab === "general" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">General Preferences</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-700 dark:bg-[#22223a]">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">Email Notifications</p>
                          <p className="text-xs text-slate-400">Receive email updates about your progress</p>
                        </div>
                        <button
                          onClick={() => setSettings_({ ...settings, emailNotifs: !settings.emailNotifs })}
                          className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${settings.emailNotifs ? "bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"}`}
                        >
                          <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${settings.emailNotifs ? "left-[23px]" : "left-[3px]"}`} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 dark:border-slate-700 dark:bg-[#22223a]">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">Session Reminders</p>
                          <p className="text-xs text-slate-400">Get reminded to practice daily</p>
                        </div>
                        <button
                          onClick={() => setSettings_({ ...settings, sessionReminders: !settings.sessionReminders })}
                          className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${settings.sessionReminders ? "bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"}`}
                        >
                          <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${settings.sessionReminders ? "left-[23px]" : "left-[3px]"}`} />
                        </button>
                      </div>

                      {/* Danger Zone */}
                      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10">
                        <div className="mb-3 flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-[14px] font-bold text-red-700 dark:text-red-300">Danger Zone</h3>
                            <p className="mt-1 text-xs text-red-700/70 dark:text-red-200/70">
                              Deleting your account is permanent.
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={async () => {
                            setDeleteModalOpen(true);
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-all hover:-translate-y-0.5"
                        >
                          Delete account
                        </button>

                        {/* Delete modal */}
                        {deleteModalOpen && (
                          <div className="fixed inset-0 z-[60] flex items-center justify-center">
                            <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteModalOpen(false)} />
                            <div className="relative z-[61] w-[92%] max-w-[420px] rounded-2xl border border-red-200 bg-white p-6 shadow-2xl dark:border-red-500/30 dark:bg-[#1a1a2e]">
                              <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                                  <AlertCircle size={18} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[14px] font-bold text-slate-900 dark:text-white">
                                    Do you really wanna delete?
                                  </p>
                                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    This action is permanent and cannot be undone.
                                  </p>
                                </div>
                              </div>

                              <div className="mt-5 flex items-center gap-2">
                                <button
                                  onClick={() => setDeleteModalOpen(false)}
                                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#22223a] dark:text-slate-200 dark:hover:bg-[#26263f]"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      const token = localStorage.getItem("token");
                                      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/auth/delete-account`, {
                                        method: "DELETE",
                                        headers: { Authorization: `Bearer ${token}` },
                                      });

                                      if (!res.ok) {
                                        const err = await res.json().catch(() => null);
                                        throw new Error(err?.message || "Failed to delete account");
                                      }

                                      localStorage.removeItem("token");
                                      window.location.href = "/login";
                                    } catch (e: any) {
                                      setToast({ message: e?.message || "Failed to delete account", type: "error" });
                                      setDeleteModalOpen(false);
                                    }
                                  }}
                                  className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-all hover:-translate-y-0.5"
                                >
                                  Yes, delete
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === "email" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Change Email</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">New Email Address</label>
                        <input
                          value={newEmail}
                          onChange={e => setNewEmail(e.target.value)}
                          placeholder="Enter your new email"
                          className="w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-white dark:placeholder:text-slate-500"
                        />
                        {emailErrors.newEmail && <p className="mt-1 text-xs text-red-500">{emailErrors.newEmail}</p>}
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={e => setCurrentPassword(e.target.value)}
                          placeholder="Enter your current password"
                          className="w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-white dark:placeholder:text-slate-500"
                        />
                        {emailErrors.currentPassword && <p className="mt-1 text-xs text-red-500">{emailErrors.currentPassword}</p>}
                      </div>
                      <button
                        disabled={emailLoading}
                        className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                      >
                        {emailLoading ? "Updating..." : "Update Email"}
                      </button>
                    </div>
                  </div>
                )}

                {settingsTab === "language" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Language Preferences</h2>
                    <div className="space-y-2.5">
                      {[
                        { code: "en" as const, label: "English", native: "English" },
                        { code: "hi" as const, label: "Hindi", native: "हिन्दी" },
                        { code: "pa" as const, label: "Punjabi", native: "ਪੰਜਾਬੀ" },
                      ].map(lang => (
                        <button
                          key={lang.code}
                          onClick={() => { setSelectedLanguage(lang.code); setContextLang(lang.code); }}
                          className={`flex w-full items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all ${
                            selectedLanguage === lang.code
                              ? "border-indigo-300 bg-indigo-50 dark:border-indigo-500/40 dark:bg-indigo-500/10"
                              : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#22223a]"
                          }`}
                        >
                          <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${selectedLanguage === lang.code ? "bg-indigo-500 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"}`}>
                            {lang.code.toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{lang.label}</p>
                            <p className="text-xs text-slate-400">{lang.native}</p>
                          </div>
                          {selectedLanguage === lang.code && <Check size={16} className="text-indigo-500" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {settingsTab === "support" && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <h2 className="mb-5 text-[15px] font-bold text-slate-900 dark:text-white">Help & Support</h2>
                    <div className="space-y-3">
                      <a href="mailto:support@interviewai.com" className="block rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-[#22223a] dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10"><Mail size={18} className="text-indigo-500" /></div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Email Us</p>
                            <p className="text-xs text-slate-400">support@interviewai.com</p>
                          </div>
                        </div>
                      </a>
                      <button onClick={() => { setLiveChatOpen(true); setChatMessages([{ role: "bot", text: "Hello! How can I help you today? Please describe your issue or question." }]); }} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-green-300 hover:bg-green-50 dark:border-slate-700 dark:bg-[#22223a] dark:hover:border-green-500/40 dark:hover:bg-green-500/10">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 dark:bg-green-500/10"><MessageCircle size={18} className="text-green-500" /></div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Live Chat</p>
                            <p className="text-xs text-slate-400">Chat with our support team</p>
                          </div>
                        </div>
                      </button>
                      <button onClick={() => window.open("/docs", "_blank")} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#22223a] dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/10"><FileText size={18} className="text-amber-500" /></div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">Documentation</p>
                            <p className="text-xs text-slate-400">Check our guides and tutorials</p>
                          </div>
                        </div>
                      </button>
                    </div>
                    <div className="mt-5">
                      <p className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Create a Support Ticket</p>
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Subject</label>
                          <input
                            value={ticketSubject}
                            onChange={e => {
                              const val = e.target.value;
                              setTicketSubject(val.charAt(0).toUpperCase() + val.slice(1));
                            }}
                            placeholder="Brief description"
                            maxLength={100}
                            className={`w-full rounded-xl border-[1.5px] bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:bg-[#22223a] dark:text-white ${ticketErrors.subject ? "border-red-400 dark:border-red-500" : "border-slate-200 dark:border-slate-700"}`}
                          />
                          {ticketErrors.subject && <p className="mt-1 text-xs text-red-500">{ticketErrors.subject}</p>}
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Category</label>
                          <select value={ticketCategory} onChange={e => setTicketCategory(e.target.value)} className="w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#22223a] dark:text-white">
                            <option value="bug">Bug Report</option>
                            <option value="feature">Feature Request</option>
                            <option value="account">Account Issue</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">Message</label>
                          <textarea
                            value={ticketMessage}
                            onChange={e => {
                              const val = e.target.value;
                              setTicketMessage(val.charAt(0).toUpperCase() + val.slice(1));
                            }}
                            rows={4}
                            maxLength={1000}
                            placeholder="Describe your issue..."
                            className={`w-full resize-none rounded-xl border-[1.5px] bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:bg-[#22223a] dark:text-white dark:placeholder:text-slate-500 ${ticketErrors.message ? "border-red-400 dark:border-red-500" : "border-slate-200 dark:border-slate-700"}`}
                          />
                          <div className="mt-1 flex items-center justify-between">
                            {ticketErrors.message ? <p className="text-xs text-red-500">{ticketErrors.message}</p> : <span />}
                            <p className="text-xs text-slate-400">{ticketMessage.length}/1000</p>
                          </div>
                        </div>
                        <button
                          onClick={handleSubmitTicket}
                          disabled={ticketLoading}
                          className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {ticketLoading ? <><Loader2 size={15} className="animate-spin" /> Sending...</> : <><Send size={15} /> Submit Ticket</>}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === "tickets" && (
                  <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <div className="border-b border-slate-200 p-5 dark:border-slate-800">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Your Support Tickets</h2>
                    </div>
                    {tickets.length === 0 ? (
                      <div className="py-12 text-center">
                        <Ticket size={32} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                        <p className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">No tickets yet</p>
                        <p className="text-xs text-slate-400">Switch to Help & Support to create one.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800">
                        {tickets.map(t => (
                          <div key={t.id} className="px-5 py-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.subject}</p>
                                <div className="mt-1 flex items-center gap-2.5">
                                  <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize" style={{
                                    background: t.category === "bug" ? "#fee2e2" : t.category === "feature" ? "#dbeafe" : "#f3e8ff",
                                    color: t.category === "bug" ? "#dc2626" : t.category === "feature" ? "#2563eb" : "#9333ea"
                                  }}>{t.category}</span>
                                  <span className="text-xs text-slate-400">{new Date(t.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                </div>
                              </div>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                t.status === "open" ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400" :
                                t.status === "in_progress" ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" :
                                t.status === "resolved" ? "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400" :
                                "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                              }`}>{t.status === "in_progress" ? "In Progress" : t.status}</span>
                            </div>
                            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{t.message}</p>
                            {t.replies && t.replies.length > 0 && (
                              <div className="mt-3 space-y-2">
                                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Admin Replies</p>
                                {t.replies.map(r => (
                                  <div key={r.id} className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 px-4 py-3">
                                    <p className="text-sm text-indigo-900 dark:text-indigo-200">{r.message}</p>
                                    <p className="mt-1 text-[11px] text-indigo-400">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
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
                  <div key={i} className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1a1a2e]"><Skeleton h={80} /></div>
                )): history.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1a1a2e]">
                    <p className="mb-3 text-4xl">🤖</p>
                    <p className="mb-2 text-base font-bold text-slate-900 dark:text-white">No feedback yet</p>
                    <p className="mb-5 text-sm text-slate-400">Complete a practice session to get AI feedback</p>
                    <button onClick={() => handleTabChange("practice")} className="rounded-[10px] bg-indigo-500 px-6 py-3 text-sm font-semibold text-white">Start Practice</button>
                  </div>
                )  : history.map(s => {
                  const cat = categories.find(c => c.name === s.category);
                  const Icon = cat ? resolveIcon(cat.icon) : FileText;
                  const diff = DIFFICULTIES.find(d => d.name === s.difficulty);
                  return (
                    <div key={s.id} onClick={() => router.push(`/session/${s.id}/results`)} className="mb-4 cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-indigo-500 dark:border-slate-800 dark:bg-[#1a1a2e]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: cat?.icon ? "#eef2ff" : "#f3f4f6" }}>
                            <Icon size={20} color="#6366f1" />
                          </div>
                          <div>
                            <p className="mb-1 text-[15px] font-bold text-slate-900 dark:text-white">{s.category} Interview</p>
                            <div className="flex gap-2">
                              <span className="rounded-md px-2 py-0.5 text-xs font-semibold capitalize" style={{ background: diff?.bg, color: diff?.color }}>{s.difficulty}</span>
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
          </div>
        </main>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
            <div className={`flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-2xl ${
              toast.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-300"
                : "bg-red-50 border border-red-200 text-red-800 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-300"
            }`}>
              {toast.type === "success" ? <CheckCircle2 size={18} className="text-green-500" /> : <AlertCircle size={18} className="text-red-500" />}
              <p className="text-sm font-semibold">{toast.message}</p>
              <button onClick={() => setToast(null)} className="ml-2 flex-shrink-0 opacity-60 hover:opacity-100">
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Live Chat Modal */}
        {liveChatOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setLiveChatOpen(false)} />
            <div className="relative z-10 mx-4">
              <LiveChatWidget />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}